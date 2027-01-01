"""InspiCrete PhotoEffect image engine.

All heavy image work lives here: AI matting (U2Net Human Seg / U2Netp via ONNX Runtime),
automatic local masks, the non-destructive grade renderer used for export,
pixel stretch / pixel sort, stack merging, and mask caching.

The JavaScript renderer mirrors these formulas for instant previews.  When you
change a formula here, update static/js/engine.js as well.
"""

from __future__ import annotations

import io
import math
import threading
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

import cv2
import numpy as np
from PIL import Image, ImageOps

VERSION = "v27.0101 -Alvin"
SOFTWARE = f"InspiCrete PhotoEffect {VERSION}"

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"

# Camera RAW extensions decoded through LibRaw (rawpy). Standard photos keep
# using Pillow; RAW files are demosaiced to an 8-bit sRGB image first.
RAW_EXTENSIONS = {
    ".3fr",
    ".arw",
    ".cr2",
    ".cr3",
    ".crw",
    ".dcr",
    ".dng",
    ".erf",
    ".iiq",
    ".kdc",
    ".mef",
    ".mos",
    ".mrw",
    ".nef",
    ".nrw",
    ".orf",
    ".pef",
    ".raf",
    ".raw",
    ".rw2",
    ".rwl",
    ".sr2",
    ".srf",
    ".srw",
    ".x3f",
}

MASK_ORDER = ["subject", "background", "skin", "sky", "highlights", "shadows", "manual"]

DEFAULT_ADJUST: Dict[str, float] = {
    "exposure": 0.0,
    "contrast": 0.0,
    "highlights": 0.0,
    "shadows": 0.0,
    "whites": 0.0,
    "blacks": 0.0,
    "temperature": 0.0,
    "tint": 0.0,
    "vibrance": 0.0,
    "saturation": 0.0,
    "clarity": 0.0,
    "sharpen": 0.0,
    "fade": 0.0,
    "grain": 0.0,
    "vignette": 0.0,
    "shadowCompress": 0.0,
    "highlightCompress": 0.0,
}

# Local-mask controls. They reuse the same tone math as global adjustments.
LOCAL_KEYS = [
    "exposure",
    "contrast",
    "highlights",
    "shadows",
    "saturation",
    "temperature",
    "tint",
    "clarity",
    "blur",
]
DEFAULT_LAYER = {
    "enabled": True,
    "opacity": 100.0,
    "exposure": 0.0,
    "contrast": 0.0,
    "highlights": 0.0,
    "shadows": 0.0,
    "saturation": 0.0,
    "temperature": 0.0,
    "tint": 0.0,
    "clarity": 0.0,
    "blur": 0.0,
}
DEFAULT_EFFECTS = {
    "bokeh": {"enabled": False, "amount": 0.0, "mode": "background"},
    "stretch": {
        "enabled": False,
        "amount": 0.0,
        "length": 35.0,
        "angle": 0.0,
        "anchor": 50.0,
        "mode": "oneway",
    },
    "hdr": {"enabled": False, "amount": 50.0, "radius": 50.0, "saturation": 25.0},
    "lights": {"sources": []},
}

DEFAULT_HDR = {"enabled": False, "amount": 50.0, "radius": 50.0, "saturation": 25.0}

# Lightroom-style Color Mixer: eight hue bands × hue / saturation / luminance.
MIXER_BAND_KEYS = ["red", "orange", "yellow", "green", "aqua", "blue", "purple", "magenta"]
DEFAULT_MIXER = {
    mode: {key: 0.0 for key in MIXER_BAND_KEYS}
    for mode in ("hue", "saturation", "luminance")
}
MIXER_CENTERS = [0, 28, 55, 115, 180, 240, 285, 325, 360]
MIXER_HUE_AMPLITUDE = [30, 26, 26, 36, 36, 36, 30, 30]
MIXER_CHROMA_MIN = 0.01

# Lightroom-style Tone Curve (master RGB + per-channel R/G/B).
CURVE_CHANNELS = ["rgb", "red", "green", "blue"]
DEFAULT_CURVE = {
    channel: [[0.0, 0.0], [255.0, 255.0]] for channel in CURVE_CHANNELS
}

# Lightroom-style three-way Color Grading.
GRADING_RANGE_KEYS = ["shadows", "midtones", "highlights"]
DEFAULT_COLOR_GRADING = {
    "shadows": {"hue": 220.0, "saturation": 0.0, "luminance": 0.0},
    "midtones": {"hue": 35.0, "saturation": 0.0, "luminance": 0.0},
    "highlights": {"hue": 45.0, "saturation": 0.0, "luminance": 0.0},
    "blending": 50.0,
    "balance": 0.0,
}

STACK_MODES = {
    "average": "平均值",
    "max": "光轨叠加",
    "median": "中间值",
    "fusion": "曝光融合",
    "focus": "焦点堆栈",
}

_HEAVY_LOCK = threading.Lock()


def clamp(x: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, x))


def smoothstep(e0: float, e1: float, x: Any) -> Any:
    if e1 <= e0:
        return np.zeros_like(x) if hasattr(x, "shape") else 0.0
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def luma255(arr: np.ndarray) -> np.ndarray:
    return 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]


def _to_float(x: np.ndarray) -> np.ndarray:
    return x.astype(np.float32) / 255.0


# ---------------------------------------------------------------------------
# Derivative files
# ---------------------------------------------------------------------------


def _pil_from_data(data: bytes) -> Image.Image:
    img = Image.open(io.BytesIO(data))
    img.load()
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA"):
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img.convert("RGBA"), mask=img.convert("RGBA").split()[-1])
        return bg
    if img.mode != "RGB":
        img = img.convert("RGB")
    return img


def _raw_from_data(data: bytes) -> Image.Image:
    """Decode a camera RAW buffer with rawpy/LibRaw into an sRGB Pillow image."""
    try:
        import rawpy
    except ImportError as exc:
        raise RuntimeError(
            "RAW 格式需要 rawpy 支持，请重新运行启动脚本安装依赖，或执行 pip install rawpy"
        ) from exc
    try:
        with rawpy.imread(io.BytesIO(data)) as raw:
            rgb = raw.postprocess(
                use_camera_wb=True,
                no_auto_bright=False,
                output_bps=8,
                output_color=rawpy.ColorSpace.sRGB,
                highlight_mode=rawpy.HighlightMode.Blend,
            )
    except Exception as exc:
        raise RuntimeError(f"RAW 解码失败：{exc}") from exc
    if rgb is None or rgb.ndim != 3 or rgb.shape[2] < 3:
        raise RuntimeError("RAW 解码没有返回有效的 RGB 图像")
    return Image.fromarray(np.ascontiguousarray(rgb[:, :, :3]), "RGB")


def normalize_upload(data: bytes, max_edge: int = 6000, filename: str = "") -> Image.Image:
    suffix = Path(filename).suffix.lower() if filename else ""
    if suffix in RAW_EXTENSIONS:
        img = _raw_from_data(data)
    else:
        try:
            img = _pil_from_data(data)
        except Exception as pil_exc:
            # Fallback for RAW files uploaded with an unusual/missing extension.
            try:
                img = _raw_from_data(data)
            except Exception:
                raise pil_exc
    if max(img.size) > max_edge:
        img = ImageOps.contain(img, (max_edge, max_edge), Image.Resampling.LANCZOS)
    return img


def load_rgb(path: Path | str) -> np.ndarray:
    img = Image.open(path)
    img = ImageOps.exif_transpose(img)
    if img.mode != "RGB":
        img = img.convert("RGB")
    return np.asarray(img, dtype=np.uint8)[:, :, :3].copy()


def save_derivatives(
    rgb: np.ndarray,
    photos_dir: Path,
    photo_id: str,
) -> Dict[str, Any]:
    """Write full / preview / thumb files and return sizes + urls."""
    photos_dir.mkdir(parents=True, exist_ok=True)
    h, w = rgb.shape[:2]
    img = Image.fromarray(rgb)
    full_path = photos_dir / f"{photo_id}_full.jpg"
    img.save(full_path, "JPEG", quality=95, subsampling=0, optimize=True)

    preview = ImageOps.contain(img, (1600, 1600), Image.Resampling.LANCZOS)
    preview_path = photos_dir / f"{photo_id}_preview.jpg"
    preview.save(preview_path, "JPEG", quality=88, subsampling=1, optimize=True)

    thumb = ImageOps.contain(img, (480, 480), Image.Resampling.LANCZOS)
    thumb_path = photos_dir / f"{photo_id}_thumb.jpg"
    thumb.save(thumb_path, "JPEG", quality=82, subsampling=1, optimize=True)

    return {
        "width": w,
        "height": h,
        "urls": {
            "full": f"/media/photos/{photo_id}_full.jpg",
            "preview": f"/media/photos/{photo_id}_preview.jpg",
            "thumb": f"/media/photos/{photo_id}_thumb.jpg",
        },
    }


# ---------------------------------------------------------------------------
# AI models: U2Net human segmentation + compact U2Netp general subjects
# ---------------------------------------------------------------------------

