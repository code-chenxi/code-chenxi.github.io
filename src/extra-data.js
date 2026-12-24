// 原 chenxi-blog 前台里能静态化的页面数据。
// 说说/资源/友链/留言改这里即可，不用动页面代码。

// 说说：时间线短动态，新写一条往数组最前面加
// 说说：images 可选，图片放 public/moments/ 下，路径写 /moments/xxx.jpg，可多张
// datetime 精确到秒，location 为发布时 IP 定位城市
export const moments = [
  { date: '2026-12-24', datetime: '2026-12-24 10:30:00', location: '上海', locationEn: 'Shanghai', mock: true, images: ['/cover-bg.jpg', '/avatar.png', '/icon-512.png'], content: '【Mock 示例】多图说说长这样：第一张大图，右下角 +N 点开看全部。看完效果再决定去留。', contentEn: '[Mock] A multi-image moment: big first image, tap +N to expand all. Decide keep or remove after seeing it.' },
  { date: '2026-12-23', datetime: '2026-12-23 15:22:00', location: '上海', locationEn: 'Shanghai', images: ['/cover-bg.jpg'], content: '听歌页改成沉浸式播放器了：黑胶唱片转起来，歌词跟着滚动，还能听整首。封面这张海边日出，越看越喜欢。🌅', contentEn: 'The music page is now an immersive player: spinning vinyl, scrolling lyrics, full songs. This seaside sunrise cover keeps growing on me. 🌅' },
  { date: '2026-12-23', datetime: '2026-12-23 13:45:47', location: '上海', locationEn: 'Shanghai', content: '博客今天大变样：从原来的 RuoYi-Vue-Plus 前后端分离，搬成了纯静态站，文章就是仓库里的 Markdown，推上去自动部署到 GitHub Pages，不用再养服务器和数据库了。头像用 GitHub 那个，网站图标单独设计了日出，两个分开。封面、天气、留言、说说都接上了，接下来慢慢把文章补起来。', contentEn: 'Big day for the blog: migrated from the RuoYi-Vue-Plus full-stack setup to a fully static site. Posts are Markdown in the repo and deploy to GitHub Pages automatically. Avatar is my GitHub one, site icon is a sunrise of its own.' },
  { date: '2026-12-23', datetime: '2026-12-23 13:27:00', location: '上海', locationEn: 'Shanghai', content: '博客搬到 GitHub Pages 了。界面还是原来那套前台，文章改成 Markdown 文件，推上去自动部署，再也不用养服务器和数据库了。' , contentEn: 'The blog has moved to GitHub Pages. Same old front-end design, but posts are Markdown files now and deploy automatically. No more servers or databases to babysit.' },
  { date: '2026-12-20', location: '上海', locationEn: 'Shanghai', content: '车联网模拟项目开工：ESP32 模拟 T-Box，MQTT 上报车辆状态，云端远程控制闭环，最后再接 Agent 自然语言控车。' , contentEn: 'Connected-car sim project kicked off: an ESP32 plays the T-Box, MQTT reports vehicle state, the cloud closes the remote-control loop, and an agent will drive it by natural language.' },
  { date: '2026-12-16', location: '上海', locationEn: 'Shanghai', content: '开始系统学 FastAPI。Java 的脑子看 Python 框架，依赖注入那块最别扭，Depends 其实就是换了个写法的 @Autowired。', contentEn: 'Started learning FastAPI properly. Coming from Java, dependency injection felt strangest — Depends is really @Autowired in a different outfit.' },
]

// 资源：自己的项目与仓库（原版资源页是积分兑换下载，静态版放真实项目）
export const resources = [
  { name: 'agent-starter', desc: '12 周 Python Agent 应用开发：FastAPI 单 Agent 服务，可测试、可持久化、可评估。', descEn: '12-week Python Agent program: a FastAPI single-agent service that is testable, persistent and evaluable.', url: 'https://github.com/code-chenxi/agent-starter', tag: 'Python · Agent' },
  { name: 'vehicle-telematics-sim', desc: '模拟车联网：T-Box 经 MQTT 上报，云端接入与远程控制，Agent 自然语言控车。', descEn: 'Simulated connected car: T-Box reports over MQTT, cloud access and remote control, agent voice control.', url: 'https://github.com/code-chenxi/vehicle-telematics-sim', tag: '车联网 · MQTT' },
  { name: 'chenxi-kitchen', desc: '做饭配方仓库：实测过的家常菜配方，平铺加标签索引。', descEn: 'Recipe repo: home dishes I have actually cooked, flat files with tag index.', url: 'https://github.com/code-chenxi/chenxi-kitchen', tag: '生活 · 配方' },
  { name: 'code-chenxi.github.io', desc: '本站源码：Vue 3 静态博客，抽自原 chenxi-blog 前台 UI。', descEn: 'Source of this site: a Vue 3 static blog extracted from the original chenxi-blog front end.', url: 'https://github.com/code-chenxi/code-chenxi.github.io', tag: 'Vue 3 · 博客' }
]

