import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import 'katex/dist/katex.min.css'

createApp(App).mount('#app')
// 应用就绪：进度条推满并淡出开屏
requestAnimationFrame(() => setTimeout(() => window.__splashDone?.(), 350))
