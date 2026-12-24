<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { lang } from '../../i18n.js'

// giscus 评论：说说/留言/文章三类用不同 Discussion 分类 + term 前缀区分
// 说说: Moments + moment-<term>；留言: Guestbook + guestbook；文章: Posts + post-<slug>
const props = defineProps({
  term: { type: String, required: true },
  category: { type: String, default: 'Guestbook' },
  categoryId: { type: String, default: 'DIC_kwDOWeS78c4DOOgk' }
})
const box = ref(null)
const themeUrl = () =>
  'https://code-chenxi.github.io/giscus-' +
  (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light') +
  '.css?v=20261224h'

// 站点自写 emoji 区：giscus 官方 postMessage 只支持 setConfig（主题/语言等），
// 没有注入文本的接口，iframe 又跨域，站点 JS 写不进它的输入框。
// 所以做成紧凑浮层：点选即复制单个 emoji、收起浮层、聚焦评论框，粘贴即成为评论内容。
const EMOJI_CATS = [
  { name: '😀 笑脸', list: '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 👹 👺 🤡 💩 👻 💀 ☠️ 👽 👾 🤖 🎃 😺 😸 😹 😻 😼 😽 🙀 😿 😾'.split(' ') },
  { name: '👋 手势', list: '👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 🫵 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🦾 🦿 🦵 🦶 👂 🦻 👃 🧠 🫀 🫁 🦷 🦴 👀 👁️ 👅 👄 🫦 👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🧏 🙇 🤦 🤷 👮 🕵️ 💂 🥷 👷 🫅 🤴 👸 👳 👲 🧕 🤵 👰 🤰 🤱 👼 🎅 🤶 🦸 🦹 🧙 🧚 🧛 🧜 🧝 🧞 🧟'.split(' ') },
  { name: '❤️ 爱心', list: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ☮️ ✝️ ☪️ 🕉️ ☸️ ✡️ 🔯 🕎 ☯️ ☦️ 🛐 ⛎ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🆔 ⚛️ 🉑 ☢️ ☣️ 📴 📳 🈶 🈚 🈸 🈺 🈷️ ✴️ 🆚 💮 🉐 ㊙️ ㊗️ 🈴 🈵 🈹 🈲 🅰️ 🅱️ 🆎 🆑 🅾️ 🆘 ❌ ⭕ 🛑 ⛔ 📛 🚫 💯 💢 ♨️ 🚷 🚯 🚳 🚱 🔞 📵 🚭 ❗ ❕ ❓ ❔ ‼️ ⁉️ 🔅 🔆 〽️ ⚠️ 🚸 🔱 ⚜️ 🔰 ♻️ ✅ 🈯 💹 ❇️ ✳️ ❎ 🌐 💠 Ⓜ️ 🌀 💤 🏧 🚾 ♿ 🅿️ 🈳 🈂️ 🛂 🛃 🛄 🛅 🚹 🚺 🚼 ⚧️ 🚻 🚮 🎦 📶 🈁 🔣 ℹ️ 🔤 🔡 🔠 🆖 🆗 🆙 🆒 🆕 🆓'.split(' ') },
  { name: '🍔 食物', list: '🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🫑 🌽 🥕 🫒 🧄 🧅 🥔 🍠 🥐 🥯 🍞 🥖 🥨 🧀 🥚 🍳 🧈 🥞 🧇 🥓 🥩 🍗 🍖 🦴 🌭 🍔 🍟 🍕 🫓 🥪 🥙 🧆 🌮 🌯 🫔 🥗 🥘 🫕 🥫 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🦪 🍤 🍙 🍚 🍘 🍥 🥠 🥮 🍢 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🌰 🥜 🍯 🥛 🍼 🫖 ☕ 🍵 🧃 🥤 🧋 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉 🍾 🧊 🥄 🍴 🍽️ 🥣 🥡 🥢 🧂'.split(' ') },
  { name: '⚽ 活动', list: '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸️ 🥌 🎿 ⛷️ 🏂 🪂 🏋️ 🤼 🤸 ⛹️ 🤺 🤾 🏌️ 🏇 🧘 🏄 🏊 🤽 🚣 🧗 🚵 🚴 🏆 🥇 🥈 🥉 🏅 🎖️ 🏵️ 🎗️ 🎫 🎟️ 🎪 🤹 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🪘 🎷 🎺 🪗 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🎰 🧩'.split(' ') },
  { name: '🚗 旅行', list: '🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🦽 🦼 🛴 🚲 🛵 🏍️ 🛺 🚨 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚈 🚂 🚆 🚇 🚊 🚉 ✈️ 🛫 🛬 🛩️ 💺 🛰️ 🚀 🛸 🚁 🛶 ⛵ 🚤 🛥️ 🛳️ ⛴️ 🚢 ⚓ ⛽ 🚧 🚦 🚥 🗺️ 🗿 🗽 🗼 🏰 🏯 🏟️ 🎡 🎢 🎠 ⛲ ⛱️ 🏖️ 🏝️ 🏜️ 🌋 ⛰️ 🏔️ 🗻 🏕️ ⛺ 🏠 🏡 🏘️ 🏚️ 🏗️ 🏭 🏢 🏬 🏣 🏤 🏥 🏦 🏨 🏪 🏫 🏩 💒 🏛️ ⛪ 🕌 🕍 🛕 🕋'.split(' ') },
  { name: '💡 物品', list: '⌚ 📱 📲 💻 ⌨️ 🖥️ 🖨️ 🖱️ 🖲️ 🕹️ 🗜️ 💽 💾 💿 📀 📼 📷 📸 📹 🎥 📽️ 🎞️ 📞 ☎️ 📟 📠 📺 📻 🎙️ 🎚️ 🎛️ 🧭 ⏱️ ⏲️ ⏰ 🕰️ ⌛ ⏳ 📡 🔋 🪫 🔌 💡 🔦 🕯️ 🪔 🧯 🛢️ 💸 💵 💴 💶 💷 🪙 💰 💳 💎 ⚖️ 🪜 🧰 🔧 🔨 ⚒️ 🛠️ ⛏️ 🪚 🔩 ⚙️ 🪤 🧱 ⛓️ 🧲 🔫 💣 🧨 🪓 🔪 🗡️ ⚔️ 🛡️ 🚬 ⚰️ 🪦 ⚱️ 🏺 🔮 📿 🧿 💈 ⚗️ 🔭 🔬 🕳️ 🩹 🩺 💊 💉 🩸 🧬 🦠 🧫 🧪 🌡️ 🧹 🪠 🧺 🧻 🚽 🚰 🚿 🛁 🛀 🧼 🪥 🪒 🧽 🪣 🧴 🛎️ 🔑 🗝️ 🚪 🪑 🛏️ 🛋️ 🪟 🪞 🖼️ 🛍️ 🛒 🎁 🎈 🎏 🎀 🪄 🪅 🎊 🎉 🎎 🏮 🎐 🧧 ✉️ 📩 📨 📧 💌 📥 📤 📦 🏷️ 📪 📫 📬 📭 📮 📯 📜 📃 📄 📑 🧾 📊 📈 📉 🗒️ 🗓️ 📆 📅 🗑️ 📇 🗃️ 🗳️ 🗄️ 📋 📁 📂 🗂️ 🗞️ 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🧷 🔗 📎 🖇️ 📐 📏 🧮 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔍 🔎 🔏 🔐 🔒 🔓'.split(' ') },
  { name: '🌸 自然', list: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🐨 🐯 🦁 🐮 🐷 🐽 🐸 🐵 🙈 🙉 🙊 🐒 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🪱 🐛 🦋 🐌 🐞 🐜 🪰 🪲 🪳 🦟 🦗 🕷️ 🕸️ 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🦬 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐕‍🦺 🐈 🐈‍⬛ 🪶 🐓 🦃 🦤 🦚 🦜 🦢 🦩 🕊️ 🐇 🦝 🦨 🦡 🦫 🦦 🦥 🐁 🐀 🐿️ 🦔 🌵 🎄 🌲 🌳 🌴 🪵 🌱 🌿 ☘️ 🍀 🎍 🪴 🎋 🍃 🍂 🍁 🍄 🐚 🪨 🌾 💐 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌛 🌜 🌚 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔 🌙 🌎 🌍 🌏 🪐 💫 ⭐ 🌟 ✨ ⚡ ☄️ 💥 🔥 🌪️ 🌈 ☀️ 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ ☃️ ⛄ 🌬️ 💨 💧 💦 ☔ ☂️ 🌊 🌫️'.split(' ') }
]
const pickerOpen = ref(false)
const emojiCat = ref(0)
const toast = ref('')
const isEn = computed(() => lang.value === 'en')
let toastTimer = null

async function pick(emoji) {
  pickerOpen.value = false
  let copied = false
  try { await navigator.clipboard.writeText(emoji); copied = true } catch { /* fallback below */ }
  if (!copied) {
    const ta = document.createElement('textarea')
    ta.value = emoji; ta.style.position = 'fixed'; ta.style.opacity = '0'
    document.body.appendChild(ta); ta.select()
    try { copied = document.execCommand('copy') } catch { copied = false }
    ta.remove()
  }
  toast.value = copied
    ? (isEn.value ? `Copied ${emoji} — paste into the comment box` : `已复制 ${emoji}，粘贴到评论框即可`)
    : (isEn.value ? 'Copy failed' : '复制失败')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2600)
  // 聚焦 giscus iframe，粘贴直接落进评论框
  const iframe = box.value?.querySelector('iframe.giscus-frame')
  iframe?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  iframe?.focus()
}

let observer = null
onMounted(() => {
  const s = document.createElement('script')
  s.src = 'https://giscus.app/client.js'
  s.async = true
  s.crossOrigin = 'anonymous'
  const attrs = {
    'data-repo': 'code-chenxi/code-chenxi.github.io',
    'data-repo-id': 'R_kgDOWeS78Q',
    'data-category': props.category,
    'data-category-id': props.categoryId,
    'data-mapping': 'specific',
    'data-term': props.term,
    'data-strict': '0',
    'data-reactions-enabled': '0',
    'data-emit-metadata': '0',
    'data-input-position': 'top',
    'data-theme': themeUrl(),
    'data-lang': lang.value === 'en' ? 'en' : 'zh-CN',
    'data-loading': 'lazy'
  }
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v)
  box.value?.appendChild(s)
  // 站点切换深浅色时同步 giscus iframe 主题，避免深底压深字
  observer = new MutationObserver(() => {
    const iframe = box.value?.querySelector('iframe.giscus-frame')
    iframe?.contentWindow?.postMessage(
      { giscus: { setConfig: { theme: themeUrl() } } },
      'https://giscus.app'
    )
  })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})
onUnmounted(() => {
  observer?.disconnect()
  clearTimeout(toastTimer)
})
</script>

<template>
  <div class="giscus-wrap">
    <div class="emoji-anchor">
      <button type="button" class="emoji-toggle" :aria-expanded="pickerOpen"
        :title="isEn ? 'Insert emoji' : '插入表情'" @click="pickerOpen = !pickerOpen">😀</button>
      <span v-if="toast" class="emoji-toast">{{ toast }}</span>
      <div v-if="pickerOpen" class="emoji-panel">
        <div class="emoji-tabs">
          <button v-for="(c, i) in EMOJI_CATS" :key="c.name" type="button"
            :class="{ active: emojiCat === i }" @click="emojiCat = i">{{ c.name }}</button>
        </div>
        <div class="emoji-grid">
          <button v-for="e in EMOJI_CATS[emojiCat].list" :key="e" type="button" class="emoji-btn" @click="pick(e)">{{ e }}</button>
        </div>
      </div>
    </div>
    <div ref="box" class="giscus-box"></div>
  </div>
</template>

<style scoped>
.giscus-wrap { margin-top: 10px; }
.giscus-box { min-height: 120px; }
.emoji-anchor { position: relative; display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.emoji-toggle {
  width: 36px; height: 36px; border-radius: 50%; cursor: pointer; font-size: 18px; line-height: 1;
  display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid rgba(138, 92, 246, .45);
  background: linear-gradient(135deg, rgba(91, 108, 255, .16), rgba(168, 85, 247, .16) 55%, rgba(255, 154, 98, .2));
  transition: transform .15s, box-shadow .15s;
}
.emoji-toggle:hover { transform: translateY(-1px) scale(1.06); box-shadow: 0 8px 20px rgba(138, 92, 246, .32); }
.emoji-toast {
  font-size: 13px; font-weight: 700; color: #fff; padding: 6px 14px; border-radius: 999px;
  background: linear-gradient(120deg, #5b6cff, #a855f7 60%, #ff9a62);
  box-shadow: 0 10px 24px rgba(168, 85, 247, .4);
  animation: emoji-toast-in .22s ease;
}
@keyframes emoji-toast-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.emoji-panel {
  position: absolute; left: 0; top: calc(100% + 8px); z-index: 30; width: min(420px, 92vw);
  padding: 10px; border-radius: 18px;
  background: linear-gradient(160deg, rgba(255, 255, 255, .96), rgba(255, 247, 237, .96));
  border: 1px solid rgba(138, 92, 246, .35);
  box-shadow: 0 22px 48px rgba(76, 52, 160, .28);
  animation: emoji-toast-in .18s ease;
}
.emoji-tabs { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 8px; }
.emoji-tabs button { border: 1px solid rgba(138,92,246,.35); background: transparent; cursor: pointer; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; color: inherit; }
.emoji-tabs button.active { background: linear-gradient(90deg,#5b6cff,#a855f7,#ff9a62); color: #fff; border-color: transparent; }
.emoji-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 2px; max-height: 300px; overflow-y: auto; }
.emoji-btn {
  border: none; background: transparent; cursor: pointer;
  font-size: 21px; line-height: 1.35; padding: 5px 0; border-radius: 11px;
  transition: background .12s, transform .12s;
}
.emoji-btn:hover { background: rgba(138, 92, 246, .15); transform: scale(1.2); }
:global([data-theme='dark'] .emoji-toggle) { border-color: rgba(167, 139, 250, .55); }
:global([data-theme='dark'] .emoji-panel) {
  background: linear-gradient(160deg, rgba(36, 31, 74, .97), rgba(27, 24, 56, .97)) !important;
  border-color: rgba(167, 139, 250, .45) !important;
  box-shadow: 0 22px 48px rgba(0, 0, 0, .55) !important;
}
:global([data-theme='dark'] .emoji-btn:hover) { background: rgba(167, 139, 250, .22); }
@media (max-width: 640px) {
  .emoji-tabs { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 8px; }
.emoji-tabs button { border: 1px solid rgba(138,92,246,.35); background: transparent; cursor: pointer; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; color: inherit; }
.emoji-tabs button.active { background: linear-gradient(90deg,#5b6cff,#a855f7,#ff9a62); color: #fff; border-color: transparent; }
.emoji-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 2px; max-height: 300px; overflow-y: auto; }
.emoji-btn { font-size: 19px; }
}
</style>
