import { ref } from 'vue'

// 轻量 i18n：自写字典，不引入 vue-i18n。界面文案双语，文章正文不翻译。
const dict = {
  zh: {
    home: '首页', archive: '归档', category: '分类', tag: '标签', about: '关于',
    online: '在线', posts: '文章', categories: '分类', tags: '标签', notice: '公告',
    noticeText: '博客刚搬到 GitHub Pages，文章陆续补齐中。',
    latest: '最新文章', readMore: '阅读全文 →', searchPh: '搜索文章标题、分类、标签…',
    noResult: '没有找到相关文章，换个关键词试试。', top: '置顶', words: '字',
    prev: '上一篇', next: '下一篇', postNotFound: '文章不存在，', backHome: '回首页', look: '看看。',
    pageNotFound: '页面不存在，', menu: '菜单', toDark: '切到深色', toLight: '切到浅色',
    archiveDesc: '按时间线回顾所有文章，记录每一次折腾与成长。',
    statArticles: '篇文章', statYears: '个年份', statLatest: '最近更新',
    postsCount: (n) => `${n} 篇`, groupTotal: (n) => `共 ${n} 篇`, month: (m) => `${m}月`,
    categoryDesc: '按分类浏览文章，快速找到你感兴趣的主题。', all: '全部',
    countTotal: (n) => `共 ${n} 篇文章`, emptyCategory: '这个分类下还没有文章。',
    tagDesc: '标签云里藏着文章的关键词，点一个看看。', tagCount: (n) => `共 ${n} 个标签`,
    articlesOf: (name) => `「${name}」下的文章`, clear: '清除', emptyTag: '这个标签下还没有文章。',
    aboutMe: '关于我', myStack: '我的技术栈', siteStack: '本站技术栈',
    modules: '已实现功能模块', contactMe: '联系我', copy: '点击复制', copied: '已复制',
    footerBuilt: '用 Vue 3 + Markdown 构建，托管于 GitHub Pages',
    location: '上海'
  },
  en: {
    home: 'Home', archive: 'Archive', category: 'Categories', tag: 'Tags', about: 'About',
    online: 'Online', posts: 'Posts', categories: 'Categories', tags: 'Tags', notice: 'Notice',
    noticeText: 'Just moved to GitHub Pages. More posts are on the way.',
    latest: 'Latest post', readMore: 'Read more →', searchPh: 'Search title, category, tags…',
    noResult: 'No posts found. Try another keyword.', top: 'Pinned', words: 'words',
    prev: 'Previous', next: 'Next', postNotFound: 'Post not found, ', backHome: 'back home', look: '.',
    pageNotFound: 'Page not found, ', menu: 'Menu', toDark: 'Switch to dark', toLight: 'Switch to light',
    archiveDesc: 'Every post on a timeline — each experiment and step forward.',
    statArticles: 'Posts', statYears: 'Years', statLatest: 'Latest update',
    postsCount: (n) => `${n} posts`, groupTotal: (n) => `${n} posts`, month: (m) => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1] || m,
    categoryDesc: 'Browse posts by category and find your topic fast.', all: 'All',
    countTotal: (n) => `${n} posts`, emptyCategory: 'No posts in this category yet.',
    tagDesc: 'Keywords hide in the tag cloud. Click one.', tagCount: (n) => `${n} tags`,
    articlesOf: (name) => `Posts tagged "${name}"`, clear: 'Clear', emptyTag: 'No posts with this tag yet.',
    aboutMe: 'About Me', myStack: 'My Tech Stack', siteStack: 'Site Tech Stack',
    modules: 'Implemented Modules', contactMe: 'Contact', copy: 'Click to copy', copied: 'Copied',
    footerBuilt: 'Built with Vue 3 + Markdown, hosted on GitHub Pages',
    location: 'Shanghai'
  }
}

let saved = 'zh'
try { saved = localStorage.getItem('blog-lang') || 'zh' } catch (e) {}
export const lang = ref(saved === 'en' ? 'en' : 'zh')

export function toggleLang() {
  lang.value = lang.value === 'zh' ? 'en' : 'zh'
  try { localStorage.setItem('blog-lang', lang.value) } catch (e) {}
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en'
}

export function t(key, arg) {
  const v = dict[lang.value][key] ?? dict.zh[key] ?? key
  return typeof v === 'function' ? v(arg) : v
}