MODEL_CONFIG = {
    "human": {
        "file": "u2net_human_seg.onnx",
        "size": 320,
        "mean": (0.485, 0.456, 0.406),
        "std": (0.229, 0.224, 0.225),
        "label": "U2Net Human Seg",
    },
    "general": {
        "file": "u2netp.onnx",
        "size": 320,
        "mean": (0.485, 0.456, 0.406),
        "std": (0.229, 0.224, 0.225),
        "label": "U2Netp General",
    },
}
_sessions: Dict[str, Any] = {}
_model_errors: Dict[str, str] = {}


def model_status() -> Dict[str, Any]:
    return {
        key: {
            "file": cfg["file"],
            "present": (MODELS_DIR / cfg["file"]).exists(),
            "loaded": key in _sessions,
            "label": cfg["label"],
            "error": _model_errors.get(key),
        }
        for key, cfg in MODEL_CONFIG.items()
    }


def _get_session(kind: str):
    if kind in _sessions:
        return _sessions[kind]
    cfg = MODEL_CONFIG[kind]
    path = MODELS_DIR / cfg["file"]
    if not path.exists():
        raise RuntimeError(f"模型文件缺失: {cfg['file']}")
    import onnxruntime as ort

    opts = ort.SessionOptions()
    opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    threads = max(1, min(4, os_cpu_count() or 4))
    opts.intra_op_num_threads = threads
    opts.inter_op_num_threads = 1
    sess = ort.InferenceSession(
        str(path), sess_options=opts, providers=["CPUExecutionProvider"]
    )
    _sessions[kind] = sess
    _model_errors.pop(kind, None)
    return sess


def os_cpu_count() -> Optional[int]:
    import os

    return os.cpu_count()


def _run_model(kind: str, rgb: np.ndarray) -> np.ndarray:
    cfg = MODEL_CONFIG[kind]
    sess = _get_session(kind)
    inp = sess.get_inputs()[0]
    # Fixed input sizes for these two models; fall back to config if dynamic.
    shape = inp.shape
    size_h = shape[2] if isinstance(shape[2], int) else cfg["size"]
    size_w = shape[3] if isinstance(shape[3], int) else cfg["size"]
    im = cv2.resize(rgb, (size_w, size_h), interpolation=cv2.INTER_AREA)
    arr = im.astype(np.float32) / 255.0
    mean = np.array(cfg["mean"], dtype=np.float32)
    std = np.array(cfg["std"], dtype=np.float32)
    arr = (arr - mean) / std
    arr = np.transpose(arr, (2, 0, 1))[None, ...]
    outputs = sess.run(None, {inp.name: arr})
    pred = outputs[0]
    if pred.ndim == 4:
        pred = pred[0, 0]
    elif pred.ndim == 3:
        pred = pred[0]
    pred = pred.astype(np.float32)
    mi, ma = float(pred.min()), float(pred.max())
    if ma - mi > 1e-8:
        pred = (pred - mi) / (ma - mi)
    else:
        pred = np.zeros_like(pred)
    pred = cv2.resize(pred, (rgb.shape[1], rgb.shape[0]), interpolation=cv2.INTER_LINEAR)
    return np.clip(pred, 0.0, 1.0).astype(np.float32)


# ---------------------------------------------------------------------------
# Face / subject / mask helpers
# ---------------------------------------------------------------------------

_cascades: Optional[List[Any]] = None


def _get_cascades():
    global _cascades
    if _cascades is not None:
        return _cascades
    _cascades = []
    try:
        files = [
            "haarcascade_frontalface_default.xml",
            "haarcascade_frontalface_alt2.xml",
            "haarcascade_profileface.xml",
        ]
        for fn in files:
            candidates = [MODELS_DIR / "haarcascades" / fn]
            data_dir = getattr(getattr(cv2, "data", None), "haarcascades", "")
            if data_dir:
                candidates.append(Path(data_dir) / fn)
            for p in candidates:
                if not p.exists():
                    continue
                clf = cv2.CascadeClassifier(str(p))
                if not clf.empty():
                    _cascades.append(clf)
                    break
    except Exception:
        pass
    return _cascades


def detect_faces(rgb: np.ndarray) -> List[Tuple[int, int, int, int]]:
    h, w = rgb.shape[:2]
    scale = min(1.0, 900.0 / max(h, w))
    small = cv2.resize(rgb, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(small, cv2.COLOR_RGB2GRAY)
    gray = cv2.equalizeHist(gray)
    min_side = max(28, int(min(gray.shape[:2]) * 0.07))
    boxes: List[Tuple[int, int, int, int]] = []
    for clf in _get_cascades():
        try:
            found = clf.detectMultiScale(
                gray,
                scaleFactor=1.08,
                minNeighbors=5,
                minSize=(min_side, min_side),
                flags=cv2.CASCADE_SCALE_IMAGE,
            )
        except Exception:
            found = []
        for (x, y, bw, bh) in found:
            boxes.append((int(x / scale), int(y / scale), int(bw / scale), int(bh / scale)))
    # Merge overlapping detections, keep the strongest few.
    merged: List[Tuple[int, int, int, int]] = []
    for box in sorted(boxes, key=lambda b: b[2] * b[3], reverse=True):
        x, y, bw, bh = box
        cx, cy = x + bw / 2, y + bh / 2
        duplicate = False
        for (mx, my, mw, mh) in merged:
            mcx, mcy = mx + mw / 2, my + mh / 2
            if abs(cx - mcx) < 0.45 * max(bw, mw) and abs(cy - mcy) < 0.45 * max(bh, mh):
                duplicate = True
                break
        if not duplicate:
            merged.append(box)
        if len(merged) >= 6:
            break
    if merged:
        largest_area = max(b[2] * b[3] for b in merged)
        merged = [b for b in merged if b[2] * b[3] >= largest_area * 0.2]
    return merged


def _guided_filter(guide: np.ndarray, src: np.ndarray, radius: int, eps: float) -> np.ndarray:
    radius = max(1, int(radius))
    size = (2 * radius + 1, 2 * radius + 1)
    box = lambda a: cv2.boxFilter(a, -1, size, normalize=True, borderType=cv2.BORDER_REFLECT)
    mean_i = box(guide)
    mean_p = box(src)
    corr_i = box(guide * guide)
    corr_ip = box(guide * src)
    var_i = corr_i - mean_i * mean_i
    cov_ip = corr_ip - mean_i * mean_p
    a = cov_ip / (var_i + eps)
    b = mean_p - a * mean_i
    return box(a) * guide + box(b)


def refine_subject(pred: np.ndarray, rgb: np.ndarray) -> np.ndarray:
    """Feather AI output with a guided filter and remove stray islands."""
    h, w = pred.shape[:2]
    guide = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    radius = max(2, int(round(min(h, w) * 0.0035)))
    soft = _guided_filter(guide, pred, radius, 1.5e-4)
    soft = np.clip(soft, 0.0, 1.0)

    hard = (soft > 0.5).astype(np.uint8)
    count, labels, stats, _ = cv2.connectedComponentsWithStats(hard, 8)
    if count <= 1:
        return soft
    largest = int(stats[1:, cv2.CC_STAT_AREA].max())
    keep_ids = [
        i
        for i in range(1, count)
        if stats[i, cv2.CC_STAT_AREA] >= max(largest * 0.025, h * w * 0.00015)
    ]
    selected = np.isin(labels, keep_ids).astype(np.uint8)
    near = cv2.dilate(selected, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    soft = soft * near.astype(np.float32)

    # Fill pinholes / inner holes inside the selected silhouette. A one-pixel
    # background border is flooded so interior holes are identified correctly
    # even when the subject touches the image edge.
    holes = _interior_holes(selected)
    soft = np.maximum(soft, holes * np.clip((soft - 0.25) / 0.35, 0.0, 1.0))
    soft = cv2.GaussianBlur(soft, (0, 0), 0.65)
    return np.clip(soft, 0.0, 1.0)


def _interior_holes(binary: np.ndarray) -> np.ndarray:
    """Return 1 for background pixels that are not connected to the border."""
    inv = (binary == 0).astype(np.uint8)
    h, w = inv.shape
    # The padding ring represents "outside the image" and is background (1).
    # Flood-filling it marks every background pixel connected to the border;
    # whatever background remains is an enclosed hole.
    padded = np.ones((h + 2, w + 2), np.uint8)
    padded[1:-1, 1:-1] = inv
    flooded = padded.copy()
    cv2.floodFill(flooded, None, (0, 0), 2)
    holes = (flooded[1:-1, 1:-1] == 1).astype(np.float32)
    return holes


def detect_skin_raw(rgb: np.ndarray) -> np.ndarray:
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)
    ycrcb = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb)
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    y = ycrcb[..., 0].astype(np.float32)
    cr = ycrcb[..., 1].astype(np.int16)
    cb = ycrcb[..., 2].astype(np.int16)
    hue = hsv[..., 0].astype(np.int16)
    sat = hsv[..., 1].astype(np.int16)
    val = hsv[..., 2].astype(np.int16)
    rule_ycrcb = (cr >= 133) & (cr <= 174) & (cb >= 77) & (cb <= 130) & (y > 40)
    rule_hue = ((hue <= 25) | (hue >= 166)) & (sat >= 22) & (sat <= 155) & (val >= 58)
    rule_rgb = (
        (r > 90)
        & (g > 35)
        & (b > 15)
        & (g >= b * 0.82)
        & (r > g * 1.05)
        & (r > b * 1.1)
        & ((r - g) > 10)
    )
    mask = (rule_ycrcb & (rule_hue | rule_rgb)).astype(np.uint8)
    k_open = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    k_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, k_open)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k_close)
    return mask


