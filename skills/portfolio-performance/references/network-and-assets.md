# 网络、构建与资源压缩

## 1. 诊断网络

- 区分首次加载、普通刷新、强制刷新（Command+Shift+R 通常绕过浏览器缓存）及返回导航。先看 TTFB、LCP、资源时间线，检查 CDN HIT/MISS、重定向、跨域与请求数量。
- 在真实国内运营商环境看线路丢包、DNS、TLS/证书、跨境延迟；CDN/香港节点未必能保证大陆各地区速度。不得把外地测试结果当作国内实测。
- 关键请求同源、本地字体优先，减少无用第三方脚本与依赖域；必要时使用 preconnect，但避免为未使用的域预连接。
- 有内容哈希的静态资源可长缓存 immutable；未哈希 HTML、数据和资源保留合理重验证，避免缓存旧版。版本变化必须更新引用，不靠用户每次强制刷新。
- 生产启用 CDN 支持的 Brotli/Gzip，确认 Content-Type、Cache-Control、ETag、压缩和范围请求；不重复压缩已经编码的媒体。涉及 CDN/域名配置先获授权。
- 测量无缓存和有缓存分别耗时；改善内容传输和关键路径，不用伪造加载总时长。

## 2. 图片与 SVG

- 批量读取尺寸、格式、Alpha、动画、ICC、方向、实际使用 URL 和字节。优先最大且首屏关键图片；不盲目对整目录重新编码。
- 严格无损：尝试 WebP lossless、PNG 无损重编码，检查 RGBA 解码每字节一致、尺寸、色彩空间、Alpha 和方向一致。若文件更大或像素不同，保留原件。JPEG 转无损只保证已有解码像素，不会恢复此前损失；不把质量 100 的有损编码当无损。
- 响应式 srcset/sizes 使用实际显示尺寸及 DPR；不要让移动端下载 4K 大图。保留原图用于高分辨率场景；不可私自降分辨率及画质。用浏览器选择的 srcset URL 而非额外 fetch 最大图。
- 首屏图（尤其 LCP）eager，合理 fetchpriority=high；其余 lazy、decoding=async，设置 width/height 或 aspect-ratio 防止布局偏移。
- SVG：用安全的 SVGO 配置压缩空白、无用元数据、冗余属性或路径；保留 viewBox、ID 引用、clipPath、mask、filter、渐变、CSS/JS/SMIL 动画、ARIA、透明度与颜色。内嵌重复资源可去重；不要盲目 removeID 或舍入精度导致视觉变化。检查渲染和关键动画帧。
- 文件名加内容哈希/版本号，内部构建引用一致；只从发布包移除确实不可达的旧资源，源目录原件可恢复。资源引用扫描应涵盖 HTML/JS/CSS/JSON/SVG、动态路径、srcset 和 fallback。

## 3. 代码与技术栈

- 纯静态：构建期压缩 HTML/CSS/JS、合并真正重复依赖，删除源映射/编辑器/未用 demo 等非生产资源；JSX/TS 生产预编译，不在浏览器加载 Babel。
- React/Vue/Svelte：生产构建、tree shaking、按路由拆包，懒加载非关键组件；共享代码复用和哈希缓存。避免将每个案例的巨量数据放首页 bundle。避免为了几 KB 删掉有用交互。
- Next/Nuxt 等：优先预渲染静态作品页，按项目需求启用 SSR/SSG；减少 hydration，避免把纯展示区域变成客户端组件。不要为了性能擅自改框架或平台。
- Core Web Vitals 目标作为诊断参考：LCP、INP、CLS；记录设备/网络/缓存条件，检查长任务和主线程成本。代码压缩与网络优先级应结合测量，避免盲目 micro-optimization。
