# 抢票助手 · 官网（Ticket Assistant Site）

> 运行在本机的大麦抢票辅助工具「抢票助手 v2.0」的产品官网。纯静态单页，零依赖、零构建，克隆即可运行。

[![License: MIT](https://img.shields.io/badge/License-MIT-ff2e55.svg)](./LICENSE)
[![Static Site](https://img.shields.io/badge/Stack-HTML%20%2B%20CSS%20%2B%20JS-35d07f.svg)](#技术栈)
[![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-ffb648.svg)](./docs/DEPLOYMENT.md)

- **GitHub Pages 预览**：<https://tianhang0331-ops.github.io/qiangpiao-assistant-site/>
- **原始站点**：<https://37o9s6bqkn7f136nxcl.traesite.cn/>
- **仓库地址**：<https://github.com/tianhang0331-ops/qiangpiao-assistant-site>

---

## 项目简介

这是「抢票助手」Windows 桌面程序的产品官网，负责三件事：

1. **讲清楚产品**：本机运行、复用真实 Chrome 登录态、NTP 毫秒校时、到点自动下单；
2. **提供程序下载**：单文件 exe，附文件大小与 SHA-256 校验值；
3. **在线生成配置文件**：可视化填写参数，实时预览并下载 `config.json`。

整站只有一个 HTML 页面，样式与脚本均不依赖任何框架、CDN 或第三方统计，可直接托管在 GitHub Pages、Vercel、Netlify、Cloudflare Pages 或任意静态服务器上。

> 说明：本仓库开源的是**站点前端源码**。Windows 程序本体（约 57.5 MB 的 exe）属于构建产物，不纳入 git 历史，托管方式见下文「程序二进制托管」。

## 功能特性

### 页面与交互

- **实时控制台演示**：本机时间毫秒级刷新，并通过当前页面的 HTTP `Date` 响应头估算站点服务器时钟偏差，模拟真实抢票控制台的「HTTP 对时」；
- **开抢倒计时**：输入 `19:59:58` 或 `12-20 19:59:58` 即可锁定目标时间，按站点服务器时钟校准，末段显示毫秒；目标时间写入 `localStorage`，刷新后保留；
- **config.json 在线生成器**：五个字段（场次链接 / 开抢时间 / 票档关键词 / 提前量 / Server酱 SendKey），带前端校验、JSON 语法高亮、一键复制与文件下载；
- **SHA-256 一键复制**：点击校验值即可复制完整哈希；
- **滚动动效**：基于 `IntersectionObserver` 的进入动画，无第三方动画库；
- **完整无障碍基础**：语义化标签、`aria-label`、键盘可操作、`prefers-reduced-motion` 下降到无动画模式。

### 工程特性

- **零依赖**：无 npm、无打包器、无外部字体与图标请求（所有图标均为内联 SVG）；
- **双断点响应式**：`1024px` 与 `680px`，覆盖桌面、平板与手机；
- **纯静态**：无需 Node 运行时即可部署，任何静态托管平台均可。

## 技术栈

| 层次 | 实现 |
| --- | --- |
| 结构 | HTML5 语义化标签 |
| 样式 | 原生 CSS：CSS 变量、Grid / Flex、渐变与毛玻璃、媒体查询 |
| 交互 | 原生 JavaScript（ES5 语法，无任何依赖） |
| 字体 | 系统字体栈（HarmonyOS Sans SC / PingFang SC / Microsoft YaHei / 等宽字体） |
| 托管 | GitHub Pages（分支部署，开箱即用） |

## 目录结构

```text
.
├── index.html              # 站点入口（单页）
├── assets/
│   ├── css/
│   │   └── style.css       # 全部样式（主题变量、布局、响应式）
│   └── js/
│       └── app.js          # 交互脚本（导航、时钟、倒计时、配置生成器、下载链接）
├── docs/
│   └── DEPLOYMENT.md       # 部署与运维细则（Pages / 自定义域名 / Releases / 排错）
├── .nojekyll               # 跳过 GitHub Pages 的 Jekyll 处理
├── .gitignore
├── LICENSE                 # MIT
└── README.md
```

## 本地运行

纯静态页面，无需安装依赖：

```bash
# 方式一：Python 自带静态服务器（推荐）
python -m http.server 8080
# 然后访问 http://localhost:8080

# 方式二：Node.js
npx serve .
```

也可以直接双击 `index.html` 用 `file://` 打开。注意：此时浏览器不允许读取响应头，页面右上角的「HTTP 对时」会退化为「本机时钟」提示，这是预期行为；通过 HTTP 服务访问即可正常显示服务器偏差。

## 部署到 GitHub Pages

当前仓库已按「分支部署」方式配置，步骤可复现如下：

1. 打开仓库 **Settings → Pages**；
2. **Build and deployment → Source** 选择 `Deploy from a branch`；
3. **Branch** 选择 `main`，目录选择 `/(root)`，点击 **Save**；
4. 等待约 1 分钟，访问 `https://<用户名>.github.io/<仓库名>/`。

更完整的部署说明（自定义域名、缓存刷新、Releases 托管二进制、常见故障排查）见 [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)。

### 部署到其它静态平台

Vercel / Netlify / Cloudflare Pages 均可直接导入本仓库：构建命令留空，输出目录填 `.`（仓库根目录），无需环境变量。

## 程序二进制（exe）托管

程序本体托管在本仓库的 **Releases**（`v2.0`），不提交进 git 历史：二进制体积大、每次发版都会变化，放进 Releases 才能保持仓库轻量，并获得带版本号的固定下载链接。

- 当前发布：<https://github.com/tianhang0331-ops/qiangpiao-assistant-site/releases/tag/v2.0>

| 项目 | 值 |
| --- | --- |
| 文件名 | `qiangpiao-assistant.exe` |
| 大小 | 57,583,293 字节（约 57.5 MB） |
| SHA-256 | `36575FFE0F54C0A79BAD2467230C952EC4FFECA32C1AD2D44220C14455EC8BB5` |

下载按钮的地址集中在一个常量里：

```js
// assets/js/app.js 末尾
var DOWNLOAD_URL = "https://github.com/tianhang0331-ops/qiangpiao-assistant-site/releases/latest/download/qiangpiao-assistant.exe";
document.querySelectorAll("[data-download]").forEach(function (a) {
  a.setAttribute("href", DOWNLOAD_URL);
});
```

`releases/latest/download/<文件名>` 是 GitHub 提供的固定入口，以后发布新版本无需改代码。

> 如果暂时不想用 Releases，也可以把常量改回官方站点地址：`https://37o9s6bqkn7f136nxcl.traesite.cn/qiangpiao-assistant.exe`。

## config.json 生成器

页面 `#config` 区块生成的结构与客户端读取的配置文件一致，核心字段如下：

| 字段 | 含义 | 校验规则 |
| --- | --- | --- |
| `user.event_url` | 大麦场次页面链接 | 必填，需以 `http://` 或 `https://` 开头 |
| `user.fire_at` | 开抢时间（本机时区） | 必填，`HH:mm:ss` 或 `MM-DD HH:mm:ss` |
| `user.tier` | 票档关键词，如 `680元`、`内场`、`VIP` | 可选，留空表示不指定 |
| `user.lead_ms` | 提前量（毫秒） | `0 – 5000` 的整数，默认 `300` |
| `user.serverchan` | Server酱 SendKey（微信提醒） | 可选，留空仅响铃提醒 |

生成后把 `config.json` 放到 `%LOCALAPPDATA%\抢票助手\config.json`，程序启动时会自动读取并预填。

## 安全与隐私

- 站点为**纯静态页面**：无后端、无数据库、无埋点、无第三方统计脚本；
- **不收集、不上传**任何用户输入：`config.json` 完全在你的浏览器本地生成；
- 「HTTP 对时」只对**当前页面自身**发起一个 `HEAD` 请求并读取 `Date` 响应头，不向第三方发送数据；
- Server酱 SendKey 仅写进你本地下载的配置文件，页面不会保存或转发它。

## 使用边界与免责声明

- 本项目仅供**个人学习与研究**使用，请遵守大麦网用户协议及相关法律法规；
- 禁止用于商业代抢、批量囤票或倒卖门票；
- 抢票结果受网络环境、票务库存与平台策略影响，工具**不保证**一定成功；
- 本站与阿里文娱 / 大麦网无任何关联；
- 程序未做商业代码签名，Windows SmartScreen 可能提示「未知发布者」，请自行核对 SHA-256 后决定是否运行。

## 参与贡献

1. Fork 本仓库并创建特性分支：`git checkout -b feat/your-idea`；
2. 提交改动：`git commit -m "feat: 描述你的改动"`；
3. 推送并发起 Pull Request。

样式改动请保持：不引入第三方 UI 库、不增加外部静态资源请求、保持 1024 / 680 双断点与 `prefers-reduced-motion` 适配。

## 许可证

本项目基于 [MIT License](./LICENSE) 开源，Copyright © 2026 tianhang0331-ops。
