import { ref } from 'vue'

// 轻量 i18n：自写字典，不引入 vue-i18n。界面文案双语，文章正文不翻译。
const dict = {
  zh: {
    home: '首页', archive: '归档', category: '分类', tag: '标签', about: '关于',
    online: '在线', posts: '文章', categories: '分类', tags: '标签', notice: '公告',
    noticeText: '博客刚搬到 GitHub Pages，文章陆续补齐中。', noticeWelcome: '🎉 欢迎来到林晨曦的部落阁',
    latest: '最新文章', readMore: '阅读全文 →', searchPh: '搜文章、专栏、系列、分类、标签、说说、项目…',
    noResult: '没有找到相关文章，换个关键词试试。', top: '置顶', words: '字', createdOn: '创建于',
    prev: '上一篇', next: '下一篇', postNotFound: '文章不存在，', backHome: '回首页', look: '看看。',
    pageNotFound: '页面不存在', notFoundDesc: '这个链接可能已经搬家了，回去看看最新文章吧。', menu: '菜单', toDark: '切到深色', toLight: '切到浅色',
    archiveDesc: '按时间线回顾所有文章，记录每一次折腾与成长。',
    statArticles: '篇文章', statYears: '个年份', statLatest: '最近更新',
    postsCount: (n) => `${n} 篇`, groupTotal: (n) => `共 ${n} 篇`, month: (m) => `${m}月`,
    categoryDesc: '按分类浏览文章，快速找到你感兴趣的主题。', all: '全部', domestic: '国内', intl: '国际', allSources: '全部来源',
    roseHint: '南丁格尔玫瑰图 · 点花瓣筛选，再点一次看全部',
    countTotal: (n) => `共 ${n} 篇文章`, emptyCategory: '这个分类下还没有文章。',
    tagDesc: '标签云里藏着文章的关键词，点一个看看。', tagCount: (n) => `共 ${n} 个标签`,
    articlesOf: (name) => `「${name}」下的文章`, clear: '清除', emptyTag: '这个标签下还没有文章。',
    aboutMe: '关于我', myStack: '我的技术栈', siteStack: '本站技术栈',
    modules: '已实现功能模块', contactMe: '联系我', copy: '点击复制', copied: '已复制',
    footerBuilt: '用 Vue 3 + Markdown 构建，托管于 GitHub Pages',
    navArticles: '文章', navColumns: '合集', navMoments: '动态', navResources: '资源',
    column: '专栏', series: '系列', moment: '说说', music: '音乐馆', aiNews: 'AI 简报', aiNewsDesc: '每日热门 AI 新闻，来自量子位、雷锋网、X 官方账号、OpenAI、Google AI、arXiv 与 Hacker News，每小时自动刷新。', updatedAt: '更新于', newsEmpty: '简报暂时没拉到，稍后再来。', musicDesc: '网易云榜单与预设歌手，也可全网搜索，点一首就能听整首。', charts: '榜单', artists: '歌手', playAll: '播放全部', searchSong: '搜索歌曲 / 歌手', searchOnline: '全网搜索', searching: '搜索中…', searchResult: '搜索结果', searchNone: '没搜到，换个关键词试试。', searchFail: '搜索接口暂时不可用，稍后再试。', song: '歌曲', singer: '歌手', album: '专辑', duration: '时长', playlistsUnit: '个歌单', tracksUnit: '首', lyrics: '歌词', mode_loop: '列表循环', mode_shuffle: '随机播放', mode_one: '单曲循环', musicPick: '选一首歌开始听', queue: '播放列表', nowPlaying: '正在播放', addQueue: '加入播放列表', clearQueue: '清空', queueEmpty: '播放列表是空的，点歌曲右侧 + 加入。', musicEmpty: '歌单暂时没拉到，稍后再来。', lyricLoading: '歌词加载中…', hot: '热门', resource: '我的项目',
    message: '留言', link: '网址导航', friend: '友链', search: '搜索', repo: 'GitHub 仓库',
    columnDesc: '按主题成册的文章集合。', seriesDesc: '连载中的系列，顺着顺序读。',
    momentDesc: '短动态，记录当下的折腾。', momentEmpty: '还没有说说。', hotDesc: '微博热搜实时榜，每小时自动刷新。',
    resourceDesc: '我的项目与仓库。', messageDesc: '路过打个招呼。静态站没有后台，留言走 GitHub。',
    linkDesc: '常用站点导航，原博客的收藏原样搬回。', friendDesc: '朋友们的站点，互换友链欢迎。',
    searchDesc: '搜标题、分类、标签、专栏与正文。',
    leaveMessage: '去 GitHub 留言', applyFriend: '申请友链', noMessages: '还没有留言，来抢沙发。',
    noFriends: '友链虚位以待。', siteInfo: '本站信息', latestUpdate: '最近更新',
    backToList: '返回列表', chapter: (n) => `第 ${n} 篇`,
    location: '上海', siteName: '林晨曦的部落阁', authorName: '林晨曦',
    job: '全栈工程师',
    bio: '写代码，也写生活。向车载与 AI 的方向，慢慢靠近。',
    signature: '种一棵树最好的时间是十年前，其次是现在。',
    authorTags: ['00后', '全栈开发', '终身学习者'],
    weather: '天气', quote: '每日一言', enterBlog: '点击进入博客', viewAll: '查看全部', prevPage: '上一页', reply: '回复', weiboHot: '微博热搜', loading: '加载中…', hotSearchEmpty: '热搜暂时没拉到，稍后再来。', backTop: '回到顶部', copyLink: '复制文章链接', copied: '已复制到剪贴板', collapse: '收起', clearFilter: '清除筛选', loadMore: '加载更多', expandAll: (n) => `展开全部 ${n} 个分类`, copyFail: '复制失败，手动复制地址栏吧', toggleToc: '展开/收起大纲', nextPage: '下一页', jumpTo: '跳到', pageUnit: '页', goPage: '跳转', noCommentsYet: '还没有评论，来写第一条吧', commentsOnGithub: '评论在 GitHub 上，去看看', writeReply: '去 GitHub 写回复', writeReplyHint: '用 GitHub 账号登录即可，回复会同步显示在这里', guestbookTip: '留言由 giscus 托管（GitHub Discussions），用 GitHub 账号登录即可留言。', toc: '文章大纲', refresh: '换一句', cityPh: '输入城市，如 苏州', query: '查询', loading: '加载中…',
    weatherFail: '天气获取失败，换个城市试试。', yourIp: '你的 IP', close: '关闭', openFirst: '打开第一条'
  },
  en: {
    home: 'Home', archive: 'Archive', category: 'Categories', tag: 'Tags', about: 'About',
    online: 'Online', posts: 'Posts', categories: 'Categories', tags: 'Tags', notice: 'Notice',
    noticeText: 'Just moved to GitHub Pages. More posts are on the way.', noticeWelcome: "🎉 Welcome to Chenxi's Blog",
    latest: 'Latest post', readMore: 'Read more →', searchPh: 'Search posts, columns, series, categories, tags, moments, projects…',
    noResult: 'No posts found. Try another keyword.', top: 'Pinned', words: 'words', createdOn: 'Created',
    prev: 'Previous', next: 'Next', postNotFound: 'Post not found, ', backHome: 'Back home', look: '.',
    pageNotFound: 'Page not found', notFoundDesc: 'This link may have moved. Head back and check the latest posts.', menu: 'Menu', toDark: 'Switch to dark', toLight: 'Switch to light',
    archiveDesc: 'Every post on a timeline — each experiment and step forward.',
    statArticles: 'Posts', statYears: 'Years', statLatest: 'Latest update',
    postsCount: (n) => `${n} posts`, groupTotal: (n) => `${n} posts`, month: (m) => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1] || m,
    categoryDesc: 'Browse posts by category and find your topic fast.', all: 'All', domestic: 'Domestic', intl: 'International', allSources: 'All sources',
    roseHint: 'Nightingale rose chart · click a petal to filter, again for all',
    countTotal: (n) => `${n} posts`, emptyCategory: 'No posts in this category yet.',
    tagDesc: 'Keywords hide in the tag cloud. Click one.', tagCount: (n) => `${n} tags`,
    articlesOf: (name) => `Posts tagged "${name}"`, clear: 'Clear', emptyTag: 'No posts with this tag yet.',
    aboutMe: 'About Me', myStack: 'My Tech Stack', siteStack: 'Site Tech Stack',
    modules: 'Implemented Modules', contactMe: 'Contact', copy: 'Click to copy', copied: 'Copied',
    footerBuilt: 'Built with Vue 3 + Markdown, hosted on GitHub Pages',
    navArticles: 'Articles', navColumns: 'Collections', navMoments: 'Moments', navResources: 'Resources',
    column: 'Columns', series: 'Series', moment: 'Moments', music: 'Music Hall', aiNews: 'AI Briefing', aiNewsDesc: 'Daily hot AI news from QbitAI, Leiphone, X official accounts, OpenAI, Google AI, arXiv and Hacker News, refreshed hourly.', updatedAt: 'Updated', newsEmpty: 'Briefing unavailable right now.', musicDesc: 'NetEase charts and preset artists — tap a track to play it in full.', charts: 'Charts', artists: 'Artists', playAll: 'Play all', searchSong: 'Search song / artist', searchOnline: 'Search online', searching: 'Searching…', searchResult: 'Results', searchNone: 'No results, try another keyword.', searchFail: 'Search API unavailable, try later.', song: 'Song', singer: 'Artist', album: 'Album', duration: 'Time', playlistsUnit: 'playlists', tracksUnit: 'tracks', lyrics: 'Lyrics', mode_loop: 'Loop all', mode_shuffle: 'Shuffle', mode_one: 'Repeat one', musicPick: 'Pick a track to start', queue: 'Queue', nowPlaying: 'Now Playing', addQueue: 'Add to queue', clearQueue: 'Clear', queueEmpty: 'Queue is empty — tap + on a track to add it.', musicEmpty: 'Playlist unavailable right now.', lyricLoading: 'Loading lyrics…', hot: 'Hot', resource: 'My Projects',
    message: 'Guestbook', link: 'Site Directory', friend: 'Friends', search: 'Search', repo: 'GitHub Repo',
    columnDesc: 'Posts collected by topic.', seriesDesc: 'Ongoing series, read in order.',
    momentDesc: 'Short updates on what I am tinkering with.', momentEmpty: 'No moments yet.', hotDesc: 'Live Weibo hot search, refreshed hourly.',
    resourceDesc: 'My projects and repositories.', messageDesc: 'Say hi. No backend here, messages go through GitHub.',
    linkDesc: 'Handy sites, carried over from the old blog.', friendDesc: 'Friends\' sites. Link exchange welcome.',
    searchDesc: 'Search title, category, tags, column and body.',
    leaveMessage: 'Leave a message on GitHub', applyFriend: 'Apply for a link', noMessages: 'No messages yet. Be the first.',
    noFriends: 'This space is waiting for friends.', siteInfo: 'Site info', latestUpdate: 'Latest',
    backToList: 'Back to list', chapter: (n) => `Part ${n}`,
    location: 'Shanghai', siteName: "Chenxi's Blog", authorName: 'Lin Chenxi',
    job: 'Full Stack Engineer',
    bio: 'Code and life, written down. Moving toward connected cars and AI.',
    signature: 'The best time to plant a tree was ten years ago. The second best time is now.',
    authorTags: ['Gen Z', 'Full-stack dev', 'Lifelong learner'],
    weather: 'Weather', quote: 'Daily Quote', enterBlog: 'Click to enter', viewAll: 'View all', prevPage: 'Prev', reply: 'Reply', weiboHot: 'Weibo Hot Search', loading: 'Loading…', hotSearchEmpty: 'Hot search unavailable right now.', backTop: 'Back to top', copyLink: 'Copy post link', copied: 'Copied to clipboard', collapse: 'Collapse', clearFilter: 'Clear filter', loadMore: 'Load more', expandAll: (n) => `Show all ${n} categories`, copyFail: 'Copy failed', toggleToc: 'Toggle outline', nextPage: 'Next', jumpTo: 'Go to', pageUnit: '', goPage: 'Go', noCommentsYet: 'No comments yet — be the first', commentsOnGithub: 'Comments live on GitHub', writeReply: 'Write a reply on GitHub', writeReplyHint: 'Sign in with GitHub; your reply will show up here', guestbookTip: 'Guestbook via giscus (GitHub Discussions). Sign in with GitHub to comment.', toc: 'Outline', refresh: 'Refresh', cityPh: 'City, e.g. Suzhou', query: 'Go', loading: 'Loading…',
    weatherFail: 'Weather unavailable, try another city.', yourIp: 'Your IP', close: 'close', openFirst: 'open first'
  }
}