def build_skin_mask(
    rgb: np.ndarray,
    subject: np.ndarray,
    faces: Sequence[Tuple[int, int, int, int]],
) -> Optional[np.ndarray]:
    raw = detect_skin_raw(rgb)
    h, w = raw.shape[:2]
    # Skin grading is aimed at face / neck / upper-chest skin. Restricting the
    # colour test to a generous ROI around detected faces keeps red clothes,
    # brick walls and other skin-coloured areas out of the mask.
    subj_bin = (subject > 0.5).astype(np.uint8)
    subj_near = cv2.dilate(subj_bin, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    raw = raw * subj_near
    if faces:
        roi = np.zeros((h, w), np.float32)
        for (fx, fy, fw, fh) in faces:
            x0 = max(0, int(fx - fw * 0.22))
            x1 = min(w, int(fx + fw * 1.22))
            y0 = max(0, int(fy - fh * 0.12))
            y1 = min(h, int(fy + fh * 1.95))
            roi[y0:y1, x0:x1] = 1.0
        feather = max(2.0, min(w, h) * 0.012)
        roi = np.clip(cv2.GaussianBlur(roi, (0, 0), feather) * 1.25, 0.0, 1.0)
        raw = (raw.astype(np.float32) * roi).astype(np.uint8)
    coverage = float(raw.mean())

    # Darker skin / theatrical makeup: fall back to soft ellipses on the face.
    if coverage < 0.006 and faces:
        ellipse_mask = np.zeros((h, w), np.float32)
        for (fx, fy, fw, fh) in faces:
            center = (int(fx + fw * 0.5), int(fy + fh * 0.62))
            axes = (max(2, int(fw * 0.33)), max(2, int(fh * 0.38)))
            cv2.ellipse(ellipse_mask, center, axes, 0, 0, 360, 1.0, -1)
        raw = ellipse_mask.astype(np.uint8)
        coverage = float(raw.mean())

    if coverage < 0.008:
        return None
    # Close eye sockets, brows and lips inside the face so local adjustments
    # never create speckled gaps over facial features.
    hard = (raw > 0.35).astype(np.uint8)
    raw = np.clip(np.maximum(raw.astype(np.float32), _interior_holes(hard)), 0.0, 1.0)
    sigma = max(1.6, min(h, w) * 0.0028)
    soft = cv2.GaussianBlur(raw, (0, 0), sigma)
    # Protect neighboring areas a little; keep edges gentle.
    soft *= np.clip(subject + 0.25, 0.0, 1.0)
    soft = cv2.GaussianBlur(soft, (0, 0), 1.2)
    if float(soft.mean()) < 0.006:
        return None
    return np.clip(soft, 0.0, 1.0)


def build_sky_mask(rgb: np.ndarray) -> Optional[np.ndarray]:
    h, w = rgb.shape[:2]
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    hue = hsv[..., 0].astype(np.int16)
    sat = hsv[..., 1].astype(np.int16)
    val = hsv[..., 2].astype(np.int16)
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)
    # Real sky is blue/cyan and clearly bluer than green; neutral grey studio
    # backdrops and white product shots must not be mistaken for sky.
    blue = (
        ((hue >= 88) & (hue <= 128) & (sat >= 34) & (val >= 115))
        | ((hue >= 85) & (hue <= 128) & (sat >= 18) & (val >= 165) & (b > g * 1.015))
        | ((b > r * 1.12 + 8) & (b > g * 1.04 + 3) & (val > 110) & (sat > 28))
    )
    cand = blue.astype(np.uint8)
    cand[int(h * 0.62) :, :] = 0
    k3 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    k11 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    cand = cv2.morphologyEx(cand, cv2.MORPH_OPEN, k3)
    cand = cv2.morphologyEx(cand, cv2.MORPH_CLOSE, k11)
    count, labels, stats, _ = cv2.connectedComponentsWithStats(cand, 8)
    if count <= 1:
        return None
    keep = []
    for i in range(1, count):
        area = int(stats[i, cv2.CC_STAT_AREA])
        top = int(stats[i, cv2.CC_STAT_TOP])
        if area >= h * w * 0.015 and top <= h * 0.16:
            keep.append(i)
    if not keep:
        return None
    best = max(keep, key=lambda i: stats[i, cv2.CC_STAT_AREA])
    binary = (labels == best).astype(np.uint8)
    coverage = float(binary.mean())
    if coverage < 0.025 or coverage > 0.6:
        return None
    # Sky must actually occupy the top of the frame, not just a bluish object
    # or backdrop somewhere in the upper half.
    top_band = max(1, int(h * 0.06))
    if float(binary[:top_band, :].mean()) < 0.12:
        return None
    # Guard against cool-toned but essentially neutral backdrops.
    cand_pixels = cand.astype(bool) & (labels == best)
    if float(np.mean(b[cand_pixels] - r[cand_pixels])) < 8.0:
        return None
    # Fill holes from clouds and smooth the lower border.
    binary = np.clip(binary + _interior_holes(binary), 0, 1).astype(np.uint8)
    if float(binary.mean()) > 0.65:
        return None
    soft = cv2.GaussianBlur(binary.astype(np.float32), (0, 0), 2.4)
    return np.clip(soft, 0.0, 1.0)


def analyze_masks(
    rgb_full: np.ndarray,
    masks_dir: Path,
    photo_id: str,
    max_edge: int = 2048,
) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    """Run AI matting + heuristic masks and save feathered 8-bit PNG masks."""
    masks_dir.mkdir(parents=True, exist_ok=True)
    h0, w0 = rgb_full.shape[:2]
    scale = min(1.0, max_edge / max(h0, w0))
    if scale < 1.0:
        work = cv2.resize(
            rgb_full,
            (max(1, int(round(w0 * scale))), max(1, int(round(h0 * scale)))),
            interpolation=cv2.INTER_AREA,
        )
    else:
        work = rgb_full
    h, w = work.shape[:2]

    faces = detect_faces(work)
    person = len(faces) > 0
    subject = None
    model_used = ""
    model_error = ""
    if person:
        try:
            pred = _run_model("human", work)
            model_used = MODEL_CONFIG["human"]["label"]
        except Exception as exc:  # fall through to general model
            model_error = str(exc)
            pred = None
        if pred is None:
            try:
                pred = _run_model("general", work)
                model_used = MODEL_CONFIG["general"]["label"]
            except Exception as exc:
                model_error = str(exc)
                pred = None
    else:
        try:
            pred = _run_model("general", work)
            model_used = MODEL_CONFIG["general"]["label"]
        except Exception as exc:
            model_error = str(exc)
            pred = None
        if pred is None:
            try:
                pred = _run_model("human", work)
                model_used = MODEL_CONFIG["human"]["label"]
            except Exception as exc:
                model_error = str(exc)
                pred = None

    fallback = False
    if pred is None:
        pred = heuristic_subject_mask(work)
        fallback = True
        model_used = "local-saliency-fallback"
    subject = refine_subject(pred, work)
    coverage = float(subject.mean())
    if coverage < 0.006 or coverage > 0.97:
        # Model gave something unusable; use center-weighted fallback.
        if coverage < 0.006:
            subject = heuristic_subject_mask(work)
            model_used = (model_used + " + fallback").strip(" +")
            coverage = float(subject.mean())

    background = 1.0 - subject
    luma = luma255(work).astype(np.float32) / 255.0
    highlights = smoothstep(0.80, 0.99, luma)
    shadows = 1.0 - smoothstep(0.04, 0.28, luma)
    skin = build_skin_mask(work, subject, faces)
    sky = build_sky_mask(work)

    raw_masks: List[Tuple[str, np.ndarray, Dict[str, Any]]] = []
    if person:
        subject_label = "人物"
        subject_sub = f"AI 人像分割 · 识别到 {len(faces)} 张人脸"
    else:
        subject_label = "主体"
        subject_sub = "AI 主体识别 · 智能分离前景与背景"
    raw_masks.append(
        (
            "subject",
            subject,
            {
                "label": subject_label,
                "subtitle": subject_sub,
                "icon": "person" if person else "center_focus_strong",
            },
        )
    )
    raw_masks.append(
        (
            "background",
            background,
            {
                "label": "背景",
                "subtitle": "主体之外 · 压暗、降饱和或虚化",
                "icon": "landscape",
            },
        )
    )
    if skin is not None:
        raw_masks.append(
            (
                "skin",
                skin,
                {
                    "label": "皮肤",
                    "subtitle": "自动识别肤色区域 · 柔肤提亮",
                    "icon": "face_retouching_natural",
                },
            )
        )
    if sky is not None:
        raw_masks.append(
            (
                "sky",
                sky,
                {
                    "label": "天空",
                    "subtitle": "顶部天空区域 · 增强蓝色与云层",
                    "icon": "cloud",
                },
            )
        )
    if float(highlights.mean()) > 0.003:
        raw_masks.append(
            (
                "highlights",
                highlights,
                {
                    "label": "高光",
                    "subtitle": "明亮区域 · 恢复高光细节",
                    "icon": "brightness_high",
                },
            )
        )
    if float(shadows.mean()) > 0.003:
        raw_masks.append(
            (
                "shadows",
                shadows,
                {
                    "label": "阴影",
                    "subtitle": "暗部区域 · 提亮暗部层次",
                    "icon": "brightness_low",
                },
            )
        )

    result: List[Dict[str, Any]] = []
    for role, arr, info in raw_masks:
        arr = np.clip(arr, 0.0, 1.0)
        u8 = np.round(arr * 255.0).astype(np.uint8)
        file = f"{photo_id}_{role}.png"
        cv2.imwrite(
            str(masks_dir / file),
            u8,
            [int(cv2.IMWRITE_PNG_COMPRESSION), 5],
        )
        result.append(
            {
                "role": role,
                "label": info["label"],
                "subtitle": info["subtitle"],
                "icon": info["icon"],
                "coverage": round(float(arr.mean()) * 100.0, 1),
                "file": file,
                "url": f"/media/masks/{file}",
                "width": w,
                "height": h,
            }
        )

    meta = {
        "person": person,
        "faceCount": len(faces),
        "faceBoxes": [list(map(int, b)) for b in faces],
        "subjectLabel": subject_label,
        "model": model_used,
        "fallback": fallback,
        "modelError": model_error,
        "maskWidth": w,
        "maskHeight": h,
        "subjectCoverage": round(coverage * 100.0, 1),
    }
    return result, meta


