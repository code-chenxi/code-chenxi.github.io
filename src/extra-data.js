// 原 chenxi-blog 前台里能静态化的页面数据。
// 说说/资源/友链/留言改这里即可，不用动页面代码。

// 说说：时间线短动态，新写一条往数组最前面加
export const moments = [
  { date: '2026-12-23', content: '博客搬到 GitHub Pages 了。界面还是原来那套前台，文章改成 Markdown 文件，推上去自动部署，再也不用养服务器和数据库了。' },
  { date: '2026-12-20', content: '车联网模拟项目开工：ESP32 模拟 T-Box，MQTT 上报车辆状态，云端远程控制闭环，最后再接 Agent 自然语言控车。' },
  { date: '2026-12-16', content: '开始系统学 FastAPI。Java 的脑子看 Python 框架，依赖注入那块最别扭，Depends 其实就是换了个写法的 @Autowired。' }
]

// 资源：自己的项目与仓库（原版资源页是积分兑换下载，静态版放真实项目）
export const resources = [
  { name: 'agent-starter', desc: '12 周 Python Agent 应用开发：FastAPI 单 Agent 服务，可测试、可持久化、可评估。', url: 'https://github.com/code-chenxi/agent-starter', tag: 'Python · Agent' },
  { name: 'vehicle-telematics-sim', desc: '模拟车联网：T-Box 经 MQTT 上报，云端接入与远程控制，Agent 自然语言控车。', url: 'https://github.com/code-chenxi/vehicle-telematics-sim', tag: '车联网 · MQTT' },
  { name: 'chenxi-kitchen', desc: '做饭配方仓库：实测过的家常菜配方，平铺加标签索引。', url: 'https://github.com/code-chenxi/chenxi-kitchen', tag: '生活 · 配方' },
  { name: 'code-chenxi.github.io', desc: '本站源码：Vue 3 静态博客，抽自原 chenxi-blog 前台 UI。', url: 'https://github.com/code-chenxi/code-chenxi.github.io', tag: 'Vue 3 · 博客' }
]

// 链接（网址导航）：原 blog_nav 种子数据，21 个站点四组，原样搬回
export const linkGroups = [
  { group: '前端开发', links: [
    { name: 'Vue 3', url: 'https://cn.vuejs.org', desc: '渐进式 JavaScript 框架官方文档' },
    { name: 'Vite', url: 'https://cn.vitejs.dev', desc: '下一代前端构建工具' },
    { name: 'Element Plus', url: 'https://element-plus.org/zh-CN/', desc: '基于 Vue 3 的组件库' },
    { name: 'TypeScript', url: 'https://www.typescriptlang.org/zh/', desc: 'JavaScript 的超集' },
    { name: 'MDN Web Docs', url: 'https://developer.mozilla.org/zh-CN/', desc: 'Web 开发者权威文档' },
    { name: 'IconPark', url: 'https://iconpark.oceanengine.com/', desc: '开源图标库' }
  ] },
  { group: '后端与数据', links: [
    { name: 'Spring', url: 'https://spring.io', desc: 'Spring 生态官方站点' },
    { name: 'RuoYi-Vue-Plus', url: 'https://plus-doc.dromara.org/', desc: '本项目后端框架文档' },
    { name: 'MyBatis-Plus', url: 'https://baomidou.com', desc: 'MyBatis 增强工具' },
    { name: 'PostgreSQL', url: 'https://www.postgresql.org/', desc: '强大的开源关系型数据库' },
    { name: 'Redis', url: 'https://redis.io', desc: '内存数据结构存储' },
    { name: 'Maven', url: 'https://maven.apache.org/', desc: 'Java 项目构建与依赖管理' }
  ] },
  { group: '开发工具', links: [
    { name: 'GitHub', url: 'https://github.com', desc: '全球最大代码托管平台' },
    { name: 'Gitee', url: 'https://gitee.com', desc: '国产代码托管平台' },
    { name: 'Stack Overflow', url: 'https://stackoverflow.com', desc: '程序员问答社区' },
    { name: 'Docker Hub', url: 'https://hub.docker.com', desc: '容器镜像仓库' },
    { name: 'Can I use', url: 'https://caniuse.com', desc: '浏览器兼容性查询' }
  ] },
  { group: '资讯社区', links: [
    { name: '掘金', url: 'https://juejin.cn', desc: '技术社区与开发者头条' },
    { name: 'V2EX', url: 'https://v2ex.com', desc: '创意工作者社区' },
    { name: '少数派', url: 'https://sspai.com', desc: '高效数字生活指南' },
    { name: '哔哩哔哩', url: 'https://www.bilibili.com', desc: '视频学习与娱乐社区' }
  ] }
]

// 友链：有新朋友往这里加 { name, url, desc }
export const friendLinks = []

// 留言：静态展示，访客留言走 GitHub Issues（见留言页按钮）
export const messages = []
