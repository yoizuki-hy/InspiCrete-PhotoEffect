"""InspiCrete PhotoEffect local web server.

Serves the Material You 3 front-end and a small JSON API backed by
image_engine.py (Python + NumPy + OpenCV + ONNX Runtime).

Run:
    python server.py --port 8787
"""

from __future__ import annotations

import argparse
import json
import mimetypes
import os
import re
import threading
import time
import uuid
import webbrowser
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import parse_qs, quote, unquote, urlparse

import cv2
import numpy as np
from PIL import Image

import image_engine as ie

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
DATA_DIR = Path(os.environ.get("INSPICRETE_DATA_DIR") or (BASE_DIR / "data")).expanduser().resolve()
PHOTOS_DIR = DATA_DIR / "photos"
MASKS_DIR = DATA_DIR / "masks"
EXPORT_DIR = DATA_DIR / "exports"
LIBRARY_PATH = DATA_DIR / "library.json"

VERSION = ie.VERSION
SOFTWARE = ie.SOFTWARE
MAX_UPLOAD = 256 * 1024 * 1024

HEAVY_LOCK = threading.Lock()

mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("text/javascript; charset=utf-8", ".js")
mimetypes.add_type("text/css; charset=utf-8", ".css")


def now_iso() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def atomic_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, path)


class Library:
    def __init__(self) -> None:
        self.lock = threading.RLock()
        self.photos: List[Dict[str, Any]] = []
        self.load()

    def load(self) -> None:
        if LIBRARY_PATH.exists():
            try:
                data = json.loads(LIBRARY_PATH.read_text(encoding="utf-8"))
                self.photos = list(data.get("photos") or [])
            except Exception as exc:
                backup = LIBRARY_PATH.with_name(f"library.corrupt.{int(time.time())}.json")
                try:
                    os.replace(LIBRARY_PATH, backup)
                except Exception:
                    pass
                print(f"[library] 读取失败，已备份损坏文件: {exc}")
                self.photos = []

    def save(self) -> None:
        atomic_json(
            LIBRARY_PATH,
            {"version": 1, "software": SOFTWARE, "updatedAt": now_iso(), "photos": self.photos},
        )

    def add(self, record: Dict[str, Any]) -> None:
        with self.lock:
            self.photos.append(record)
            self.save()

    def find(self, photo_id: str) -> Optional[Dict[str, Any]]:
        for p in self.photos:
            if p.get("id") == photo_id:
                return p
        return None

    def remove(self, photo_id: str) -> Optional[Dict[str, Any]]:
        with self.lock:
            for i, p in enumerate(self.photos):
                if p.get("id") == photo_id:
                    rec = self.photos.pop(i)
                    self.save()
                    return rec
        return None


LIB = Library()


def title_from_name(name: str) -> str:
    stem = Path(name or "").stem.strip()
    stem = stem.replace("_", " ").replace("-", " ")
    stem = re.sub(r"\s+", " ", stem)
    return stem[:42] if stem else "未命名照片"


def new_id() -> str:
    return uuid.uuid4().hex[:12]


def save_photo_files(
    rgb: np.ndarray,
    photo_id: str,
    masks: bool = True,
) -> Tuple[List[Dict[str, Any]], Dict[str, Any], Dict[str, Any]]:
    deriv = ie.save_derivatives(rgb, PHOTOS_DIR, photo_id)
    mask_list, meta = ie.analyze_masks(rgb, MASKS_DIR, photo_id)
    for m in mask_list:
        m["url"] = f"/media/masks/{m['file']}"
    return mask_list, meta, deriv