def heuristic_subject_mask(rgb: np.ndarray) -> np.ndarray:
    """Center-weighted saliency fallback when ONNX models are unavailable."""
    h, w = rgb.shape[:2]
    small = cv2.resize(rgb, (160, 160), interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(small, cv2.COLOR_RGB2LAB).astype(np.float32)
    blur = cv2.GaussianBlur(lab, (0, 0), 14)
    sal = np.linalg.norm(lab - blur, axis=2)
    sal = cv2.GaussianBlur(sal, (0, 0), 8)
    sal = (sal - sal.min()) / (sal.max() - sal.min() + 1e-6)
    yy, xx = np.mgrid[0:160, 0:160].astype(np.float32)
    center = np.exp(-(((xx - 80) / 78) ** 2 + ((yy - 80) / 78) ** 2) * 1.6)
    sal = sal * 0.65 + center * 0.35
    mask = (sal > 0.40).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
    count, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    if count > 1:
        best = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        mask = (labels == best).astype(np.uint8)
    soft = cv2.resize(mask.astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR)
    soft = cv2.GaussianBlur(soft, (0, 0), max(1.0, min(h, w) * 0.008))
    return np.clip(soft, 0.0, 1.0)


# ---------------------------------------------------------------------------
# Preview mirror of the JS grading engine (used by export)
# ---------------------------------------------------------------------------


def _tone(x: np.ndarray, p: Dict[str, float]) -> np.ndarray:
    """Tone + colour math. Input and output are float RGB in 0..1."""
    exposure = float(p.get("exposure", 0.0) or 0.0)
    temp = float(p.get("temperature", 0.0) or 0.0) / 100.0
    tint = float(p.get("tint", 0.0) or 0.0) / 100.0
    exp_mul = 2.0 ** exposure
    r_mul = exp_mul * (1.0 + 0.30 * temp) * (1.0 + 0.16 * tint)
    g_mul = exp_mul * (1.0 + 0.04 * temp) * (1.0 - 0.24 * tint)
    b_mul = exp_mul * (1.0 - 0.30 * temp) * (1.0 + 0.16 * tint)
    x = x * np.array([r_mul, g_mul, b_mul], dtype=np.float32)

    c = float(p.get("contrast", 0.0) or 0.0) / 100.0
    cf = 1.0 + (0.9 * c if c >= 0 else 0.62 * c)
    x = (x - 0.5) * cf + 0.5

    hi = float(p.get("highlights", 0.0) or 0.0) / 100.0
    sh = float(p.get("shadows", 0.0) or 0.0) / 100.0
    wh = float(p.get("whites", 0.0) or 0.0) / 100.0
    bl = float(p.get("blacks", 0.0) or 0.0) / 100.0
    highlight_comp = float(p.get("highlightCompress", 0.0) or 0.0) / 100.0
    shadow_comp = float(p.get("shadowCompress", 0.0) or 0.0) / 100.0
    fade = float(p.get("fade", 0.0) or 0.0) / 100.0
    vib = float(p.get("vibrance", 0.0) or 0.0) / 100.0
    sat = float(p.get("saturation", 0.0) or 0.0) / 100.0

    l = luma255(np.clip(x, 0.0, 1.0))
    if hi:
        x = x + (hi * 0.32 * smoothstep(0.55, 1.0, l))[..., None]
    if sh:
        x = x + (sh * 0.30 * (1.0 - smoothstep(0.02, 0.45, l)))[..., None]
    if wh:
        x = x + (wh * 0.22 * smoothstep(0.45, 1.0, l))[..., None]
    if bl:
        x = x + (bl * 0.20 * (1.0 - smoothstep(0.0, 0.35, l)))[..., None]
    if highlight_comp:
        clamped = np.clip(x, 0.0, 1.0)
        t = smoothstep(0.55, 1.0, clamped)
        x = x - t * (x - 0.55) * 0.42 * highlight_comp
    if shadow_comp:
        clamped = np.clip(x, 0.0, 1.0)
        t = 1.0 - smoothstep(0.0, 0.45, clamped)
        x = x + t * (0.45 - x) * 0.30 * shadow_comp
    if fade:
        f = fade * 0.35
        lift = fade * 0.16
        x = x * (1.0 - f) + lift

    if vib:
        l = luma255(np.clip(x, 0.0, 1.0))
        mx = x.max(axis=2)
        mn = x.min(axis=2)
        sc = np.where(mx > 0.001, np.clip((mx - mn) / np.maximum(mx, 1e-6), 0.0, 1.0), 0.0)
        fac = np.where(vib >= 0, 1.0 + vib * 1.1 * (1.0 - np.minimum(1.0, sc * 1.25)), 1.0 + vib)
        x = l[..., None] + (x - l[..., None]) * fac[..., None]
    if sat:
        l = luma255(np.clip(x, 0.0, 1.0))
        fac = 1.0 + sat
        x = l[..., None] + (x - l[..., None]) * fac
    return np.clip(x, 0.0, 1.0)


def _detail(
    x: np.ndarray,
    clarity: float,
    sharpen: float,
    max_dim: int,
) -> np.ndarray:
    if clarity:
        radius = max(2.0, round(max_dim * 0.010))
        sigma = max(0.6, radius * 0.75)
        blur = cv2.GaussianBlur(x, (0, 0), sigmaX=sigma, sigmaY=sigma, borderType=cv2.BORDER_REFLECT)
        hp = luma255(x) - luma255(blur)
        x = x + (clarity / 100.0 * 1.15 * hp)[..., None]
    if sharpen:
        radius = max(1.0, round(max_dim * 0.0008))
        sigma = max(0.45, radius * 0.6)
        blur = cv2.GaussianBlur(x, (0, 0), sigmaX=sigma, sigmaY=sigma, borderType=cv2.BORDER_REFLECT)
        hp = luma255(x) - luma255(blur)
        x = x + (sharpen / 100.0 * 1.7 * hp)[..., None]
    return np.clip(x, 0.0, 255.0)


def _mixer_is_active(mixer: Any) -> bool:
    if not isinstance(mixer, dict):
        return False
    for mode in ("hue", "saturation", "luminance"):
        values = mixer.get(mode)
        if not isinstance(values, dict):
            continue
        for key in MIXER_BAND_KEYS:
            try:
                if abs(float(values.get(key, 0.0) or 0.0)) > 1e-9:
                    return True
            except (TypeError, ValueError):
                continue
    return False


def _apply_color_mixer(x: np.ndarray, mixer: Any) -> np.ndarray:
    """Apply the Lightroom-style HSL colour mixer; x is float RGB 0..1.

    A pixel hue is blended between the two nearest colour-band centres, so
    adjacent ranges blend smoothly. Grey pixels (chroma < 1%) are left alone.
    """
    if not _mixer_is_active(mixer):
        return x
    hue_adj = np.zeros(len(MIXER_BAND_KEYS), dtype=np.float32)
    sat_adj = np.zeros(len(MIXER_BAND_KEYS), dtype=np.float32)
    lum_adj = np.zeros(len(MIXER_BAND_KEYS), dtype=np.float32)
    for i, key in enumerate(MIXER_BAND_KEYS):
        try:
            hv = clamp(float((mixer.get("hue") or {}).get(key, 0.0) or 0.0), -100.0, 100.0)
            sv = clamp(float((mixer.get("saturation") or {}).get(key, 0.0) or 0.0), -100.0, 100.0)
            lv = clamp(float((mixer.get("luminance") or {}).get(key, 0.0) or 0.0), -100.0, 100.0)
        except (TypeError, ValueError):
            hv = sv = lv = 0.0
        hue_adj[i] = hv / 100.0 * MIXER_HUE_AMPLITUDE[i]
        sat_adj[i] = sv / 100.0
        lum_adj[i] = lv / 100.0
    if not (np.any(hue_adj) or np.any(sat_adj) or np.any(lum_adj)):
        return x

    rgb = np.clip(x, 0.0, 1.0).astype(np.float32)
    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    colorful = chroma >= MIXER_CHROMA_MIN
    if not np.any(colorful):
        return x
    hls = cv2.cvtColor(rgb, cv2.COLOR_RGB2HLS)
    h, l, s = hls[..., 0], hls[..., 1], hls[..., 2]
    hue_shift = np.zeros_like(h)
    sat_delta = np.zeros_like(h)
    lum_delta = np.zeros_like(h)
    for i in range(len(MIXER_BAND_KEYS)):
        lo, hi = MIXER_CENTERS[i], MIXER_CENTERS[i + 1]
        j = (i + 1) % len(MIXER_BAND_KEYS)
        if i == len(MIXER_BAND_KEYS) - 1:
            mask = (h >= lo) & (h <= hi)
        else:
            mask = (h >= lo) & (h < hi)
        if not np.any(mask):
            continue
        t = np.clip((h - lo) / float(hi - lo), 0.0, 1.0)
        st = t * t * (3.0 - 2.0 * t)
        wl, wr = 1.0 - st, st
        hue_shift[mask] = (wl * hue_adj[i] + wr * hue_adj[j])[mask]
        sat_delta[mask] = (wl * sat_adj[i] + wr * sat_adj[j])[mask]
        lum_delta[mask] = (wl * lum_adj[i] + wr * lum_adj[j])[mask]

    active = colorful & ((np.abs(hue_shift) > 1e-9) | (np.abs(sat_delta) > 1e-9) | (np.abs(lum_delta) > 1e-9))
    if not np.any(active):
        return x
    h2 = np.mod(h + hue_shift, 360.0)
    s2 = np.clip(s * (1.0 + sat_delta), 0.0, 1.0)
    l2 = np.where(lum_delta >= 0.0, l + (1.0 - l) * lum_delta * 0.62, l * (1.0 + lum_delta * 0.82))
    hls2 = np.ascontiguousarray(
        np.dstack([h2.astype(np.float32), np.clip(l2, 0.0, 1.0).astype(np.float32), s2.astype(np.float32)])
    )
    adjusted = cv2.cvtColor(hls2, cv2.COLOR_HLS2RGB)
    adjusted = np.clip(adjusted, 0.0, 1.0)
    result = np.where(active[..., None], adjusted, rgb)
    return result.astype(np.float32)


def _normalize_curve_points(raw: Any) -> List[List[int]]:
    pts: List[List[int]] = []
    if isinstance(raw, (list, tuple)):
        for point in raw:
            if not isinstance(point, (list, tuple)) or len(point) < 2:
                continue
            try:
                x = int(round(clamp(float(point[0] or 0.0), 0.0, 255.0)))
                y = int(round(clamp(float(point[1] or 0.0), 0.0, 255.0)))
            except (TypeError, ValueError):
                continue
            pts.append([x, y])
    if not pts:
        return [[0, 0], [255, 255]]
    pts.sort(key=lambda p: p[0])
    unique: List[List[int]] = []
    for point in pts:
        if unique and point[0] == unique[-1][0]:
            unique[-1] = point
        else:
            unique.append(point)
    if unique[0][0] > 0:
        unique.insert(0, [0, 0])
    else:
        unique[0][0] = 0
    if unique[-1][0] < 255:
        unique.append([255, 255])
    return unique


def _curve_points_identity(points: Sequence[Sequence[float]]) -> bool:
    return all(abs(float(p[0]) - float(p[1])) <= 0.5 for p in points)


def _curve_channel_is_active(raw: Any) -> bool:
    return not _curve_points_identity(_normalize_curve_points(raw))


def _pchip_edge_slope(h0: float, h1: float, d0: float, d1: float) -> float:
    m = ((2.0 * h0 + h1) * d0 - h0 * d1) / (h0 + h1)
    if m * d0 <= 0:
        m = 0.0
    elif d0 * d1 < 0 and abs(m) > 3.0 * abs(d0):
        m = 3.0 * d0
    return m


def _curve_lut(raw_points: Any) -> np.ndarray:
    pts = _normalize_curve_points(raw_points)
    n = len(pts)
    out = np.arange(256, dtype=np.uint8)
    if _curve_points_identity(pts):
        return out
    h = [max(1.0, float(pts[i + 1][0] - pts[i][0])) for i in range(n - 1)]
    delta = [(float(pts[i + 1][1] - pts[i][1])) / h[i] for i in range(n - 1)]
    m = [0.0] * n
    if n == 2:
        m[0] = m[1] = delta[0]
    else:
        for i in range(1, n - 1):
            if delta[i - 1] * delta[i] <= 0:
                m[i] = 0.0
            else:
                w1 = 2.0 * h[i] + h[i - 1]
                w2 = h[i] + 2.0 * h[i - 1]
                m[i] = (w1 + w2) / (w1 / delta[i - 1] + w2 / delta[i])
        m[0] = _pchip_edge_slope(h[0], h[1], delta[0], delta[1])
        m[n - 1] = _pchip_edge_slope(h[n - 2], h[n - 3], delta[n - 2], delta[n - 3])
    seg = 0
    out = np.zeros(256, dtype=np.uint8)
    for x in range(256):
        if x <= pts[0][0]:
            out[x] = int(pts[0][1])
            continue
        if x >= pts[n - 1][0]:
            out[x] = int(pts[n - 1][1])
            continue
        while seg < n - 2 and x > pts[seg + 1][0]:
            seg += 1
        xi, yi = float(pts[seg][0]), float(pts[seg][1])
        xj, yj = float(pts[seg + 1][0]), float(pts[seg + 1][1])
        hh = h[seg]
        t = clamp((float(x) - xi) / hh, 0.0, 1.0)
        t2 = t * t
        t3 = t2 * t
        y = (
            (2.0 * t3 - 3.0 * t2 + 1.0) * yi
            + (t3 - 2.0 * t2 + t) * hh * m[seg]
            + (-2.0 * t3 + 3.0 * t2) * yj
            + (t3 - t2) * hh * m[seg + 1]
        )
        out[x] = int(math.floor(clamp(y, 0.0, 255.0) + 0.5))
    return out


def _build_tone_curve_luts(curve: Any) -> Dict[str, np.ndarray]:
    src = curve if isinstance(curve, dict) else {}
    master = _curve_lut(src.get("rgb"))
    lr = _curve_lut(src.get("red"))
    lg = _curve_lut(src.get("green"))
    lb = _curve_lut(src.get("blue"))
    luts = {key: np.zeros(256, dtype=np.uint8) for key in ("red", "green", "blue")}
    for i in range(256):
        luts["red"][i] = lr[master[i]]
        luts["green"][i] = lg[master[i]]
        luts["blue"][i] = lb[master[i]]
    return luts


def _curve_is_active(curve: Any) -> bool:
    if not isinstance(curve, dict):
        return False
    return any(_curve_channel_is_active(curve.get(channel)) for channel in CURVE_CHANNELS)


def _apply_tone_curve(x: np.ndarray, curve: Any) -> np.ndarray:
    if not _curve_is_active(curve):
        return x
    luts = _build_tone_curve_luts(curve)
    idx = np.clip(np.rint(x * 255.0), 0, 255).astype(np.int16)
    out = np.empty_like(x, dtype=np.float32)
    out[..., 0] = luts["red"][idx[..., 0]]
    out[..., 1] = luts["green"][idx[..., 1]]
    out[..., 2] = luts["blue"][idx[..., 2]]
    return (out / 255.0).astype(np.float32)


def _hue_to_rgb(hue: Any) -> Tuple[float, float, float]:
    try:
        h = ((float(hue) % 360.0) + 360.0) % 360.0
    except (TypeError, ValueError):
        h = 0.0
    hp = h / 60.0
    x = 1.0 - abs((hp % 2.0) - 1.0)
    if hp < 1:
        return 1.0, x, 0.0
    if hp < 2:
        return x, 1.0, 0.0
    if hp < 3:
        return 0.0, 1.0, x
    if hp < 4:
        return 0.0, x, 1.0
    if hp < 5:
        return x, 0.0, 1.0
    return 1.0, 0.0, x


def _color_grading_is_active(grading: Any) -> bool:
    if not isinstance(grading, dict):
        return False
    for key in GRADING_RANGE_KEYS:
        raw = grading.get(key)
        if not isinstance(raw, dict):
            continue
        try:
            if abs(float(raw.get("saturation", 0.0) or 0.0)) > 1e-9:
                return True
            if abs(float(raw.get("luminance", 0.0) or 0.0)) > 1e-9:
                return True
        except (TypeError, ValueError):
            continue
    return False


def _apply_color_grading(x: np.ndarray, grading: Any) -> np.ndarray:
    if not _color_grading_is_active(grading):
        return x
    ranges = []
    for key in GRADING_RANGE_KEYS:
        raw = grading.get(key) if isinstance(grading, dict) and isinstance(grading.get(key), dict) else {}
        try:
            hue = ((float(raw.get("hue", 0.0) or 0.0) % 360.0) + 360.0) % 360.0
            sat = clamp(float(raw.get("saturation", 0.0) or 0.0), 0.0, 100.0) / 100.0
            lum = clamp(float(raw.get("luminance", 0.0) or 0.0), -100.0, 100.0) / 100.0
        except (TypeError, ValueError):
            hue, sat, lum = 0.0, 0.0, 0.0
        ranges.append({"color": _hue_to_rgb(hue), "sat": sat, "lum": lum})
    try:
        blending = clamp(float((grading or {}).get("blending", 50.0) or 0.0) / 100.0, 0.0, 1.0)
        balance = clamp(float((grading or {}).get("balance", 0.0) or 0.0), -100.0, 100.0) / 100.0
    except (TypeError, ValueError):
        blending, balance = 0.5, 0.0
    sharp = 2.4 - 1.4 * blending
    chroma_gain = 0.4
    lum_gain = 0.3
    rgb = np.clip(x, 0.0, 1.0).astype(np.float32)
    lum = luma255(rgb)
    t = np.clip(lum + balance * 0.35, 0.0, 1.0)
    s_pow = np.power(1.0 - t, sharp)
    h_pow = np.power(t, sharp)
    m_pow = 4.0 * t * (1.0 - t)
    total = s_pow + h_pow + m_pow
    weights = [s_pow / total, m_pow / total, h_pow / total]
    rr = rgb[..., 0].copy()
    gg = rgb[..., 1].copy()
    bb = rgb[..., 2].copy()
    for k, rng in enumerate(ranges):
        w = weights[k]
        if rng["sat"]:
            amount = rng["sat"] * w * chroma_gain
            rr += (rng["color"][0] - 0.5) * amount
            gg += (rng["color"][1] - 0.5) * amount
            bb += (rng["color"][2] - 0.5) * amount
        if rng["lum"]:
            add = rng["lum"] * w * lum_gain
            rr += add
            gg += add
            bb += add
    out = np.stack([rr, gg, bb], axis=-1)
    return np.clip(out, 0.0, 1.0).astype(np.float32)


def _has_local_tone(layer: Dict[str, Any]) -> bool:
    return any(
        abs(float(layer.get(k, 0.0) or 0.0)) > 1e-6
        for k in (
            "exposure",
            "contrast",
            "highlights",
            "shadows",
            "saturation",
            "temperature",
            "tint",
            "clarity",
        )
    )


def _apply_local_and_bokeh(
    x: np.ndarray,
    masks: Dict[str, np.ndarray],
    state: Dict[str, Any],
) -> np.ndarray:
    """x is float RGB 0..1. Applies local mask layers then lens bokeh."""
    h, w = x.shape[:2]
    max_dim = max(w, h)
    layers = ((state.get("masks") or {}).get("layers")) or {}
    for role in MASK_ORDER:
        layer = layers.get(role)
        mask = masks.get(role)
        if not layer or mask is None or layer.get("enabled", True) is False:
            continue
        opacity = clamp(float(layer.get("opacity", 100.0)) / 100.0)
        if opacity <= 0:
            continue
        a = mask * opacity
        if _has_local_tone(layer):
            current = x
            variant = _tone(current, layer)
            clarity = float(layer.get("clarity", 0.0) or 0.0)
            if clarity:
                radius = max(2.0, round(max_dim * 0.005))
                sigma = max(0.6, radius * 0.75)
                blur = cv2.GaussianBlur(
                    current, (0, 0), sigmaX=sigma, sigmaY=sigma, borderType=cv2.BORDER_REFLECT
                )
                hp = luma255(current) - luma255(blur)
                variant = np.clip(variant + (clarity / 100.0 * 1.15 * hp)[..., None], 0.0, 1.0)
            x = current * (1.0 - a[..., None]) + variant * a[..., None]
        blur_strength = float(layer.get("blur", 0.0) or 0.0)
        if blur_strength > 0:
            radius = max(1.0, max_dim * 0.018 * blur_strength / 100.0)
            sigma = max(0.4, radius * 0.85)
            blurred = cv2.GaussianBlur(
                x, (0, 0), sigmaX=sigma, sigmaY=sigma, borderType=cv2.BORDER_REFLECT
            )
            b_alpha = a * min(1.0, blur_strength / 35.0)
            x = x * (1.0 - b_alpha[..., None]) + blurred * b_alpha[..., None]

    bokeh = (state.get("effects") or {}).get("bokeh") or {}
    if bokeh.get("enabled") and float(bokeh.get("amount", 0.0) or 0.0) > 0 and masks:
        amount = float(bokeh.get("amount", 0.0))
        mode = bokeh.get("mode", "background")
        if mode == "background" and "subject" in masks:
            radius = max(0.8, max_dim * 0.022 * amount / 100.0)
            sigma = max(0.4, radius * 0.85)
            blurred = cv2.GaussianBlur(
                x, (0, 0), sigmaX=sigma, sigmaY=sigma, borderType=cv2.BORDER_REFLECT
            )
            alpha = (1.0 - masks["subject"])[..., None]
            x = x * (1.0 - alpha) + blurred * alpha
        elif mode == "whole":
            radius = max(0.8, max_dim * 0.016 * amount / 100.0)
            sigma = max(0.4, radius * 0.85)
            x = cv2.GaussianBlur(
                x, (0, 0), sigmaX=sigma, sigmaY=sigma, borderType=cv2.BORDER_REFLECT
            )
    return x


def _apply_stretch(x: np.ndarray, st: Dict[str, Any]) -> np.ndarray:
    if not st or not st.get("enabled") or float(st.get("amount", 0.0) or 0.0) <= 0:
        return x
    if st.get("mode") == "sort":
        return _pixel_sort(x, st)
    h, w = x.shape[:2]
    amount = clamp(float(st.get("amount", 0.0)) / 100.0)
    angle = math.radians(float(st.get("angle", 0.0) or 0.0))
    dx, dy = math.cos(angle), math.sin(angle)
    cx, cy = (w - 1) / 2.0, (h - 1) / 2.0
    diag = math.hypot(w, h)
    u0 = (float(st.get("anchor", 50.0)) / 100.0 - 0.5) * diag
    span = clamp(float(st.get("length", 35.0)) / 100.0) * diag * 0.8
    if span < 1.0:
        return x
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    u = (xs - cx) * dx + (ys - cy) * dy
    raw_d = u - u0
    two_way = st.get("mode") == "twoway"
    if two_way:
        sign = np.where(raw_d >= 0, 1.0, -1.0).astype(np.float32)
        dist = np.abs(raw_d)
    else:
        sign = np.ones_like(raw_d, dtype=np.float32)
        dist = raw_d
    fade = max(1.0, min(18.0, span * 0.06)) if max(w, h) <= 2000 else max(1.0, span * 0.02)
    valid = (dist > 0) & (dist < span)
    map_x = (xs - sign * dist * dx).astype(np.float32)
    map_y = (ys - sign * dist * dy).astype(np.float32)
    sampled = cv2.remap(x, map_x, map_y, interpolation=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    k = amount * np.minimum(1.0, dist / fade) * (1.0 - smoothstep(span * 0.82, span, dist))
    k = np.where(valid, k, 0.0).astype(np.float32)
    return x * (1.0 - k[..., None]) + sampled * k[..., None]


def _pixel_sort(x: np.ndarray, st: Dict[str, Any]) -> np.ndarray:
    """Pixel sorting along rows or columns, in chunks of a controllable length."""
    h, w = x.shape[:2]
    amount = clamp(float(st.get("amount", 0.0)) / 100.0)
    angle = float(st.get("angle", 0.0) or 0.0) % 180.0
    vertical = 45.0 <= angle < 135.0
    threshold = 0.25 + clamp(float(st.get("anchor", 50.0)) / 100.0) * 0.55
    length = clamp(float(st.get("length", 35.0)) / 100.0)
    data = x
    if vertical:
        data = np.transpose(x, (1, 0, 2))
    lines, width = data.shape[:2]
    seg = max(4, int(round(length * width * 0.6)))
    lum = luma255(data * 255.0) if data.dtype != np.uint8 else luma255(data)
    out = data.copy()
    for y in range(lines):
        row_l = lum[y]
        row = data[y]
        xx = 0
        while xx < width:
            if row_l[xx] <= threshold * 255.0:
                xx += 1
                continue
            start = xx
            while xx < width and row_l[xx] > threshold * 255.0:
                xx += 1
            end = xx
            pos = start
            while pos < end:
                cend = min(end, pos + seg)
                if cend - pos > 1:
                    idx = np.arange(pos, cend)
                    order = idx[np.argsort(row_l[pos:cend], kind="stable")]
                    sorted_px = row[order]
                    out[y, pos:cend] = row[pos:cend] * (1.0 - amount) + sorted_px * amount
                pos = cend
    if vertical:
        out = np.transpose(out, (1, 0, 2))
    return out


def _hdr_is_active(hdr: Any) -> bool:
    return isinstance(hdr, dict) and bool(hdr.get("enabled")) and float(hdr.get("amount", 0.0) or 0.0) > 0


def _apply_hdr(x: np.ndarray, hdr: Any) -> np.ndarray:
    """Local tone mapping for the HDR effect; mirrors engine.js hdrPixels."""
    if not _hdr_is_active(hdr):
        return x
    strength = clamp(float(hdr.get("amount", 0.0) or 0.0) / 100.0)
    radius_value = clamp(float(hdr.get("radius", 50.0) or 0.0), 0.0, 100.0)
    saturation = clamp(float(hdr.get("saturation", 25.0) or 0.0), 0.0, 100.0) / 100.0
    h, w = x.shape[:2]
    max_dim = max(w, h)
    radius = max(2, int(round(max_dim * (0.008 + (radius_value / 100.0) * 0.045))))
    ksize = radius * 2 + 1
    blur = cv2.blur(x, (ksize, ksize), borderType=cv2.BORDER_REPLICATE)
    blur = cv2.blur(blur, (ksize, ksize), borderType=cv2.BORDER_REPLICATE)
    rgb = np.clip(x, 0.0, 1.0).astype(np.float32)
    lum = luma255(rgb)
    local = luma255(blur)
    gamma = 1.0 / (1.0 + 0.55 * strength)
    lifted = np.power(np.clip(lum, 0.0, 1.0), gamma)
    # Gently roll off the top end after the gamma lift so bright areas keep detail.
    lifted = lifted - strength * 0.085 * smoothstep(0.78, 1.0, lifted)
    new_l = np.clip(lifted + (lum - local) * (1.15 * strength), 0.0, 1.0)
    delta = new_l - lum
    rgb = np.clip(rgb + delta[..., None], 0.0, 1.0)
    l2 = luma255(rgb)
    sat_gain = 1.0 + saturation * strength * 0.85
    rgb = l2[..., None] + (rgb - l2[..., None]) * sat_gain
    return np.clip(rgb, 0.0, 1.0).astype(np.float32)


def _light_source_color(temperature: Any) -> Tuple[float, float, float]:
    try:
        t = clamp(float(temperature or 0.0), -100.0, 100.0) / 100.0
    except (TypeError, ValueError):
        t = 0.0
    if t >= 0:
        return 1.0, 1.0 + (0.72 - 1.0) * t, 1.0 + (0.38 - 1.0) * t
    cool = -t
    return 1.0 + (0.56 - 1.0) * cool, 1.0 + (0.78 - 1.0) * cool, 1.0


def _lights_is_active(lights: Any) -> bool:
    if not isinstance(lights, dict):
        return False
    sources = lights.get("sources")
    if not isinstance(sources, list):
        return False
    for source in sources:
        if not isinstance(source, dict) or source.get("enabled") is False:
            continue
        try:
            if float(source.get("intensity", 0.0) or 0.0) > 0 and float(source.get("radius", 0.0) or 0.0) > 0:
                return True
        except (TypeError, ValueError):
            continue
    return False


def _apply_light_sources(x: np.ndarray, lights: Any) -> np.ndarray:
    """Screen-blend additive light sources; mirrors engine.js applyLightSources."""
    if not _lights_is_active(lights):
        return x
    h, w = x.shape[:2]
    max_dim = max(w, h)
    aspect_x = w / max_dim
    aspect_y = h / max_dim
    out = np.clip(x, 0.0, 1.0).astype(np.float32).copy()
    for source in lights.get("sources") or []:
        if not isinstance(source, dict) or source.get("enabled") is False:
            continue
        try:
            intensity = clamp(float(source.get("intensity", 0.0) or 0.0), 0.0, 100.0) / 100.0
            radius_norm = clamp(float(source.get("radius", 0.0) or 0.0), 5.0, 100.0) / 100.0
        except (TypeError, ValueError):
            continue
        if intensity <= 0.0 or radius_norm <= 0.0:
            continue
        try:
            feather = clamp(float(source.get("feather", 70.0) or 0.0), 0.0, 100.0) / 100.0
            sx = clamp(float(source.get("x", 0.5) or 0.0), 0.0, 1.0)
            sy = clamp(float(source.get("y", 0.35) or 0.0), 0.0, 1.0)
        except (TypeError, ValueError):
            continue
        color = _light_source_color(source.get("temperature", 0.0))
        radius_px = radius_norm * max_dim
        x0 = max(0, int(math.floor(sx * w - radius_px)))
        x1 = min(w - 1, int(math.ceil(sx * w + radius_px)))
        y0 = max(0, int(math.floor(sy * h - radius_px)))
        y1 = min(h - 1, int(math.ceil(sy * h + radius_px)))
        if x1 < x0 or y1 < y0:
            continue
        yy, xx = np.mgrid[y0 : y1 + 1, x0 : x1 + 1].astype(np.float32)
        nx = (xx + 0.5) / w
        ny = (yy + 0.5) / h
        dx = (nx - sx) * aspect_x
        dy = (ny - sy) * aspect_y
        dist = np.sqrt(dx * dx + dy * dy)
        inside = dist < radius_norm
        if not np.any(inside):
            continue
        fall = np.zeros_like(dist)
        if feather <= 1e-6:
            fall[inside] = 1.0
        else:
            inner = radius_norm * (1.0 - feather)
            fall[dist <= inner] = 1.0
            mid = inside & (dist > inner)
            if np.any(mid):
                t = (dist[mid] - inner) / max(1e-6, radius_norm - inner)
                fall[mid] = 1.0 - t * t * (3.0 - 2.0 * t)
        add = intensity * 0.85 * fall
        region = out[y0 : y1 + 1, x0 : x1 + 1]
        for c in range(3):
            light_c = color[c] * add
            region[..., c] = region[..., c] + light_c * (1.0 - region[..., c])
        out[y0 : y1 + 1, x0 : x1 + 1] = np.clip(region, 0.0, 1.0)
    return out


def _finish(x: np.ndarray, adjust: Dict[str, Any]) -> np.ndarray:
    h, w = x.shape[:2]
    vig = float(adjust.get("vignette", 0.0) or 0.0) / 100.0
    grain = float(adjust.get("grain", 0.0) or 0.0) / 100.0
    if vig:
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        nx = (xx + 0.5) / w - 0.5
        ny = (yy + 0.5) / h - 0.5
        rn = np.sqrt(nx * nx + ny * ny) / math.sqrt(0.5)
        vmask = smoothstep(0.35, 1.0, rn)
        if vig > 0:
            k = 1.0 - vig * 0.55 * vmask
        else:
            k = 1.0 + (-vig) * 0.45 * vmask
        x = x * k[..., None]
    if grain:
        rng = np.random.default_rng(270101)
        noise = rng.uniform(-1.0, 1.0, size=(h, w)).astype(np.float32)
        lum = np.clip(luma255(np.clip(x, 0.0, 1.0)), 0.0, 1.0)
        weight = 0.55 + 0.45 * (1.0 - np.abs(lum * 2.0 - 1.0))
        x = x + (noise * (grain * 0.085) * weight)[..., None]
    return np.clip(x, 0.0, 1.0)


def grade_rgb(
    rgb: np.ndarray,
    state: Dict[str, Any],
    masks: Optional[Dict[str, np.ndarray]] = None,
    masks_dir: Optional[Path] = None,
) -> np.ndarray:
    """Full-resolution grade using the same stages as the JS preview engine."""
    h, w = rgb.shape[:2]
    adjust = {**DEFAULT_ADJUST, **((state.get("adjust") or {}))}
    x = rgb.astype(np.float32) / 255.0
    x = _tone(x, adjust)
    x = _detail(x * 255.0, float(adjust.get("clarity", 0.0)), float(adjust.get("sharpen", 0.0)), max(w, h)) / 255.0
    x = _apply_tone_curve(x, state.get("curve"))
    x = _apply_color_mixer(x, state.get("mixer"))
    x = _apply_color_grading(x, state.get("colorGrading"))
    x = _apply_hdr(x, (state.get("effects") or {}).get("hdr"))
    if masks is None:
        masks = {}
        if masks_dir:
            for role in MASK_ORDER:
                path = masks_dir / f"{state.get('photoId', '')}_{role}.png"
                if path.exists():
                    m = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
                    if m is not None:
                        masks[role] = cv2.resize(m, (w, h), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255.0
    x = _apply_local_and_bokeh(x, masks, state)
    x = _apply_stretch(x, (state.get("effects") or {}).get("stretch") or {})
    x = _apply_light_sources(x, (state.get("effects") or {}).get("lights"))
    x = _finish(x, adjust)
    return np.clip(np.round(x * 255.0), 0, 255).astype(np.uint8)


def load_masks_for_export(photo: Dict[str, Any], masks_dir: Path, w: int, h: int) -> Dict[str, np.ndarray]:
    masks: Dict[str, np.ndarray] = {}
    for m in photo.get("masks") or []:
        role = m.get("role")
        path = masks_dir / m.get("file", "")
        if not path.exists() or not path.is_file():
            continue
        arr = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
        if arr is None:
            continue
        if arr.shape[:2] != (h, w):
            arr = cv2.resize(arr, (w, h), interpolation=cv2.INTER_LINEAR)
        masks[role] = arr.astype(np.float32) / 255.0
    return masks


def encode_export(
    rgb: np.ndarray,
    fmt: str = "jpeg",
    quality: int = 92,
    title: str = "InspiCrete",
) -> Tuple[bytes, str, str]:
    fmt = "png" if fmt.lower() == "png" else "jpeg"
    quality = int(max(50, min(100, quality)))
    img = Image.fromarray(rgb)
    exif = Image.Exif()
    exif[0x0131] = SOFTWARE
    exif[0x0132] = "2026:12:30 20:00:00"
    buf = io.BytesIO()
    if fmt == "png":
        from PIL.PngImagePlugin import PngInfo

        info = PngInfo()
        info.add_text("Software", SOFTWARE)
        info.add_text("Title", title)
        img.save(buf, "PNG", optimize=True, pnginfo=info, exif=exif)
        return buf.getvalue(), "image/png", "png"
    img.save(
        buf,
        "JPEG",
        quality=quality,
        subsampling=0 if quality >= 88 else 1,
        optimize=True,
        progressive=True,
        exif=exif,
    )
    return buf.getvalue(), "image/jpeg", "jpg"


def prepare_export(
    image_path: Path,
    photo: Dict[str, Any],
    state: Dict[str, Any],
    masks_dir: Path,
    fmt: str,
    quality: int,
    long_edge: Optional[int],
    title: str,
) -> Tuple[bytes, str, str, int, int]:
    rgb = load_rgb(image_path)
    h, w = rgb.shape[:2]
    if long_edge and max(w, h) > long_edge:
        scale = long_edge / max(w, h)
        nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
        rgb = cv2.resize(rgb, (nw, nh), interpolation=cv2.INTER_AREA)
        h, w = rgb.shape[:2]
    masks = load_masks_for_export(photo, masks_dir, w, h)
    graded = grade_rgb(rgb, state, masks=masks)
    data, mime, ext = encode_export(graded, fmt=fmt, quality=quality, title=title)
    return data, mime, ext, w, h


# ---------------------------------------------------------------------------
# Multi-image stacking
# ---------------------------------------------------------------------------


def _fit_cover(rgb: np.ndarray, tw: int, th: int) -> np.ndarray:
    h, w = rgb.shape[:2]
    scale = max(tw / w, th / h)
    nw, nh = max(tw, int(round(w * scale))), max(th, int(round(h * scale)))
    resized = cv2.resize(rgb, (nw, nh), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_LANCZOS4)
    x0 = (nw - tw) // 2
    y0 = (nh - th) // 2
    return resized[y0 : y0 + th, x0 : x0 + tw]


def _align_to_reference(images: List[np.ndarray]) -> List[np.ndarray]:
    """Translation alignment (ECC with phase-correlation fallback)."""
    ref = images[0]
    h, w = ref.shape[:2]
    scale = min(1.0, 900.0 / max(h, w))
    sw, sh = int(round(w * scale)), int(round(h * scale))
    ref_gray = cv2.cvtColor(cv2.resize(ref, (sw, sh), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2GRAY)
    ref_gray = cv2.GaussianBlur(ref_gray, (0, 0), 1.2).astype(np.float32)
    out = [ref]
    for img in images[1:]:
        gray = cv2.cvtColor(cv2.resize(img, (sw, sh), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2GRAY)
        gray = cv2.GaussianBlur(gray, (0, 0), 1.2).astype(np.float32)
        warp_small = np.eye(2, 3, dtype=np.float32)
        aligned = img
        try:
            criteria = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-4)
            cc, warp_small = cv2.findTransformECC(
                ref_gray, gray, warp_small, cv2.MOTION_TRANSLATION, criteria, None, 5
            )
            tx, ty = float(warp_small[0, 2]) / scale, float(warp_small[1, 2]) / scale
            if abs(tx) > w * 0.18 or abs(ty) > h * 0.18 or not math.isfinite(tx + ty):
                raise RuntimeError("shift too large")
            warp = np.array([[1.0, 0.0, tx], [0.0, 1.0, ty]], dtype=np.float32)
            aligned = cv2.warpAffine(img, warp, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
        except Exception:
            try:
                (dx, dy), _ = cv2.phaseCorrelate(ref_gray, gray)
                tx, ty = dx / scale, dy / scale
                if abs(tx) <= w * 0.18 and abs(ty) <= h * 0.18 and math.isfinite(tx + ty):
                    warp = np.array([[1.0, 0.0, -tx], [0.0, 1.0, -ty]], dtype=np.float32)
                    aligned = cv2.warpAffine(img, warp, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            except Exception:
                aligned = img
        out.append(aligned)
    return out


def _exposure_fusion(images: List[np.ndarray]) -> np.ndarray:
    try:
        merge = cv2.createMergeMertens(1.0, 1.0, 1.0)
        merged = merge.process([im.astype(np.float32) / 255.0 for im in images])
        if merged is not None:
            merged = np.clip(merged, 0.0, 1.0)
            return np.round(merged * 255.0).astype(np.uint8)
    except Exception:
        pass
    # Weighted well-exposedness + local contrast + saturation fallback.
    h, w = images[0].shape[:2]
    acc = np.zeros((h, w, 3), np.float32)
    wsum = np.full((h, w), 1e-6, np.float32)
    for img in images:
        f = img.astype(np.float32) / 255.0
        gray = luma255(f)
        well = np.exp(-((gray - 0.5) ** 2) / (2 * 0.22 ** 2))
        if max(w, h) > 700:
            contrast = np.abs(gray - cv2.GaussianBlur(gray, (0, 0), 5.0))
        else:
            contrast = np.abs(gray - cv2.GaussianBlur(gray, (0, 0), 3.0))
        mx = f.max(axis=2)
        mn = f.min(axis=2)
        sat = (mx - mn) / np.maximum(mx, 1e-4)
        wgt = (well ** 1.5) * (0.25 + contrast * 4.0) * (0.4 + sat)
        acc += f * wgt[..., None]
        wsum += wgt
    return np.round(np.clip(acc / wsum[..., None], 0.0, 1.0) * 255.0).astype(np.uint8)


def stack_images(
    images: List[np.ndarray],
    mode: str = "average",
    align: bool = False,
    max_edge: int = 3200,
) -> Tuple[np.ndarray, str]:
    if len(images) < 2:
        raise ValueError("堆栈至少需要两张照片")
    tw = min(im.shape[1] for im in images)
    th = min(im.shape[0] for im in images)
    if max(tw, th) > max_edge:
        scale = max_edge / max(tw, th)
        tw, th = max(1, int(round(tw * scale))), max(1, int(round(th * scale)))
    fitted = [_fit_cover(im, tw, th) for im in images]
    if align:
        fitted = _align_to_reference(fitted)
    stack = np.stack(fitted, axis=0)
    if mode == "max":
        result = np.maximum.reduce(fitted)
    elif mode == "median":
        result = np.round(np.median(stack, axis=0)).astype(np.uint8)
    elif mode == "fusion":
        result = _exposure_fusion(fitted)
    elif mode == "focus":
        sharpness = []
        for im in fitted:
            g = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY)
            lap = cv2.Laplacian(g, cv2.CV_32F, ksize=3)
            sharpness.append(cv2.GaussianBlur(np.abs(lap), (0, 0), 3.0))
        idx = np.argmax(np.stack(sharpness, axis=0), axis=0)
        result = np.take_along_axis(stack, idx[None, :, :, None], axis=0)[0]
    else:
        mode = "average"
        result = np.round(np.mean(stack, axis=0, dtype=np.float32)).astype(np.uint8)
    label = STACK_MODES.get(mode, "平均值")
    return result.astype(np.uint8), label


# ---------------------------------------------------------------------------
# Small self-test helper
# ---------------------------------------------------------------------------


def self_test() -> Dict[str, Any]:
    status = model_status()
    return {"ok": any(v["present"] for v in status.values()), "models": status}


if __name__ == "__main__":
    import json
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == "models":
        print(json.dumps(model_status(), ensure_ascii=False, indent=2))
    else:
        print(json.dumps(self_test(), ensure_ascii=False, indent=2))
