// 站点配置：内容搬自 chenxi-blog 的站点配置种子数据（sql/blog_schema.sql）
// 改博客资料只改这个文件。social 的 show 为开关，关或值为空都不展示（与原站一致）。
export const siteConfig = {
  name: '林晨曦的部落阁',
  author: '林晨曦',
  job: '全栈工程师 · Full Stack Engineer',
  location: '上海',
  signature: '种一棵树最好的时间是十年前，其次是现在。',
  bio: '记录技术、生活与折腾。车联网与 AI 应用开发双线进行中。',
  tags: ['00后', '全栈开发', '终身学习者'],
  aboutHtml:
    '<p>你好，我是 <b>林晨曦</b>，一名热爱技术的<b>全栈工程师</b>。日常主要负责 Web 应用的全流程开发，从前端的交互体验到后端的服务架构，再到数据库设计与部署运维，都有涉猎和实战经验。</p>' +
    '<p>我相信"代码改变世界"，也坚信"技术服务于业务"。工作之外，我热爱写技术博客、记录踩坑笔记，希望通过分享帮助更多同行少走弯路。</p>' +
    '<p>如果你对技术、博客或者项目合作有兴趣，欢迎通过 <a href="mailto:codechenxi@126.com">codechenxi@126.com</a> 与我联系</p>',
  aboutHtmlEn:
    '<p>Hi, I am <b>Lin Chenxi</b>, a <b>full stack engineer</b> who loves building things. Day to day I work across the whole web stack, from frontend interaction to backend architecture, database design and deployment.</p>' +
    '<p>I believe code can change the world, and that technology should serve the business. Outside work I write this blog and keep notes on the pitfalls I hit, hoping to save fellow developers a few detours.</p>' +
    '<p>Interested in tech, this blog, or working together? Reach me at <a href="mailto:codechenxi@126.com">codechenxi@126.com</a></p>',
  skillGroups: [
    { title: '前端 Frontend', titleEn: 'Frontend', items: [
      { name: 'Vue 3', color: 'blue' }, { name: 'Element Plus', color: 'green' },
      { name: 'TypeScript', color: 'blue' }, { name: 'Vite', color: 'orange' },
      { name: 'Pinia', color: 'purple' }, { name: 'SCSS', color: 'pink' },
      { name: 'Vue Router', color: 'blue' }, { name: 'Axios', color: 'green' } ] },
    { title: '后端 Backend', titleEn: 'Backend', items: [
      { name: 'Spring Boot 3', color: 'green' }, { name: 'Java 17', color: 'green' },
      { name: 'MyBatis-Plus', color: 'orange' }, { name: 'Sa-Token', color: 'purple' },
      { name: 'Hutool', color: 'blue' }, { name: 'Redis', color: 'pink' },
      { name: 'Spring Security', color: 'green' }, { name: 'SnailJob', color: 'orange' } ] },
    { title: '数据库 Database', titleEn: 'Database', items: [
      { name: 'PostgreSQL', color: 'blue' }, { name: 'MySQL', color: 'orange' },
      { name: 'Redis', color: 'green' } ] },
    { title: '运维 DevOps', titleEn: 'DevOps', items: [
      { name: 'Docker', color: 'purple' }, { name: 'Nginx', color: 'purple' },
      { name: 'Linux', color: 'blue' }, { name: 'Git', color: 'green' },
      { name: 'Maven', color: 'orange' } ] }
  ],
  siteIntroHtml: '本博客系统基于 <b>RuoYi-Vue-Plus</b> 前后端分离脚手架开发，在其基础上扩展了完整的博客业务模块。',
  siteIntroHtmlEn: 'This blog was originally built on the <b>RuoYi-Vue-Plus</b> full-stack scaffold with a complete blog module on top; it now runs as a static site.',
  siteInfo: [
    { label: '前端框架', labelEn: 'Frontend framework', value: 'Vue 3 + TypeScript + Vite' },
    { label: 'UI 组件库', labelEn: 'UI library', value: 'Element Plus' },
    { label: '后端框架', labelEn: 'Backend framework', value: 'Spring Boot 3 + Java 17' },
    { label: 'ORM 框架', labelEn: 'ORM', value: 'MyBatis-Plus' },
    { label: '数据库', labelEn: 'Database', value: 'PostgreSQL' },
    { label: '权限认证', labelEn: 'Auth', value: 'Sa-Token + JWT' },
    { label: '缓存', labelEn: 'Cache', value: 'Redis' },
    { label: '构建工具', labelEn: 'Build tools', value: 'Maven / Vite' }
  ],
  siteModules: ['文章管理', '标签管理', '分类管理', '说说管理', '专栏管理', '留言板', '微博热榜', '友情链接', '公告管理', '站点配置'],
  siteModulesEn: ['Articles', 'Tags', 'Categories', 'Moments', 'Columns', 'Guestbook', 'Hot list', 'Friend links', 'Notices', 'Site config'],
  social: [
    { type: 'github', name: 'GitHub', value: 'https://github.com/code-chenxi', sub: 'code-chenxi', show: true },
    { type: 'gitee', name: 'Gitee', value: 'https://gitee.com/codechenxi', sub: 'codechenxi', show: true },
    { type: 'email', name: '邮箱', nameEn: 'Email', value: 'codechenxi@126.com', sub: 'codechenxi@126.com', show: true },
    { type: 'qq', name: 'QQ', value: '', sub: '', show: true },
    { type: 'qq_group', name: 'QQ群', nameEn: 'QQ Group', value: '', sub: '', show: true },
    { type: 'wechat', name: '微信', nameEn: 'WeChat', value: '', sub: '', show: true }
  ]
}

// 与原站一致：开关关或值为空不展示
export const visibleSocial = siteConfig.social.filter((s) => s.show && s.value.trim())
