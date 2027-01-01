# InspiCrete-PhotoEffect

本地优先的浏览器 AI 照片编辑工具：支持 RAW、AI 蒙版、专业调色、创意效果与多图堆栈。

[English](README.md) | [简体中文](README.zh-CN.md) | [日本語](README.jp.md)

<div align="center">
  <img src="static/icon.png" width="112" alt="InspiCrete PhotoEffect 应用图标">
  <h1>InspiCrete PhotoEffect</h1>
  <p><strong>浏览器里的本地 AI 影像工作室</strong></p>
  <p>AI 蒙版 · 专业调色 · 创意光效 · 多图堆栈</p>
  <p>
    <img alt="版本" src="https://img.shields.io/badge/version-v27.0101-8b5cf6?style=flat-square">
    <img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&amp;logo=python&amp;logoColor=white">
    <img alt="前端" src="https://img.shields.io/badge/Frontend-Vanilla%20JS-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black">
    <a href="LICENSE"><img alt="许可证" src="https://img.shields.io/badge/License-MIT-green?style=flat-square"></a>
  </p>
</div>

InspiCrete PhotoEffect 是一款**本地优先、非破坏性**的照片编辑工作台，完全在你的电脑上运行。Python 后端负责 RAW 解码、AI 蒙版、全分辨率导出与多图堆栈；原生 JavaScript 和 Canvas 2D 前端则在 Material You 3 风格界面中提供实时预览。启动本地服务并在浏览器中打开应用，无需安装桌面客户端，即可完成从导入到成片导出的完整流程。

> **本地优先**：服务默认只监听 `127.0.0.1`。没有账号、遥测或云端上传。照片、蒙版与编辑状态都保存在本机，导入的原始文件不会被覆盖。

## 功能特性

### 导入与 RAW 支持

- 支持 **JPEG、PNG、WebP、TIFF、BMP**，以及常见相机 RAW 格式，包括 **DNG、CR2、CR3、CRW、NEF、NRW、ARW、RAF、ORF、RW2、PEF、SRW、3FR、ERF、KDC、DCR、X3F、IIQ、RWL**。
- RAW 文件由 **rawpy / LibRaw** 解码：使用相机白平衡与 HDR 高光混合恢复，转换为 8-bit sRGB 后进入标准编辑流程。
- 可通过按钮、多选或拖拽导入。每个文件上传上限为 **256 MB**。图片会按 EXIF 方向自动旋转，并保存为最长边不超过 **6000 px** 的标准化工作副本。
- 导入时可选择 **“暂时跳过 AI 蒙版”**，立即开始调色、套用预设和使用效果。稍后可在 **蒙版** 面板中补做 AI 分析，且不会删除已有的手动蒙版。
- 不支持 HEIC。RAW 内嵌的 XMP 调整与相机配置文件不会被应用。

### AI 蒙版与手动抠取

- **自动主体分割**：通过 OpenCV Haar 人脸检测判断场景类型。检测到人脸时优先使用 `U2Net Human Seg`；其余场景由轻量的 `U2Netp` 处理。首选模型缺失或推理失败时，应用会自动降级。
- **按内容生成的局部蒙版**：始终生成主体和背景蒙版；仅当画面内容适合时，才添加皮肤、天空、高光与阴影蒙版。
- **边缘精修**：AI 输出会经过引导滤波（Guided Filter），柔化边缘、清理孤立噪点并填补内部孔洞。肤色检测结合 YCrCb / HSV / RGB 判定，并通过脸部 ROI 保护周边区域。
- **AI 一键优化**：应用会分析画面，自动选择人像、风光或主体策略，同时调整主体、背景、皮肤、天空与色彩参数。
- **手动绘制**：支持画笔、橡皮擦、线性渐变、径向渐变、反选与清除。画笔大小为 8–240 px，边缘硬度为 0–100%。绘制结果会自动保存。
- **独立局部调整**：每个蒙版都可单独启用或停用，并拥有独立的强度、曝光、对比度、高光、阴影、饱和度、色温、色调、清晰度与虚化控制，以及对应区域的快捷滤镜。
- 每张照片保留一个可编辑的手动蒙版，以最长边不超过 1400 px 的灰度 PNG 保存。切回 AI 自动模式或重新生成 AI 蒙版，都不会将其清除。

