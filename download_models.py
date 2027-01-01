"""Download the AI matting models used by InspiCrete PhotoEffect.

Run once before the first launch when models/ is empty:
    python download_models.py

Models are distributed by the rembg project (U2Net / U2Netp, Apache-2.0 —
see the upstream repositories for details).
"""

from __future__ import annotations

import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODELS_DIR = ROOT / "models"
CASCADE_DIR = MODELS_DIR / "haarcascades"

RELEASE = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/"
MIRRORS = [
    "",
    "https://ghproxy.net/",
    "https://gh-proxy.com/",
]

FILES = [
    ("u2net_human_seg.onnx", RELEASE + "u2net_human_seg.onnx", 175997641),
    ("u2netp.onnx", RELEASE + "u2netp.onnx", 4574861),
]

CASCADE_BASE = "https://raw.githubusercontent.com/opencv/opencv/4.x/data/haarcascades/"
CASCADES = [
    "haarcascade_frontalface_default.xml",
    "haarcascade_frontalface_alt2.xml",
    "haarcascade_profileface.xml",
]


def fetch(url: str, dest: Path, expected: int | None = None) -> bool:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and expected and dest.stat().st_size == expected:
        print(f"  [skip] {dest.name} 已存在")
        return True
    part = dest.with_suffix(dest.suffix + ".part")
    for prefix in MIRRORS:
        full = prefix + url
        try:
            print(f"  下载 {dest.name} ...")
            request = urllib.request.Request(full, headers={"User-Agent": "InspiCrete-PhotoEffect/27.0101"})
            with urllib.request.urlopen(request, timeout=90) as response, open(part, "wb") as out:
                total = int(response.headers.get("Content-Length") or 0)
                done = 0
                last_print = time.time()
                while True:
                    chunk = response.read(1024 * 256)
                    if not chunk:
                        break
                    out.write(chunk)
                    done += len(chunk)
                    if time.time() - last_print > 1.2:
                        last_print = time.time()
                        if total:
                            print(f"    {done / 1048576:.1f} / {total / 1048576:.1f} MB", end="\r")
            size = part.stat().st_size
            if expected and size != expected:
                print(f"\n  [warn] 大小不符（{size} != {expected}），尝试下一个镜像")
                part.unlink(missing_ok=True)
                continue
            part.replace(dest)
            print(f"\n  [ok] {dest.name} ({size} bytes)")
            return True
        except Exception as exc:
            print(f"\n  [retry] {full}\n         {exc}")
            try:
                part.unlink(missing_ok=True)
            except Exception:
                pass
    return False


def main() -> int:
    print("InspiCrete PhotoEffect · AI 模型下载")
    print("-" * 48)
    ok = True
    for name, url, size in FILES:
        if not fetch(url, MODELS_DIR / name, size):
            ok = False
    cascade_prefixes = [""] + [m for m in MIRRORS if m]
    for name in CASCADES:
        dest = CASCADE_DIR / name
        if dest.exists() and dest.stat().st_size > 100000:
            print(f"  [skip] {name} 已存在")
            continue
        url = CASCADE_BASE + name
        success = False
        for prefix in cascade_prefixes:
            try:
                urllib.request.urlretrieve(prefix + url, dest)
                if dest.stat().st_size > 100000:
                    success = True
                    print(f"  [ok] {name}")
                    break
            except Exception:
                continue
        if not success:
            print(f"  [warn] 无法下载 {name}，将尝试使用 OpenCV 自带的人脸级联")
    print("-" * 48)
    if ok:
        print("模型已就绪。启动服务：python server.py --port 8787")
    else:
        print("部分模型未能下载；应用仍可启动，未下载的模型会退化为本地蒙版算法。")
        print("可稍后重新运行 python download_models.py。")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