def make_record(
    photo_id: str,
    name: str,
    title: str,
    source: str,
    mask_list: List[Dict[str, Any]],
    meta: Dict[str, Any],
    deriv: Dict[str, Any],
    **extra: Any,
) -> Dict[str, Any]:
    record: Dict[str, Any] = {
        "id": photo_id,
        "name": name,
        "title": title,
        "source": source,
        "createdAt": now_iso(),
        "width": deriv["width"],
        "height": deriv["height"],
        "urls": deriv["urls"],
        "masks": mask_list,
        "maskMeta": meta,
        "analyzed": True,
        "state": None,
    }
    record.update(extra)
    return record


def import_photo(name: str, data: bytes, skip_masks: bool = False) -> Dict[str, Any]:
    img = ie.normalize_upload(data, filename=name)
    rgb = np.asarray(img, dtype=np.uint8).copy()
    photo_id = new_id()
    started = time.time()
    if skip_masks:
        deriv = ie.save_derivatives(rgb, PHOTOS_DIR, photo_id)
        meta = {
            "skipped": True,
            "person": False,
            "faceCount": 0,
            "subjectLabel": "",
            "model": "",
            "fallback": False,
            "modelError": "",
            "maskWidth": 0,
            "maskHeight": 0,
            "subjectCoverage": 0.0,
            "analysisMs": 0,
        }
        record = make_record(
            photo_id=photo_id,
            name=name,
            title=title_from_name(name),
            source="import",
            mask_list=[],
            meta=meta,
            deriv=deriv,
            analyzed=False,
        )
        LIB.add(record)
        return record
    with HEAVY_LOCK:
        mask_list, meta, deriv = save_photo_files(rgb, photo_id)
    meta["analysisMs"] = int((time.time() - started) * 1000)
    record = make_record(
        photo_id=photo_id,
        name=name,
        title=title_from_name(name),
        source="import",
        mask_list=mask_list,
        meta=meta,
        deriv=deriv,
    )
    LIB.add(record)
    return record


def cleanup_photo_files(record: Dict[str, Any]) -> None:
    pid = record.get("id", "")
    for directory, suffixes in (
        (PHOTOS_DIR, ["_full.jpg", "_preview.jpg", "_thumb.jpg"]),
        (MASKS_DIR, [f"_{m.get('role')}.png" for m in record.get("masks") or []]),
    ):
        for suffix in suffixes:
            path = directory / f"{pid}{suffix}"
            try:
                if path.exists():
                    path.unlink()
            except Exception:
                pass


def run_stack(ids: List[str], mode: str, align: bool) -> Dict[str, Any]:
    if not isinstance(ids, list) or len(ids) < 2:
        raise ValueError("请至少选择两张照片进行堆栈")
    records = []
    for pid in ids:
        rec = LIB.find(str(pid))
        if not rec:
            raise ValueError("所选照片不存在，可能已被移除")
        records.append(rec)
    images = []
    for rec in records:
        path = PHOTOS_DIR / f"{rec['id']}_full.jpg"
        if not path.exists():
            raise ValueError(f"照片文件缺失: {rec.get('title')}")
        images.append(ie.load_rgb(path))
    with HEAVY_LOCK:
        result, label = ie.stack_images(images, mode=mode, align=bool(align))
        photo_id = new_id()
        mask_list, meta, deriv = save_photo_files(result, photo_id)
    record = make_record(
        photo_id=photo_id,
        name=f"stack-{mode}-{photo_id}.jpg",
        title=f"堆栈作品 · {label}",
        source="stack",
        mask_list=mask_list,
        meta=meta,
        deriv=deriv,
        stack={
            "mode": mode,
            "label": label,
            "align": bool(align),
            "count": len(records),
            "sourceIds": [r["id"] for r in records],
            "sourceTitles": [r.get("title") or r.get("name") for r in records],
        },
    )
    LIB.add(record)
    return record