### Lightroom 风格编辑

- **基础调整**：光线、色彩、质感与氛围三组共 17 项控制，包括曝光、对比度、高光、阴影、白色色阶、黑色色阶、暗部压缩、高光压缩、色温、色调、自然饱和度、饱和度、清晰度、锐化、褪色、颗粒与暗角。
- **交互式 RGB 直方图**：显示红、绿、蓝通道与亮度曲线。左右拖动可调整曝光，上下拖动可调整对比度；也可以使用两侧的手柄压缩暗部或高光。
- **色调曲线（Tone Curve）**：包含 RGB 总曲线与独立的红、绿、蓝分通道曲线，使用平滑的单调三次插值。可添加并拖动控制点、双击删除控制点，或单独重置某个通道。
- **混色器（Color Mixer）**：8 个色相范围——红、橙、黄、绿、青、蓝、紫、洋红——各带色相、饱和度、明亮度控制，共 24 个滑块。相邻色域之间平滑插值，中性灰保持中性。
- **色彩分级（Color Grading）**：分别为阴影、中间调与高光提供独立的色相、饱和度、明亮度控制，并支持可拖动的色轮、混合（Blending）与平衡（Balance）。
- **非破坏性编辑**：所有参数都保存在每张照片的编辑状态中，最多保留 **70 步**撤销历史。按 `Ctrl+Z` 撤销，按 `Ctrl+Shift+Z` 或 `Ctrl+Y` 重做。
- **对比与查看**：按 `B` 切换原图，按 `C` 开启可拖动的分屏对比。支持缩放、平移、适应窗口，双击预览可重置视图。
- **复制与粘贴设置**：可将全局调整、曲线、混色器、色彩分级、蒙版图层参数、HDR、光源与像素效果复制到另一张照片。只复制可编辑参数，蒙版位图仍保留在目标照片中。

### 预设与智能风格

- 内置 **12 种风格预设**及「原片」：**清透人像、奶油柔光、暖调胶片、青橙电影、复古褪色、午后金调、森系冷绿、天空之境、质感静物、极简黑白、硬调黑白、赛博霓虹**。
- 部分预设同时包含智能蒙版调整、混色器、色调曲线、色彩分级与 HDR 参数，因此可以分别美化主体、背景、皮肤、天空、高光和阴影。
- **自定义预设**可将当前调色、曲线、分级、混色器、蒙版图层与效果保存到浏览器 `localStorage`，随时复用或删除。
- 为主体、背景、皮肤、天空、高光与阴影提供**快捷蒙版滤镜**，涵盖提亮、压暗、柔肤、天空增强与高光恢复等操作。

### 创意效果

- **HDR 效果**：在全局调色之后应用，通过大范围局部对比、暗部提亮、柔和的高光滚降与色彩增强来强化层次。可调整 HDR 强度、局部范围与色彩强度。
- **添加光源**：每张照片最多可添加 **4 个可拖动光源**。每个光源都有独立的开关、位置、范围、强度、色温与柔化参数，并以滤色（Screen）方式叠加，最终包含在导出成片中。
- **镜头虚化**：选择由主体蒙版驱动的 **背景虚化**，或覆盖整张图片的 **全图柔焦**。
- **像素拉伸**：支持 **单向拖影** 与 **双向拉伸**，可调整强度、拉伸长度、角度与锚点位置。
- **像素排序**：按亮度阈值将较亮的像素分段排序。可调整强度、排序长度、水平或垂直方向与亮度阈值，营造 Glitch、像素溶解的视觉效果。
- 所有效果都会在 Canvas 预览与 Python 全分辨率导出中渲染。

