---
name: portfolio-performance
description: Build, audit, or optimize image- and motion-heavy portfolio, studio, creative showcase, and case-study websites while preserving visual fidelity and interaction. Covers network delivery, lossless media compression, video, lightweight framework builds, predictive prefetch, and truthful loading experiences.
---

# 高视觉表现作品集网站性能 Skill

## 工作原则

- 首屏真实可用优先于预取；不能为了跑分改变用户认可的画质、布局、动效、时间轴或交互语义。
- 按网络瀑布图区分 DNS/TLS/TTFB、脚本执行、图片解码、视频首帧、缓存和后台流量。禁止只凭整个部署目录大小判断首屏慢。
- 先建立基线：首页冷缓存/正常缓存、案例点击、hover 首帧、移动端和弱网；统计引用资源、唯一 URL、字节、实际首屏请求。国内可达性和跨境链路需要真实国内网络测试。
- 当用户要求自行实测时，不反复打开其浏览器；用构建、格式校验、像素比较、代码测试先确认功能。按授权范围发布，不擅自改域名、服务器、账号或权限。

## 执行顺序

1. 识别关键路径与资源：首屏文本/字体、当前图片、交互必需素材；区分案例内容、下方媒体、备用/原始文件。
2. 对资源做可测量的优化。图片无损时以解码像素比对为准，不能用肉眼“看不出”冒充无损。视频按高画质多档编码、比较指标及帧数/时长；保留原件可回滚。
3. 稳定首屏后，才做案例预测预加载。鼠标 hover 的当下预览播放比未来导航优先级更高。
4. 仅在确有大体量资源、需要统一进入节奏时做 Loading；不是网络加速，也不能隐瞒无限等待。进度来源于真正准备好的资源，错误/超时降级。
5. 构建生产包，验证引用、压缩比例、首屏竞争、弱网回退、动画和导航逻辑；按用户授权发布、同步 GitHub，记录分支与版本。明确未能实测的项目。

## 详细操作指南

- [网络与框架、文件压缩](references/network-and-assets.md)：诊断、缓存、构建、图片/SVG/代码。
- [视频、Hover 与加载策略](references/media-and-loading.md)：视频编码验证、分级预取、数字 Loading 和降级。

## 验收

- 无损图片校验通过，所有视频分辨率/帧率/时长、音轨及动效关键帧符合要求。
- 首屏关键静态资源高优先级；后台可取消、有限额、不会自动下载完整案例大视频。
- 首页 Hover 即时呈现已准备好的素材；未准备好时保留封面，不出现黑屏。
- 测试冷/热缓存、网络降级、刷新、返回、键盘和触屏（按用户指定测试范围），报告实测而非保证所有网络都快。
- 保存源文件、可重建的优化流程、变更前后字节数。生产部署成功与 GitHub 同步分别确认。
