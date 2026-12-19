# 星际幸存者 · Stellar Survivors

> 在坍缩星域的潮汐之间，驾驭你的星舰，守住最后一束光。

一个以 **Liquid Glass（液态玻璃）** 为核心视觉语言的科幻幸存者游戏。界面参考 Apple 官网与 Apple 系统观感，使用 Liquid Glass Lab 提供的官方液态玻璃组件构建，黑白主题可即时切换。

当前仓库处于 **外观框架 v0.1** 阶段：先确定界面外观与交互，再逐步接入玩法。

## 直接打开 / 下载

- **在线游玩（GitHub Pages）**：[https://skyhonghong1.github.io/stellar-survivors/](https://skyhonghong1.github.io/stellar-survivors/)
- **Windows 便携版（GitHub Releases）**：[下载最新版](https://github.com/skyhonghong1/stellar-survivors/releases/latest)

Windows 便携版完整解压后双击 `Start-Game.bat` 即可，无需 Node.js、npm 或联网，与在线版使用同一份构建。

## 当前已完成

- **主菜单**：游戏名、英文名、简介，以及「开始游戏 / 操作说明 / 设置」三个液态玻璃按钮；黑白主题切换保留在「设置」内。
- **液态玻璃 Popover**：点击三个主按钮后，按钮玻璃在原位形变为对应面板，面板在屏幕正中展开；面板本体与底部「知道了 / 完成 / 导入存档 / 开始新的游戏」按钮均使用官方液态玻璃组件，关闭时折回按钮；底部按钮按内容适当收窄并居中。主按钮和「完成」等返回路径都会触发更明显的液态玻璃 Q 弹回弹。
- **弹层布局**：三个弹层在电脑端与手机横屏端统一为屏幕宽度的 68.25%（不超过 `100vw - 1rem`），上下左右居中，禁止左右滑动；内容超出窗口高度时自动出现上下滚动。
- **存档弹窗**：初始 6 个槽位，空槽可新建，满 6 个后自动追加；支持继续游戏、重命名、分享、导入、开始新的游戏。
- **长按排序**：每行只有最右侧的拖动手柄支持长按拖动排序（380ms 长按激活），长按行内其他区域不会触发；列表边缘支持自动滚动。
- **分享与导入**：已存档可生成 `#import=` 分享链接并一键复制；导入时可粘贴链接或 `SVS1.` 存档码、修改存档名称后保存。
- **设置**：黑 / 白主题只能通过右侧液态玻璃开关点击或按住拖动切换（轨道在保留原滑块尺寸的前提下加长 1/2，文字本身不可点击）；全局字体大小 12–24px，通过更紧凑的官方 `RangeSlider` 液态玻璃滑块点击或拖动调节，滑块轨道与下方字号预览接近等宽，白色滑块略微加大、按住后放大约 1.55 倍并带有回弹，右侧数值加粗放大并实时显示预览。设置面板已移除多余说明行与小标题，并压缩上下间距。
- **操作说明**：说明当前已开放的操作与后续计划。
- **战斗占位页**：创建或继续存档后进入，下一批再接入血量、经验、倒计时、战斗地图、两侧图标等。
- **部署与桌面版**：GitHub Pages 自动部署；GitHub Actions 自动构建 Windows 便携版并发布到 Releases。
- **运行流畅度**：弹层打开时不再以 120ms 定时器轮询锁定横向滚动，改为滚动事件驱动；主题切换的玻璃重绘改为少量定时 + 过渡结束后再测量；静态星域背景做了渲染隔离与组件记忆化。

## 尚未接入

- 战斗 HUD（血量、经验、倒计时、战斗地图、两侧图标）
- 升级选择界面与属性面板
- 波次结束后的商店、商品卡、武器栏
- Android 横屏 APK（Capacitor 打包需要 JDK / Android SDK 环境）

## 技术栈

- React 19 + TypeScript
- Vite 6
- Tailwind CSS v4
- Liquid Glass Lab 官方组件（`src/components/liquid-glass`，保持只读，不改动其源码）
- `@ui-sdk/core` / `@ui-sdk/react`
- Go（仅用于 Windows 便携版本地静态服务启动器）

## 开发运行（npm）

```bash
npm install
npm run dev
```

浏览器打开终端里显示的地址即可。生产构建：

```bash
npm run build
npm run preview
```

构建产物在 `dist/`，使用相对资源路径，可放到任意静态托管的子目录下。

## 数据与存储

所有数据保存在浏览器 `localStorage`，不依赖服务端：

| 键 | 用途 |
| --- | --- |
| `stellar-theme` | 主题（`dark` / `light`） |
| `stellar-font-size` | 全局字号（12–24，默认 16） |
| `stellar-saves-v1` | 存档条目（槽位顺序以及每份存档的名称、种子、波次、时间） |

分享链接格式：`<当前页面地址>#import=<SVS1 存档码>`。在线版部署到 GitHub Pages 后，对方打开同一条在线链接即可直接进入导入弹窗，并可修改存档名称后保存。Windows 便携版运行在 `127.0.0.1` 本地服务上，分享链接只在本机有效。

## 目录结构

```text
.github/workflows/deploy.yml  GitHub Pages 部署 + Windows 便携版 Release 构建
desktop/                      Windows 便携版启动器（Go，内嵌 web/ 中的构建产物）
src/
  App.tsx                     页面与弹窗状态机
  components/liquid-glass     官方液态玻璃组件（只读）
  game/
    Backdrop.tsx              背景星域、光场、轨道与星点
    glassTuning.ts            应用层液态玻璃弹簧 / 形变回弹调参（不改官方组件）
    clipboard.ts              剪贴板复制与回退
    storage.ts                存档模型、导入导出与本地持久化
    theme.ts                  主题 / 字号 store
    pages/                    主菜单、战斗占位页
    dialogs/                  存档、重命名、分享、导入、设置、操作说明
  index.css                   主题变量、液态玻璃舞台与字号系统
public/
  icon.svg                    应用图标
  manifest.webmanifest        横屏 PWA 清单
```

## 后续计划

1. 战斗界面：顶部血量条、底部经验条与倒计时、左侧技能 / 属性图标、右侧状态图标、中央战斗地图。
2. 升级与属性面板：经验满时弹出升级选择，设置内可查看属性。
3. 商店与武器：倒计时结束进入商店，左侧属性、右侧商品行（名称、图标、属性、购买、锁定），下方最多 6 个武器（每行 3 个 × 2 行），左下刷新、右下「开始第 N 波」。
4. Android 横屏 APK 打包与真机验证。