### 多图堆栈

从图库中选择 **2–12 张照片**，合成一张新的堆栈作品：

| 模式 | 方法 | 典型用途 |
| --- | --- | --- |
| 平均值 | 逐像素取均值 | 降噪、模拟长曝光 |
| 光轨叠加 | 逐像素取最大值 | 星轨、光绘、车流轨迹 |
| 中间值 | 逐像素取中位数 | 移除移动物体或路人 |
| 曝光融合 | Mertens 多曝光融合，失败时回退到加权融合 | 融合不同曝光下的高光与阴影细节 |
| 焦点堆栈 | 按局部清晰度逐像素选择 | 扩展景深 |

- **自动对齐**使用 ECC 平移配准；必要时回退到相位相关。
- 堆栈读取标准化工作副本的原始像素，不会套用源照片当前的编辑。各图会以居中裁切的方式适配最小画幅，最长边限制为 **3200 px**。
- 合成结果会作为新照片加入图库，并自动进行 AI 蒙版分析。源照片不会被修改或删除。

### 导出与界面

- 可导出为 **JPEG（画质 60–100）** 或 **PNG**。输出最长边选项包括 **原始（不超过 6000 px）、4K（3840 px）、2K（2560 px）与 1600 px**。
- 服务端会按目标尺寸从工作副本重新渲染，而不是直接放大预览图。调整、曲线、混色器、色彩分级、HDR、局部与手动蒙版、虚化、像素效果、光源、暗角与颗粒都会保留。导出文件会写入 `Software` 元数据。
- **Material You 3 风格界面**提供六组主题色——紫罗兰、靛蓝、青碧、琥珀、蔷薇、松绿——均适配浅色与深色模式，也可跟随系统外观。
- **Roboto** 与 **Material Symbols** 已在本地打包，无需访问外部 CDN。
- 支持 **7 种界面语言**：简体中文、繁體中文、English、日本語、한국어、Français、Русский。语言与主题偏好保存在浏览器中。
- 包含响应式布局、键盘导航、无障碍标签、Snackbar 提示与模态对话框。

## 快速开始

### 环境要求

| 项目 | 要求 |
| --- | --- |
| 操作系统 | Windows 10/11 是启动脚本的主要适配平台；其他系统可手动运行服务 |
| Python | 3.10 或更高版本；已在 Python 3.13 上测试 |
| 浏览器 | 支持 ES Modules、Canvas 2D 与 `<dialog>` 的现代浏览器，推荐新版 Chrome 或 Edge |
| Node.js | 仅运行测试时需要，建议使用 Node.js 20+ |
| 网络 | 首次安装依赖与模型时需要网络；之后可离线运行 |

### Windows 一键启动

双击项目根目录中的 `start.bat`，或执行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```

启动器会自动完成以下工作：

1. 依次复用 `INSPICRETE_PYTHON`、项目内的 `.venv`、上级工作区的 `.venv`。若均不可用，则创建 `.venv` 并安装 `requirements.txt` 中固定版本的依赖。
2. 当任一 ONNX 模型缺失时，调用 `download_models.py` 下载。模型总体积约 172 MB，另含少量 Haar 级联文件。
3. 启动本地服务并打开 **http://127.0.0.1:8787**。若服务已在运行，只会打开页面，不会重复启动进程。

指定其他端口或禁止自动打开浏览器：

```powershell
.\start.ps1 -Port 8777 -NoBrowser
```

> 若模型下载失败，应用仍可启动，但 AI 主体蒙版会降级为本地视觉显著性算法，效果会明显下降。稍后可重新运行 `python download_models.py`。

### 手动启动

```bash
python -m venv .venv

# 激活虚拟环境：
# Windows PowerShell   .venv\Scripts\Activate.ps1
# macOS / Linux        source .venv/bin/activate

