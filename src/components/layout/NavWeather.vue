<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { t, lang } from '../../i18n.js'

// 天气：先试酷酷API（api.zxki.cn），其接口目前返回 select_city 空数据且无 CORS 头，
// 浏览器直连会被拦，故失败时自动切 Open-Meteo（免 key、支持跨域）保证可用。
// IP：先试酷酷API ipdz/ipdw，同样受 CORS 限制，失败切 ipify/ipapi。
const cities = ['上海', '北京', '广州', '深圳', '杭州', '南京', '成都', '武汉', '西安', '重庆']
const CITY_EN = { '上海': 'Shanghai', '北京': 'Beijing', '广州': 'Guangzhou', '深圳': 'Shenzhen', '杭州': 'Hangzhou', '南京': 'Nanjing', '成都': 'Chengdu', '武汉': 'Wuhan', '西安': "Xi'an", '重庆': 'Chongqing' }
const cityLabel = () => (lang.value === 'en' ? (CITY_EN[city.value] || city.value) : city.value)
const city = ref(localStorage.getItem('blog-weather-city') || '上海')
const custom = ref('')
const days = ref([])
const loading = ref(true)
const failed = ref(false)
const ip = ref('')
const ipLoc = ref('')
const open = ref(false)

const WMO = { 0: ['☀️', '晴', 'Clear'], 1: ['🌤️', '晴间多云', 'Mostly clear'], 2: ['⛅', '多云', 'Partly cloudy'], 3: ['☁️', '阴', 'Overcast'], 45: ['🌫️', '雾', 'Fog'], 48: ['🌫️', '雾凇', 'Rime fog'], 51: ['🌦️', '毛毛雨', 'Drizzle'], 53: ['🌦️', '毛毛雨', 'Drizzle'], 55: ['🌦️', '毛毛雨', 'Drizzle'], 61: ['🌧️', '小雨', 'Light rain'], 63: ['🌧️', '中雨', 'Rain'], 65: ['🌧️', '大雨', 'Heavy rain'], 71: ['🌨️', '小雪', 'Light snow'], 73: ['🌨️', '中雪', 'Snow'], 75: ['❄️', '大雪', 'Heavy snow'], 80: ['🌦️', '阵雨', 'Showers'], 81: ['🌧️', '阵雨', 'Showers'], 82: ['⛈️', '暴雨', 'Violent showers'], 95: ['⛈️', '雷阵雨', 'Thunderstorm'] }
const wmo = (c) => WMO[c] || ['🌡️', '—', '—']

async function fetchJson(url, ms = 6000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    const r = await fetch(url, { signal: ctrl.signal })
    if (!r.ok) throw new Error(r.status)
    return await r.json()
  } finally { clearTimeout(timer) }
}

async function loadWeather(name) {
  loading.value = true
  failed.value = false
  try {
    // 酷酷API 优先
    const zx = await fetchJson(`https://api.zxki.cn/api/tianqi?msg=${encodeURIComponent(name)}&b=1`, 4000)
    if (zx.status === 'success' && zx.weather_forecast?.length) {
      days.value = zx.weather_forecast.slice(0, 3).map((d) => ({ label: d.date, icon: '🌡️', desc: d.weather, temp: d.temperature, extra: d.wind }))
      return
    }
    throw new Error('zxki unavailable')
  } catch (e) { /* 切备用源 */ }
  try {
    const geo = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=zh`)
    const place = geo.results?.[0]
    if (!place) throw new Error('city not found')
    const wx = await fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3`)
    const labels = lang.value === 'en' ? ['Today', 'Tomorrow', 'Day after'] : ['今天', '明天', '后天']
    days.value = wx.daily.time.map((_, i) => {
      const [icon, zh, en] = wmo(wx.daily.weather_code[i])
      return {
        label: labels[i], icon, desc: lang.value === 'en' ? en : zh,
        temp: `${Math.round(wx.daily.temperature_2m_min[i])}～${Math.round(wx.daily.temperature_2m_max[i])}℃`, extra: ''
      }
    })
  } catch (e) {
    failed.value = true
    days.value = []
  } finally { loading.value = false }
}

function pickCity(name) {
  if (!name) return
  city.value = name
  try { localStorage.setItem('blog-weather-city', name) } catch (e) {}
  loadWeather(name)
}

async function loadIp() {
  try {
    const r = await fetch('https://api.zxki.cn/api/ipdz')
    const text = (await r.text()).trim()
    if (/^\d+\.\d+\.\d+\.\d+$/.test(text)) ip.value = text
    else throw new Error('bad ip')
  } catch (e) {
    try { ip.value = (await fetchJson('https://api.ipify.org?format=json')).ip } catch (e2) { return }
  }
  try {
    const r = await fetch(`https://api.zxki.cn/api/ipdw?ip=${ip.value}`)
    const text = (await r.text()).trim()
    if (text && text.length < 60) { ipLoc.value = text; return }
    throw new Error('bad loc')
  } catch (e) {
    try {
      const d = await fetchJson(`https://ipapi.co/${ip.value}/json/`)
      ipLoc.value = [d.region, d.city, d.org].filter(Boolean).join(' ')
    } catch (e2) { /* 定位失败只显示 IP */ }
  }
}

