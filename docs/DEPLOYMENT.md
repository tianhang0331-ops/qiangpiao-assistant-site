# 部署与运维指南

本文档描述「抢票助手官网」从零部署到 GitHub Pages 的完整流程、二进制文件托管策略、缓存机制与常见故障排查。所有操作均可复现，无需后端服务。

---

## 1. 部署架构

| 项目 | 说明 |
| --- | --- |
| 站点类型 | 纯静态单页（HTML + CSS + JS） |
| 构建步骤 | 无（仓库即产物） |
| 托管方式 | GitHub Pages，`main` 分支 `/(root)` 目录 |
| 访问地址 | `https://tianhang0331-ops.github.io/qiangpiao-assistant-site/` |
| 程序二进制 | 通过 GitHub Releases 分发（当前 `v2.0`），不提交进 git 历史 |
| 外部依赖 | 无 CDN、无第三方统计、无外部字体 |

> 关键点：仓库根目录直接就是网站根目录，因此 `index.html` 必须位于根目录，静态资源必须使用**相对路径**（`./assets/...`）引用，才能同时兼容 `https://<user>.github.io/<repo>/` 这种子路径访问。

---

## 2. 首次部署（Web 界面）

### 2.1 创建仓库

1. 打开 <https://github.com/new>；
2. Repository name 填 `qiangpiao-assistant-site`；
3. 可见性选择 **Public**（GitHub Pages 对免费账户仅公开仓库开放）；
4. **不要**勾选 "Add a README file"（本地已有完整提交，避免历史冲突）；
5. 点击 **Create repository**。

### 2.2 推送源码

在仓库根目录执行：

```bash
git init
git add .
git commit -m "feat: 抢票助手官网 v2 开源初始版本"
git branch -M main
git remote add origin https://github.com/tianhang0331-ops/qiangpiao-assistant-site.git
git push -u origin main
```

### 2.3 启用 GitHub Pages

1. 进入仓库 **Settings → Pages**；
2. **Build and deployment → Source** 选择 `Deploy from a branch`；
3. **Branch** 选择 `main`，目录选择 `/(root)`；
4. 点击 **Save**，页面顶部会出现 "Your site is live at ..."；
5. 首次构建通常 30–90 秒，之后每次推送 `main` 会自动重新发布。

### 2.4 完善仓库信息（建议）

- **About**：填写描述，Website 填 Pages 地址；
- **Topics**：`github-pages`、`static-site`、`landing-page`、`vanilla-js`、`damai`；
- **Social preview**：上传一张 1280×640 的预览图（可选）。

---

## 3. 发布后验证清单

逐项确认，避免「首页正常但资源 404」这类隐性故障：

| 检查项 | 预期结果 |
| --- | --- |
| 访问首页 `/` | 200，深色控制台界面正常渲染 |
| 访问 `/assets/css/style.css` | 200，`Content-Type: text/css` |
| 访问 `/assets/js/app.js` | 200，`Content-Type: application/javascript` |
| 页面时钟 | 毫秒位持续跳动 |
| 对时状态 | 显示「HTTP 对时 · 站点服务器偏差 ±N ms」（`file://` 打开时为降级提示） |
| 倒计时 | 输入 `19:59:58` 后点击「锁定」，倒计时开始，刷新后输入框仍保留该值 |
| 配置生成器 | 填写合法链接与时间后，「下载 config.json」可正常保存文件 |
| 下载按钮 | 指向 `DOWNLOAD_URL` 对应地址且可下载 |
| 控制台 | DevTools Console 无报错 |

命令行快速自检：

```bash
curl -sI https://tianhang0331-ops.github.io/qiangpiao-assistant-site/ | head -n 5
curl -sI https://tianhang0331-ops.github.io/qiangpiao-assistant-site/assets/css/style.css | head -n 5
```

---

## 4. 日常更新与缓存

```bash
git add .
git commit -m "fix: 调整下载按钮文案"
git push origin main
```

- GitHub Pages 的构建一般 30–90 秒完成；
- 站点前面有 CDN，静态资源最长可能缓存约 10 分钟；
- 更新后看不到变化时：`Ctrl + F5` 强制刷新，或使用无痕窗口验证；
- 若需立即生效，可给资源引用加版本参数（例如 `style.css?v=2`），或在文件名中加入内容哈希后改名；
- 不建议频繁强推（force push）`main`，Pages 对历史重写不敏感但会增加构建次数。

---

## 5. 程序二进制（exe）托管

### 5.1 为什么不在 git 里存 exe

| 限制 | 数值 |
| --- | --- |
| GitHub 单文件硬限制 | 100 MB |
| 建议仓库体积 | < 1 GB |
| 当前 exe 体积 | 57,583,293 字节（约 57.5 MB） |

exe 属于构建产物，且每次发版都会变化；提交进 git 会让克隆体积越来越大，因此本仓库通过 `.gitignore` 排除 `*.exe`，改用 **Releases** 分发。

### 5.2 上传到 Releases

> 当前仓库已完成本步骤：`v2.0` Release 已发布，资产 `qiangpiao-assistant.exe`（57,583,293 字节）已上传，摘要与源文件一致。

复现步骤：

1. 仓库页右侧 **Releases → Create a new release**；
2. **Choose a tag** 输入 `v2.0`，选择 "Create new tag on publish"；
3. Release title 填 `抢票助手 v2.0`；
4. 将 `qiangpiao-assistant.exe` 拖入附件区域，等待上传完成；
5. 点击 **Publish release**。