python -m pip install -r requirements.txt
python download_models.py
python server.py --port 8787
```

启动后打开 **http://127.0.0.1:8787**。在终端按 `Ctrl+C` 停止服务。

### 配置项

| 变量或参数 | 说明 |
| --- | --- |
| `INSPICRETE_DATA_DIR` | 覆盖图库、照片、蒙版与导出的存放目录，适合测试或维护多套图库 |
| `INSPICRETE_PYTHON` | 让 `start.ps1` 使用指定的 Python 解释器，适合离线或受管环境 |
| `--port <端口>` / `start.ps1 -Port` | 服务端口，默认 `8787` |
| `--host <地址>` | 监听地址，默认 `127.0.0.1` |
| `--no-browser` / `start.ps1 -NoBrowser` | 启动时不自动打开浏览器窗口 |

示例：

```powershell
$env:INSPICRETE_DATA_DIR = "D:\photo-effect-data"
.\start.ps1 -Port 8787
```

### 桌面快捷方式

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\create_desktop_shortcut.ps1
```

该脚本会在当前用户的桌面创建 **InspiCrete PhotoEffect** 快捷方式。它指向 `start.bat`，并使用 `static\icon.ico` 作为图标。移动项目目录后，重新运行脚本即可刷新快捷方式目标。

## 使用流程

1. **导入**：点击 **导入照片**，或将图片拖入窗口。需要更快开始时，可启用 **暂时跳过 AI 蒙版**。
2. **调色**：调整曝光、色温与明暗，然后探索色调曲线、混色器与色彩分级。拖动直方图可快速调整曝光与对比度，按 `B` / `C` 可与原图对比。
3. **蒙版**：在 **AI 自动** 中查看自动蒙版、应用局部调整或尝试一键 AI 优化。切换到 **手动扣取**，用画笔和渐变精修区域。
4. **预设与效果**：尝试内置风格，或在 **效果** 中添加 HDR、可拖动光源、镜头虚化与像素效果。
5. **堆栈与同步**：在 **堆栈** 中合成多张照片，或使用工具栏的复制 / 粘贴按钮将调色设置复用到另一张照片。
6. **导出**：选择格式、画质与输出尺寸，由服务端渲染最终的全分辨率成片。

### 键盘快捷键

| 操作 | 快捷键 |
| --- | --- |
| 导入照片 | `Ctrl + O` |
| 打开导出对话框 | `Ctrl + E` |
| 撤销 | `Ctrl + Z` |
| 重做 | `Ctrl + Shift + Z` 或 `Ctrl + Y` |
| 复制当前调色设置 | `Ctrl + Shift + C` |
| 粘贴调色设置 | `Ctrl + Shift + V` |
| 切换原图 | `B` |
| 开启 / 关闭分屏对比 | `C` |
| 显示 / 隐藏蒙版叠加 | `M` |
| 适应窗口 / 放大 / 缩小 | `0` / `+` / `-` |
| 打开快捷键面板 | `?` |

## 技术架构

```text
浏览器（Vanilla JS · Canvas 2D · ES Modules）
  ├─ 图库、导入、缩放、分屏、直方图与键盘交互
  ├─ 手动蒙版绘制：画笔 / 橡皮擦 / 线性渐变与径向渐变
  └─ 实时预览引擎 static/js/engine.js（最长边 1400 px）
          │  HTTP：JSON / 图片字节 / PNG 蒙版
          ▼
Python 本地服务（http.server.ThreadingHTTPServer）
  ├─ server.py：静态资源、JSON API、图库记录、文件持久化
  └─ image_engine.py
       ├─ rawpy / LibRaw → Pillow，标准化为 8-bit sRGB JPEG 工作副本
       ├─ OpenCV Haar 人脸检测 → ONNX Runtime（CPU）
       │    └─ U2Net Human Seg / U2Netp → 引导滤波精修
       ├─ 皮肤、天空、高光与阴影区域蒙版
       ├─ NumPy + OpenCV：与前端一致的调色与效果处理阶段
       └─ 多图堆栈、ECC / 相位相关对齐、曝光融合
```

