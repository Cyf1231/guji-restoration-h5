# 古籍修复体验记

手机竖屏互动 H5，包含《长物志》修复、简牍修护和敦煌《孟姜女变文》残卷拼合。

## 本地运行

使用 Node.js 22，在项目根目录执行 `npm install` 和 `npm run dev`。运行 `npm run build` 生成静态网站，使用 `npm run preview` 进行本地预览。

## 静态发布

将仓库导入 EdgeOne Pages，框架选择 Vite，构建命令为 `npm run build`，输出目录为 `dist`，根目录为仓库根目录。也可将已构建的 `dist` 目录内容直接上传至 HTTPS 静态托管服务。请保持文件名、目录层级及媒体文件不变。

`src` 包含页面、交互与样式，`public/assets` 保留原始素材和网页使用的轻量图片。图片缓存仅适用于带内容指纹的 WebP。文物图像及视频的权利归各自权利人所有。