def reanalyze(photo_id: str) -> Dict[str, Any]:
    rec = LIB.find(photo_id)
    if not rec:
        raise ValueError("照片不存在")
    path = PHOTOS_DIR / f"{photo_id}_full.jpg"
    if not path.exists():
        raise ValueError("照片文件缺失")
    rgb = ie.load_rgb(path)
    with HEAVY_LOCK:
        mask_list, meta = ie.analyze_masks(rgb, MASKS_DIR, photo_id)
    for m in mask_list:
        m["url"] = f"/media/masks/{m['file']}"
    with LIB.lock:
        manual_masks = [
            m for m in (rec.get("masks") or []) if m.get("role") == "manual" or m.get("manual")
        ]
        rec["masks"] = list(mask_list) + manual_masks
        rec["maskMeta"] = meta
        rec["analyzed"] = True
        LIB.save()
    return rec


def parse_long_edge(value: Any) -> Optional[int]:
    if value in (None, "", "original", "原始", "0"):
        return None
    if isinstance(value, int):
        return int(value)
    text = str(value).lower()
    if text == "4k":
        return 3840
    if text == "2k":
        return 2560
    try:
        n = int(text)
        return n if n > 0 else None
    except Exception:
        return None


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "InspiCrete/27.0101"
    sys_version = ""

    # ------------------------------------------------------------------ utils
    def log_message(self, fmt: str, *args: Any) -> None:
        if os.environ.get("INSPICRETE_VERBOSE"):
            print("[%s] %s" % (self.log_date_time_string(), fmt % args))

    def _send(
        self,
        status: int,
        body: bytes,
        content_type: str = "application/json; charset=utf-8",
        extra: Optional[Dict[str, str]] = None,
    ) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra:
            for key, value in extra.items():
                self.send_header(key, value)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _json(self, obj: Any, status: int = 200) -> None:
        self._send(
            status,
            json.dumps(obj, ensure_ascii=False).encode("utf-8"),
            "application/json; charset=utf-8",
            {"Cache-Control": "no-store"},
        )

    def _error(self, status: int, message: str) -> None:
        self._json({"ok": False, "error": message}, status=status)

    def _read_body(self) -> bytes:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except Exception:
            length = 0
        if length <= 0:
            return b""
        if length > MAX_UPLOAD:
            raise ValueError("文件超过 256MB 大小限制")
        return self.rfile.read(length)

    def _read_json(self) -> Any:
        raw = self._read_body()
        if not raw:
            return {}
        return json.loads(raw.decode("utf-8"))

    def _serve_file(self, root: Path, relative: str) -> None:
        try:
            path = (root / relative).resolve()
            root_resolved = root.resolve()
            if not path.is_relative_to(root_resolved) or not path.is_file():
                self._error(404, "文件不存在")
                return
        except Exception:
            self._error(404, "文件不存在")
            return
        data = path.read_bytes()
        ctype, _ = mimetypes.guess_type(str(path))
        if ctype is None:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript",):
            if "charset" not in ctype:
                ctype += "; charset=utf-8"
        rel = path.relative_to(root_resolved).as_posix()
        no_cache = path.suffix.lower() in (".html", ".json", ".js", ".css") or rel.startswith("masks/")
        cache = "no-cache" if no_cache else "public, max-age=3600"
        self._send(200, data, ctype, {"Cache-Control": cache})

    # ----------------------------------------------------------------- routes
    def do_HEAD(self) -> None:
        self.do_GET()

    def do_GET(self) -> None:
        try:
            parsed = urlparse(self.path)
            path = parsed.path
            if path == "/" or path == "/index.html":
                self._serve_file(STATIC_DIR, "index.html")
            elif path.startswith("/static/"):
                self._serve_file(STATIC_DIR, path[len("/static/") :])
            elif path.startswith("/media/"):
                self._serve_file(DATA_DIR, path[len("/media/") :])
            elif path == "/favicon.ico":
                self._serve_file(STATIC_DIR, "icon.ico")
            elif path == "/api/health":
                self._json(
                    {
                        "ok": True,
                        "version": VERSION,
                        "software": SOFTWARE,
                        "models": ie.model_status(),
                        "photos": len(LIB.photos),
                    }
                )
            elif path == "/api/library":
                with LIB.lock:
                    photos = list(LIB.photos)
                self._json(
                    {
                        "ok": True,
                        "version": VERSION,
                        "software": SOFTWARE,
                        "photos": photos,
                        "models": ie.model_status(),
                    }
                )
            else:
                self._error(404, "未知路径")
        except Exception as exc:
            self._fail(exc)

    def do_POST(self) -> None:
        try:
            parsed = urlparse(self.path)
            path = parsed.path
            query = parse_qs(parsed.query)
            if path == "/api/import":
                name = unquote((query.get("name") or ["photo.jpg"])[0])
                skip_masks = str((query.get("skipMasks") or ["0"])[0]).lower() in ("1", "true", "yes", "on")
                data = self._read_body()
                if not data:
                    self._error(400, "没有收到图片数据")
                    return
                if len(data) > MAX_UPLOAD:
                    self._error(413, "文件超过 256MB 大小限制")
                    return
                try:
                    record = import_photo(name, data, skip_masks=skip_masks)
                except Exception as exc:
                    self._error(400, f"无法读取这张图片：{exc}")
                    return
                self._json({"ok": True, "photo": record})
                return
            if path == "/api/manual-mask":
                photo_id = str((query.get("photoId") or [""])[0]).strip()
                rec = LIB.find(photo_id)
                if not rec:
                    self._error(404, "照片不存在")
                    return
                data = self._read_body()
                if not data:
                    self._error(400, "没有收到手动蒙版数据")
                    return
                try:
                    arr = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
                except Exception:
                    arr = None
                if arr is None or arr.size == 0:
                    self._error(400, "无法解析手动蒙版图像")
                    return
                h, w = arr.shape[:2]
                if w * h > 16_000_000:
                    self._error(413, "手动蒙版尺寸过大")
                    return
                file = f"{photo_id}_manual.png"
                saved = cv2.imwrite(
                    str(MASKS_DIR / file),
                    arr,
                    [int(cv2.IMWRITE_PNG_COMPRESSION), 5],
                )
                if not saved:
                    self._error(500, "手动蒙版写入失败")
                    return
                coverage = round(float(arr.mean()) / 255.0 * 100.0, 1)
                entry = {
                    "role": "manual",
                    "label": "手动蒙版",
                    "subtitle": "手动绘制 · 可继续编辑",
                    "icon": "brush",
                    "coverage": coverage,
                    "file": file,
                    "url": f"/media/masks/{file}",
                    "width": int(w),
                    "height": int(h),
                    "manual": True,
                }
                with LIB.lock:
                    masks = list(rec.get("masks") or [])
                    replaced = False
                    for i, m in enumerate(masks):
                        if m.get("role") == "manual" or m.get("manual"):
                            masks[i] = entry
                            replaced = True
                            break
                    if not replaced:
                        masks.append(entry)
                    rec["masks"] = masks
                    LIB.save()
                self._json({"ok": True, "mask": entry})
                return
            if path == "/api/state":
                payload = self._read_json()
                photo_id = str(payload.get("photoId") or "")
                rec = LIB.find(photo_id)
                if not rec:
                    self._error(404, "照片不存在")
                    return
                state = payload.get("state")
                if not isinstance(state, dict):
                    self._error(400, "状态格式不正确")
                    return
                with LIB.lock:
                    rec["state"] = state
                    LIB.save()
                self._json({"ok": True})
                return
            if path == "/api/analyze":
                payload = self._read_json()
                photo_id = str(payload.get("photoId") or "")
                try:
                    rec = reanalyze(photo_id)
                except Exception as exc:
                    self._error(400, str(exc))
                    return
                self._json({"ok": True, "photo": rec})
                return
            if path == "/api/stack":
                payload = self._read_json()
                mode = str(payload.get("mode") or "average")
                if mode not in ie.STACK_MODES:
                    self._error(400, "不支持的堆栈模式")
                    return
                try:
                    record = run_stack(payload.get("ids") or [], mode, bool(payload.get("align")))
                except Exception as exc:
                    self._error(400, str(exc))
                    return
                self._json({"ok": True, "photo": record})
                return
            if path == "/api/export":
                payload = self._read_json()
                photo_id = str(payload.get("photoId") or "")
                rec = LIB.find(photo_id)
                if not rec:
                    self._error(404, "照片不存在")
                    return
                state = payload.get("state") or {}
                if not isinstance(state, dict):
                    state = {}
                image_path = PHOTOS_DIR / f"{photo_id}_full.jpg"
                if not image_path.exists():
                    self._error(404, "照片原文件缺失")
                    return
                fmt = str(payload.get("format") or "jpeg")
                quality = int(payload.get("quality") or 92)
                long_edge = parse_long_edge(payload.get("longEdge"))
                started = time.time()
                try:
                    with HEAVY_LOCK:
                        data, mime, ext, out_w, out_h = ie.prepare_export(
                            image_path,
                            rec,
                            state,
                            MASKS_DIR,
                            fmt,
                            quality,
                            long_edge,
                            rec.get("title") or "InspiCrete",
                        )
                except Exception as exc:
                    self._error(500, f"导出失败：{exc}")
                    return
                safe_title = re.sub(r"[^A-Za-z0-9\u4e00-\u9fff_-]+", "_", str(rec.get("title") or "photo"))
                filename = f"{safe_title}_InspiCrete.{ext}"
                filename_ascii = f"InspiCrete_{photo_id}.{ext}"
                disposition = (
                    f'attachment; filename="{filename_ascii}"; '
                    f"filename*=UTF-8''{quote(filename)}"
                )
                self._send(
                    200,
                    data,
                    mime,
                    {
                        "Content-Disposition": disposition,
                        "Cache-Control": "no-store",
                        "X-Export-Dims": f"{out_w}x{out_h}",
                        "X-Export-Ms": str(int((time.time() - started) * 1000)),
                        "Access-Control-Expose-Headers": "X-Export-Dims, X-Export-Ms, Content-Disposition",
                    },
                )
                return
            self._error(404, "未知接口")
        except Exception as exc:
            self._fail(exc)

    def do_DELETE(self) -> None:
        try:
            parsed = urlparse(self.path)
            path = parsed.path
            if path.startswith("/api/photos/"):
                photo_id = path[len("/api/photos/") :].strip("/")
                rec = LIB.remove(photo_id)
                if not rec:
                    self._error(404, "照片不存在")
                    return
                cleanup_photo_files(rec)
                self._json({"ok": True})
                return
            self._error(404, "未知接口")
        except Exception as exc:
            self._fail(exc)

    def _fail(self, exc: Exception) -> None:
        try:
            self._error(500, f"服务器内部错误：{exc}")
        except Exception:
            pass


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main() -> None:
    parser = argparse.ArgumentParser(description=f"InspiCrete PhotoEffect {VERSION}")
    parser.add_argument("--port", type=int, default=8787)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()

    for directory in (PHOTOS_DIR, MASKS_DIR, EXPORT_DIR, STATIC_DIR):
        directory.mkdir(parents=True, exist_ok=True)
    if not LIBRARY_PATH.exists():
        LIB.save()

    server = Server((args.host, args.port), Handler)
    url = f"http://{args.host}:{args.port}"
    print("")
    print("  InspiCrete PhotoEffect " + VERSION)
    print("  Material You 3 photo studio  ·  Python + ONNX Runtime + Canvas")
    print("  " + "-" * 56)
    print(f"  本地访问: {url}")
    print(f"  图库照片: {len(LIB.photos)} 张")
    print("  Ctrl+C 停止服务")
    print("")
    if not args.no_browser:
        threading.Timer(0.9, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n再见，愿灵感常在。")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