预览与导出共享同一套参数模型，渲染依次经过以下阶段：

```text
全局基础调色 → 清晰度 / 锐化 → 色调曲线 → 混色器 → 色彩分级 → HDR
→ 蒙版局部调色与虚化 → 镜头虚化 → 像素拉伸 / 排序 → 光源 → 暗角 / 颗粒
```

- **实时预览**在最长边不超过 1400 px 的派生预览图上运行。手动蒙版同样保存为最长边不超过 1400 px 的灰度 PNG。
- **最终导出**由 `image_engine.py` 从标准化工作副本出发，按请求的输出尺寸重新计算。手动蒙版会缩放到目标尺寸，并在导出时参与合成。
- 前端 `engine.js` 与后端 `image_engine.py` 是**两套独立实现**。修改公式、系数或参数时，请同步更新两者，并运行冒烟测试。

## 项目结构

```text
inspicrete-photoeffect/
├── server.py                      # HTTP 服务、REST API、图库持久化
├── image_engine.py                # RAW、AI 蒙版、调色、导出与多图堆栈
├── download_models.py             # 下载 ONNX 模型与 Haar 级联
├── requirements.txt               # 固定版本的 Python 依赖
├── start.bat / start.ps1          # Windows 一键启动脚本
├── tools/
│   └── create_desktop_shortcut.ps1
├── models/                        # 模型权重与 haarcascades（大体积文件）
├── data/                          # 本地运行数据：library.json、photos/、masks/
├── static/
│   ├── index.html
│   ├── icon.ico / icon.png
│   ├── css/styles.css
│   ├── fonts/                     # Roboto 与 Material Symbols
│   └── js/
│       ├── app.js                 # 应用状态、UI、交互与手动蒙版
│       ├── engine.js              # Canvas 预览渲染引擎
│       ├── presets.js             # 风格预设、蒙版滤镜、AI 方案与堆栈模式
│       ├── i18n.js                # 界面本地化
│       └── i18n-data.js           # 6 种目标语言的翻译词典
├── tests/
│   └── engine_smoke.mjs           # 前端渲染引擎冒烟测试
├── LICENSE
└── README.md
```

## 本地 API

服务提供以下接口，便于脚本集成与二次开发。请求和响应主要使用 UTF-8 JSON；上传、蒙版与导出使用二进制数据。

| 方法与路径 | 说明 |
| --- | --- |
| `GET /api/health` | 返回版本、模型加载状态与图库照片数量 |
| `GET /api/library` | 返回全部图库记录，包括蒙版元数据与每张照片的编辑状态 |
| `POST /api/import?name=...` | 请求体为图片原始字节；附加 `&skipMasks=1` 可跳过 AI 蒙版 |
| `POST /api/analyze` | JSON：`{"photoId":"..."}`。生成或重新生成 AI 蒙版，同时保留手动蒙版 |
| `POST /api/manual-mask?photoId=...` | 请求体为灰度 PNG 蒙版字节；保存或替换该照片的手动蒙版 |
| `POST /api/state` | JSON：`{"photoId":"...","state":{...}}`。保存非破坏性编辑状态 |
| `POST /api/stack` | JSON：`{"ids":[...],"mode":"average","align":true}`。返回新的照片记录 |
| `POST /api/export` | JSON：`{"photoId":"...","state":{...},"format":"jpeg","quality":92,"longEdge":"original"}`。返回渲染后的图片二进制数据 |
| `DELETE /api/photos/{id}` | 从图库中移除照片及其派生文件 |

`/api/stack` 的 `mode` 支持 `average`、`max`、`median`、`fusion`、`focus`。`/api/export` 的 `format` 支持 `jpeg` 或 `png`，`longEdge` 支持 `original`、`4k`、`2k`、`1600` 或具体像素值。