let saved = 'zh'
try { saved = new URLSearchParams(location.search).get('lang') || localStorage.getItem('blog-lang') || 'zh' } catch (e) {}
export const lang = ref(saved === 'en' ? 'en' : 'zh')
try { document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en' } catch (e) {}

export function setLang(l) {
  lang.value = l === 'en' ? 'en' : 'zh'
  try { localStorage.setItem('blog-lang', lang.value) } catch (e) {}
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en'
}
export function toggleLang() { setLang(lang.value === 'zh' ? 'en' : 'zh') }

// 数据类名称（分类/标签/专栏/系列/分组）的英文显示名，未收录的原样显示
const TERMS = {
  '生活': 'Life', '技术': 'Tech', '车联网': 'Connected Cars', '未分类': 'Uncategorized',
  '博客': 'Blog', '随笔': 'Essays', '物联网': 'IoT',
  '博客折腾': 'Blogging', '博客搬家记': 'Blog Migration',
  'FastAPI 学习笔记': 'FastAPI Notes', '车联网模拟项目': 'Telematics Sim',
  '前端开发': 'Frontend', '后端与数据': 'Backend & Data', '开发工具': 'Dev Tools', '资讯社区': 'Community',
  '掘金': 'Juejin', '少数派': 'SSPAI', '哔哩哔哩': 'Bilibili', '生活 · 配方': 'Life · Recipes'
}
export function term(name) {
  return lang.value === 'en' ? (TERMS[name] || name) : name
}

export function t(key, arg) {
  const v = dict[lang.value][key] ?? dict.zh[key] ?? key
  return typeof v === 'function' ? v(arg) : v
}
