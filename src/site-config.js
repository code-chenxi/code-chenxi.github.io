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
  siteIntroHtml: '本站已从原 <b>RuoYi-Vue-Plus</b> 前后端分离博客迁移为纯静态站点：文章是仓库里的 Markdown，构建后部署到 GitHub Pages，没有后端、没有数据库。留言与说说走 GitHub Issues。',
  siteIntroHtmlEn: 'Migrated from the original <b>RuoYi-Vue-Plus</b> full-stack blog to a fully static site: posts are Markdown in the repo, built and deployed to GitHub Pages. No backend, no database. Guestbook and moments run on GitHub Issues.',
  siteInfo: [
    { label: '前端框架', labelEn: 'Frontend', value: 'Vue 3 + Vite' },
    { label: '文章格式', labelEn: 'Posts', value: 'Markdown + marked' },
    { label: '代码高亮', labelEn: 'Highlighting', value: 'highlight.js + KaTeX' },
    { label: '托管部署', labelEn: 'Hosting', value: 'GitHub Pages + Actions' },
    { label: '留言 / 说说', labelEn: 'Guestbook / Moments', value: 'GitHub Issues + utterances' },
    { label: '后端 / 数据库', labelEn: 'Backend / Database', value: '无 · None' },
    { label: '天气 / 一言等', labelEn: 'Weather / Quotes', value: '酷酷API + Open-Meteo' },
    { label: '部署方式', labelEn: 'Deploy', value: 'GitHub Pages + Actions（每小时刷新数据）' }
  ],
  siteModules: ['文章', '分类玫瑰图', '标签云', '专栏 / 系列', '说说', '留言板', '微博热搜', '网址导航', '友链', '封面页'],
  siteModulesEn: ['Articles', 'Category rose chart', 'Tag cloud', 'Columns / Series', 'Moments', 'Guestbook', 'Weibo hot', 'Site directory', 'Friend links', 'Cover page'],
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