## 数据、隐私与限制

- **数据位置**：图库记录、照片工作副本与蒙版保存在 `data/`；可用 `INSPICRETE_DATA_DIR` 更改位置。主题、语言、自定义预设及部分界面偏好保存在浏览器 `localStorage`。应用没有账号系统、遥测或云同步。
- **原始素材**：导入和导出不会覆盖你的原始文件。但应用内部保存的是最长边不超过 6000 px 的标准化 JPEG 工作副本，不会保留原始 RAW 容器数据、完整 EXIF 元数据或相机色彩配置；导出也只会添加应用相关的 EXIF / PNG 元数据。如需保留这些信息，请自行备份原始素材。
- **模型下载**：首次安装依赖与模型需要联网；安装完成后，图像处理不依赖外部服务。
- **发布前检查**：发布仓库或打包分享时，请排除 `.venv/`、`__pycache__/`、`data/library.json`、`data/photos/`、`data/masks/`、`data/exports/` 以及大体积的 `models/*.onnx` 文件。这些内容可能包含个人照片、缩略图、蒙版与编辑记录，且模型权重超过 GitHub 的普通文件大小限制。模型可通过 `download_models.py` 重新下载。
- **不要直接暴露服务**：应用没有登录、权限控制或 TLS，默认只监听 `127.0.0.1`。不要在不可信网络上使用 `--host` 对外监听，也不要将其直接部署到公网。
- **格式限制**：不支持 HEIC。相机 RAW 的兼容性取决于 rawpy / LibRaw 是否支持具体相机型号。
- **AI 限制**：主体、皮肤与天空识别会随图像复杂度而变化；低对比度、严重遮挡或高度风格化的照片可能需要手动修整。ONNX Runtime 默认使用 CPU，处理耗时取决于图片尺寸和硬件。

## 测试

```bash
node tests/engine_smoke.mjs
```

预期输出：

```text
engine smoke test: OK
```

该冒烟测试不需要浏览器或 Python。它使用程序生成的像素图案，覆盖基础调整、暗部与高光压缩、虚化、蒙版叠加、混色器、手动蒙版图层、色调曲线、色彩分级、HDR、光源，以及像素拉伸与排序等功能。

## 贡献

欢迎提交 Issue 和 Pull Request。如果修改了渲染逻辑，请：

1. 同时检查 `static/js/engine.js` 与 `image_engine.py`，确保预览与导出行为一致。
2. 运行 `node tests/engine_smoke.mjs`，并为新功能补充测试。
3. 修改界面文案时，同步更新 `static/js/i18n-data.js` 中的所有语言词典。
4. 不要在提交中包含个人图库数据、原始照片或大体积模型权重。

## 许可证与致谢

项目代码采用 [MIT License](LICENSE) 授权，Copyright © 2026 Alvin / InspiCrete。

第三方组件遵循各自的许可：

- **U2Net / U2Netp** — Xuebin Qin 等，*U²-Net: Going Deeper with Nested U-Structure for Salient Object Detection*；模型通过 [rembg](https://github.com/danielgatis/rembg) 发布，采用 Apache License 2.0。
- **ONNX Runtime**（MIT）、**OpenCV**（Apache License 2.0）、**NumPy**（BSD-3-Clause）、**Pillow**（HPND）、**rawpy**（MIT）与 **LibRaw**（LGPL 2.1 / CDDL 双许可）。
- **Roboto** 与 **Material Symbols** — Google，Apache License 2.0；字体文件已随项目打包。

模型、字体及其他第三方组件的权利归各自作者所有。使用或再分发时，请遵守对应许可。

---

<div align="center">
  <sub>InspiCrete PhotoEffect · v27.0101 -Alvin · Crafted with care by Alvin</sub>
  <br>
  <sub>让每一张照片，都成为灵感。</sub>
</div>