发布后获得固定下载入口（后续发版无需改代码）：

```text
https://github.com/tianhang0331-ops/qiangpiao-assistant-site/releases/latest/download/qiangpiao-assistant.exe
```

> 浏览器拖拽上传即可；如果走自动化脚本，务必以二进制方式提交原始字节（`curl --data-binary`），不要用会把文件按文本重新编码的表单方式，否则资产大小与 SHA-256 会发生变化。

### 5.3 切换站点下载地址

当前 `assets/js/app.js` 末尾的常量已指向 Releases：

```js
var DOWNLOAD_URL = "https://github.com/tianhang0331-ops/qiangpiao-assistant-site/releases/latest/download/qiangpiao-assistant.exe";
```

所有带 `data-download` 属性的链接会在页面加载时自动指向该地址；HTML 中的 `href` 仅作为 JavaScript 被禁用时的兜底。若要回退到官方站点，把常量替换为 `https://37o9s6bqkn7f136nxcl.traesite.cn/qiangpiao-assistant.exe` 即可。

### 5.4 校验发布文件

```powershell
# Windows PowerShell
Get-FileHash .\qiangpiao-assistant.exe -Algorithm SHA256 | Format-List
```

将结果与页面展示的 SHA-256 对比；如果重新打包了程序，记得同步更新 `index.html` 中的展示值与 `assets/js/app.js` 中 `HASH` 常量。

---

## 6. 自定义域名（可选）

### 6.1 添加 CNAME 文件

在仓库根目录创建 `CNAME` 文件，内容仅一行裸域名：

```text
ticket.example.com
```

> 注意：仓库里的 `CNAME` 文件与 Settings → Pages 中的 Custom domain 是同一配置的两个入口，二者会互相覆盖，建议只保留一种方式维护。

### 6.2 配置 DNS

| 记录类型 | 主机记录 | 记录值 |
| --- | --- | --- |
| CNAME | `ticket`（子域名） | `tianhang0331-ops.github.io` |
| A | `@`（裸域名） | `185.199.108.153` / `185.199.109.153` / `185.199.110.153` / `185.199.111.153` |

### 6.3 开启 HTTPS

DNS 生效后回到 **Settings → Pages**，勾选 **Enforce HTTPS**。证书由 GitHub 自动签发，通常需要几分钟到数小时，期间不要反复修改域名设置。

---

## 7. 可选：改用 GitHub Actions 部署

分支部署已能满足需求，以下配置仅作备选。二者**不要同时启用**。

`.github/workflows/pages.yml`：

```yaml
name: Deploy static site to Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: .
      - id: deployment
        uses: actions/deploy-pages@v4
```

启用方式：**Settings → Pages → Source** 选择 `GitHub Actions`，之后推送 `main` 即触发发布。注意 `upload-pages-artifact` 会把整个仓库打包上传（含 `.git` 之外的所有文件），因此务必保持仓库干净。

---

## 8. 常见问题排查

| 现象 | 可能原因 | 处理方式 |
| --- | --- | --- |
| 首页 404 | Pages 未启用 / 分支或目录选错 / 仓库为私有 | 检查 Settings → Pages；免费账户需 Public 仓库 |
| 页面无样式 | `assets` 目录未提交；路径大小写不一致（Pages 运行在 Linux，区分大小写） | `git ls-files` 确认文件在库；统一使用小写目录名 |
| 页面空白、控制台报错 | JS 语法错误或资源 404 | DevTools Console / Network 定位；本地 `python -m http.server` 复现 |
| 时钟不显示服务器偏差 | 以 `file://` 打开；响应头缺少 `Date` | 改用 HTTP 服务访问；确认托管平台返回 `Date` 头 |
| 下载按钮 404 | `DOWNLOAD_URL` 指向的资产不存在；Release 文件名不一致 | 核对 Releases 资产名与 URL；或改回官方站点地址 |
| 推送后页面未更新 | Pages 构建未完成；CDN / 浏览器缓存 | 查看仓库 Actions 或 Environments 的部署状态；`Ctrl + F5` |
| 自定义域名证书一直 Pending | DNS 未生效或存在冲突记录 | `nslookup` 验证解析；删除冲突的 A / CNAME 记录后重新保存 |
| 中文文件名下载异常 | 跨域时 `download` 属性被浏览器忽略 | 由服务器 `Content-Disposition` 决定文件名，或保持相对路径自托管 |

调试建议：在 Pages 地址后加 `?v=时间戳` 可以绕过部分缓存；排查样式问题优先看 Network 面板中 CSS 的 HTTP 状态码，而不是页面外观。

---

## 9. 迁移到其它静态平台

| 平台 | 导入方式 | 构建命令 | 输出目录 |
| --- | --- | --- | --- |
| Vercel | Import Git Repository | 留空 | `.` |
| Netlify | Add new site → Import an existing project | 留空 | `.` |
| Cloudflare Pages | Create a project → Connect to Git | 留空 | `/` |
| 对象存储（OSS / COS） | 上传仓库文件 | — | 根目录 |

所有平台都不需要环境变量；若使用自定义域名，记得同步更新 `CNAME` 文件或平台域名设置。

---

## 10. 回滚

```bash
# 查看历史
git log --oneline

# 回滚到某个可用版本（生成一个新的反向提交，保留历史）
git revert <commit>
git push origin main
```

Pages 会在推送后自动重新发布；如需紧急下线，可在 **Settings → Pages** 将 Source 改为 `None`，或在仓库层面临时设为 Private（Pages 会随之失效）。