const rootEl = ref(null)
function onDocClick(e) { if (open.value && rootEl.value && !rootEl.value.contains(e.target)) open.value = false }
onMounted(() => { loadWeather(city.value); loadIp(); addEventListener('click', onDocClick) })
onUnmounted(() => removeEventListener('click', onDocClick))
</script>

<template>
  <div ref="rootEl" class="nav-weather">
    <button class="nav-weather__btn" @click="open = !open">
      <span v-if="days.length">{{ days[0].icon }} {{ cityLabel() }} {{ days[0].temp }}</span>
      <span v-else>🌤️ {{ cityLabel() }}</span>
      <i class="nav-caret">▾</i>
    </button>
    <div v-if="open" class="nav-weather__pop">
      <div class="weather-head">
        <span class="weather-title">🌤️ {{ t('weather') }}</span>
        <span class="weather-city-now">📍 {{ cityLabel() }}</span>
      </div>
      <div class="city-grid">
        <button v-for="c in cities" :key="c" class="city-pill" :class="{ active: city === c }" @click="pickCity(c)">{{ c }}</button>
      </div>
      <div class="city-custom">
        <input v-model="custom" :placeholder="t('cityPh')" @keyup.enter="pickCity(custom.trim()); custom = ''" />
        <button @click="pickCity(custom.trim()); custom = ''">{{ t('query') }}</button>
      </div>
      <p v-if="loading" class="weather-tip">{{ t('loading') }}</p>
      <p v-else-if="failed" class="weather-tip">{{ t('weatherFail') }}</p>
      <div v-else class="weather-days">
        <div v-for="d in days" :key="d.label" class="weather-day">
          <span class="weather-day__label">{{ d.label }}</span>
          <span class="weather-day__icon">{{ d.icon }}</span>
          <span class="weather-day__desc">{{ d.desc }}</span>
          <span class="weather-day__temp">{{ d.temp }}</span>
        </div>
      </div>
      <p v-if="ip" class="ip-line">🌐 {{ t('yourIp') }}：{{ ip }}<span v-if="ipLoc"> · {{ ipLoc }}</span></p>
    </div>
  </div>
</template>


<style scoped>
.nav-weather { position: relative; }
.nav-weather__btn { display: flex; align-items: center; gap: 8px; border: 1px solid var(--front-border-light); background: var(--front-card-bg); color: var(--front-text-secondary); border-radius: 20px; padding: 6px 14px; font-size: 13px; cursor: pointer; white-space: nowrap; transition: all .2s; }
.nav-weather__btn:hover { color: var(--brand-primary); border-color: var(--brand-primary); }
.nav-weather__ip { color: var(--front-text-muted); font-size: 12.5px; }
.nav-weather__pop { position: absolute; right: 0; top: calc(100% + 10px); width: 300px; background: var(--front-card-bg); border-radius: 14px; box-shadow: 0 16px 40px rgba(15,23,42,.18); padding: 18px; z-index: 120; animation: nav-pop .18s ease; }
@keyframes nav-pop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
@media (max-width: 900px) { .nav-weather__ip { display: none; } }
@media (max-width: 640px) { .nav-weather { display: none; } }

.weather-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.weather-title { font-size: 15px; font-weight: 600; color: var(--front-text-title); }
.weather-city-now { font-size: 12.5px; color: var(--front-text-muted); }
.city-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; margin: 4px 0 12px; }
.city-pill { border: 1px solid var(--front-border-light); background: var(--front-soft-bg); color: var(--front-text-secondary); border-radius: 9px; padding: 7px 0; font-size: 13px; cursor: pointer; transition: all .18s; }
.city-pill:hover { border-color: var(--brand-primary); color: var(--brand-primary); }
.city-pill.active { background: linear-gradient(120deg,#5b6cff,#8a5cf6); border-color: transparent; color: #fff; font-weight: 700; box-shadow: 0 3px 10px rgba(91,108,255,.35); }
.city-custom { display: flex; gap: 8px; margin-bottom: 12px; }
.city-custom input { flex: 1; min-width: 0; border: 1px solid var(--front-border-light); background: var(--front-soft-bg); color: var(--front-text-body); border-radius: 8px; padding: 6px 10px; font-size: 13px; outline: none; }
.city-custom input:focus { border-color: var(--brand-primary); }
.city-custom button { border: none; background: var(--brand-primary); color: #fff; border-radius: 8px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.weather-tip { font-size: 13px; color: var(--front-text-muted); padding: 8px 0; }
.weather-days { display: flex; flex-direction: column; }
.weather-day { display: flex; align-items: center; gap: 10px; padding: 8px 2px; border-bottom: 1px dashed var(--front-border-light); font-size: 13.5px; }
.weather-day:last-child { border-bottom: none; }
.weather-day__label { width: 44px; color: var(--front-text-muted); flex-shrink: 0; }
.weather-day__icon { font-size: 18px; }
.weather-day__desc { flex: 1; color: var(--front-text-secondary); }
.weather-day__temp { font-weight: 600; color: var(--front-text-title); }
.ip-line { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--front-border-light); font-size: 12.5px; color: var(--front-text-muted); word-break: break-all; }
</style>