// 链接（网址导航）：原 blog_nav 种子数据，21 个站点四组，原样搬回
export const linkGroups = [
  { group: '前端开发', links: [
    { name: 'Vue 3', url: 'https://cn.vuejs.org', desc: '渐进式 JavaScript 框架官方文档', descEn: 'The progressive JavaScript framework docs' },
    { name: 'Vite', url: 'https://cn.vitejs.dev', desc: '下一代前端构建工具', descEn: 'Next-generation frontend tooling' },
    { name: 'Element Plus', url: 'https://element-plus.org/zh-CN/', desc: '基于 Vue 3 的组件库', descEn: 'Vue 3 component library' },
    { name: 'TypeScript', url: 'https://www.typescriptlang.org/zh/', desc: 'JavaScript 的超集', descEn: 'JavaScript with types' },
    { name: 'MDN Web Docs', url: 'https://developer.mozilla.org/zh-CN/', desc: 'Web 开发者权威文档', descEn: 'Authoritative web developer docs' },
    { name: 'IconPark', url: 'https://iconpark.oceanengine.com/', desc: '开源图标库', descEn: 'Open-source icon library' }
  ] },
  { group: '后端与数据', links: [
    { name: 'Spring', url: 'https://spring.io', desc: 'Spring 生态官方站点', descEn: 'Spring ecosystem home' },
    { name: 'RuoYi-Vue-Plus', url: 'https://plus-doc.dromara.org/', desc: '本项目后端框架文档', descEn: 'Backend framework docs of the original blog' },
    { name: 'MyBatis-Plus', url: 'https://baomidou.com', desc: 'MyBatis 增强工具', descEn: 'MyBatis enhancement toolkit' },
    { name: 'PostgreSQL', url: 'https://www.postgresql.org/', desc: '强大的开源关系型数据库', descEn: 'Powerful open-source relational database' },
    { name: 'Redis', url: 'https://redis.io', desc: '内存数据结构存储', descEn: 'In-memory data structure store' },
    { name: 'Maven', url: 'https://maven.apache.org/', desc: 'Java 项目构建与依赖管理', descEn: 'Java build and dependency management' }
  ] },
  { group: '开发工具', links: [
    { name: 'GitHub', url: 'https://github.com', desc: '全球最大代码托管平台', descEn: 'Code hosting platform' },
    { name: 'Gitee', url: 'https://gitee.com', desc: '国产代码托管平台', descEn: 'Chinese code hosting platform' },
    { name: 'Stack Overflow', url: 'https://stackoverflow.com', desc: '程序员问答社区', descEn: 'Programmer Q&A community' },
    { name: 'Docker Hub', url: 'https://hub.docker.com', desc: '容器镜像仓库', descEn: 'Container image registry' },
    { name: 'Can I use', url: 'https://caniuse.com', desc: '浏览器兼容性查询', descEn: 'Browser compatibility tables' }
  ] },
  { group: '资讯社区', links: [
    { name: '掘金', url: 'https://juejin.cn', desc: '技术社区与开发者头条', descEn: 'Tech community and developer headlines' },
    { name: 'V2EX', url: 'https://v2ex.com', desc: '创意工作者社区', descEn: 'Creative workers community' },
    { name: '少数派', url: 'https://sspai.com', desc: '高效数字生活指南', descEn: 'Digital life guide' },
    { name: '哔哩哔哩', url: 'https://www.bilibili.com', desc: '视频学习与娱乐社区', descEn: 'Video learning and entertainment' }
  ] }
]

// 友链：有新朋友往这里加 { name, url, desc }
export const friendLinks = []

// 留言：静态展示，访客留言走 GitHub Issues（见留言页按钮）
export const messages = []
