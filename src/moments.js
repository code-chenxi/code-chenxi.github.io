import { ref } from 'vue'
import { moments as localMoments } from './extra-data.js'

// 说说托管在 GitHub Discussions（Moments），构建时拉取到 /moments.json
// 本地 extra-data.js 作兜底；mock 示例只在本地保留并标注
export const momentsState = ref(localMoments)
let loaded = false
export async function loadMoments() {
  if (loaded) return
  loaded = true
  try {
    const r = await fetch('/moments.json')
    const data = await r.json()
    const list = (data.list || []).filter((m) => m.content)
    if (!list.length) return
    const mock = localMoments.filter((m) => m.mock)
    momentsState.value = [...mock, ...list].sort((a, b) =>
      ((b.datetime || b.date) || '').localeCompare((a.datetime || a.date) || ''))
  } catch { /* 兜底本地数据 */ }
}
