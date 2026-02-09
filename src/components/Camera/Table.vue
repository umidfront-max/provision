<template>
  <a-card class="page-card" title="Kameralar ro‘yxati">
    <div class="toolbar">
      <a-input
        v-model:value="search"
        allowClear
        placeholder="Qidirish: nom / location / model..."
        class="search"
      />
      <div class="toolbar-right">
        <a-button @click="refresh" :loading="loading">Yangilash</a-button>
      </div>
    </div>

    <a-spin :spinning="loading">
      <div v-if="filteredCameras?.length" class="grid">
        <a-card
          v-for="cam in filteredCameras"
          :key="cam.id"
          class="cam-card"
          :bodyStyle="{ padding: '12px' }"
        >
          <div class="preview">
            <img v-if="getPreviewSrc(cam)" :src="getPreviewSrc(cam)" alt="preview" loading="lazy" />
            <div v-else>
              <span>Preview yo‘q</span>
            </div>

            <div>
              {{ cam.enabled ? 'ON' : 'OFF' }}
            </div>

            <div>
              {{ cam.analyticsOn ? 'Analytics ON' : 'Analytics OFF' }}
            </div>
          </div>

          <div class="title-row">
            <div :title="cam.name">
              {{ cam.name || '—' }}
            </div>

            <a-tooltip :title="cam.id">
              <a-button size="small" @click="copyId(cam.id)">ID</a-button>
            </a-tooltip>
          </div>

          <div class="meta">
            <div><b>Location:</b> {{ cam.location?.name || '—' }}</div>
            <div><b>Model:</b> {{ cam.model || '—' }}</div>
            <div>
              <b>Guruh:</b>
              {{
                cam.cameraGroups
                  ?.map((g) => g?.name)
                  .filter(Boolean)
                  .join(', ') || '—'
              }}
            </div>
          </div>

          <div class="actions">
            <a-button
              size="small"
              type="primary"
              :danger="cam.enabled"
              @click="confirmToggleCamera(cam)"
              :loading="isPending(cam.id, 'camera')"
            >
              {{ cam.enabled ? 'O‘chirish' : 'Yoqish' }}
            </a-button>

            <a-button size="small" @click="doCheck(cam)" :loading="isPending(cam.id, 'check')">
              Tekshir
            </a-button>

            <a-button
              size="small"
              @click="confirmToggleAnalytics(cam)"
              :loading="isPending(cam.id, 'analytics')"
            >
              {{ cam.analyticsOn ? 'Analitika o‘chirish' : 'Analitika yoqish' }}
            </a-button>

            <!-- ✅ LIVE -->
            <a-button size="small" @click="openLive(cam)" :loading="liveLoadingId === cam.id">
              LIVE
            </a-button>

            <a-button size="small" @click="edit(cam)">Redakt</a-button>
          </div>
        </a-card>
      </div>

      <a-empty v-else description="Kameralar topilmadi" />
    </a-spin>

    <!-- ✅ LIVE MODAL -->
    <a-modal
      v-model:open="liveModalOpen"
      title="Live Stream"
      width="980px"
      :destroyOnClose="true"
      :footer="null"
      @cancel="closeLive"
    >
      <div>
        <div
          style="
            display: flex;
            justify-content: space-between;
            gap: 12px;
            align-items: center;
            margin-bottom: 10px;
          "
        >
          <div>
            <b>{{ liveCam?.name || '—' }}</b>
            <span v-if="liveCam?.location?.name"> ({{ liveCam?.location?.name }})</span>
          </div>

          <div style="display: flex; gap: 8px">
            <a-button size="small" @click="restartLive" :loading="liveLoadingId === liveCam?.id">
              Qayta ulash
            </a-button>
            <a-button size="small" danger @click="closeLive">Yopish</a-button>
          </div>
        </div>

        <div>
          <video
            ref="videoRef"
            autoplay
            muted
            playsinline
            controls
            style="width: 100%; height: 520px; background: #000"
          ></video>
          <div v-if="liveStatus" style="margin-top: 8px">
            <a-alert :message="liveStatus" type="info" show-icon />
          </div>
        </div>
      </div>
    </a-modal>
  </a-card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, unref, reactive, nextTick, onBeforeUnmount } from 'vue'
import { message, Modal } from 'ant-design-vue'
import useCamera from '@/services/camera'
import useLocations from '@/services/locations'

type Camera = {
  id: string
  name: string
  location?: { id: string; name: string } | any
  model?: string
  cameraGroups?: any[]
  lastEventImage?: string | null
  enabled: boolean
  analyticsOn: boolean
  status?: string
}

const camerasPinia = useCamera()
const locationsPinia = useLocations()

const search = ref('')
const loading = ref(false)

const pendingMap = reactive<
  Record<string, { camera?: boolean; analytics?: boolean; check?: boolean }>
>({})

function setPending(id: string, key: 'camera' | 'analytics' | 'check', val: boolean) {
  pendingMap[id] = pendingMap[id] || {}
  pendingMap[id][key] = val
}
function isPending(id: string, key: 'camera' | 'analytics' | 'check') {
  return !!pendingMap[id]?.[key]
}

const filteredCameras = computed<Camera[]>(() => {
  const cameras = (unref(camerasPinia.cameras) || []) as Camera[]
  const q = search.value.trim().toLowerCase()
  if (!q) return cameras
  return cameras.filter(
    (c: any) =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.location?.name || '').toLowerCase().includes(q) ||
      (c.model || '').toLowerCase().includes(q),
  )
})

function getPreviewSrc(item: any): string | null {
  let s = item?.lastEventImage
  if (!s || typeof s !== 'string') return null
  s = s.trim()

  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    try {
      s = JSON.parse(s)
    } catch {
      s = s.replace(/^['"]|['"]$/g, '')
    }
  }

  s = s.replace(/\\"/g, '"').replace(/^["']|["']$/g, '')
  const cleaned = s.replace(/\s/g, '')
  if (!cleaned.startsWith('/9j/')) return null
  return `data:image/jpeg;base64,${cleaned}`
}

async function refresh() {
  loading.value = true
  try {
    await locationsPinia.getLocations?.()
    await camerasPinia.getCameras?.()
  } finally {
    loading.value = false
  }
}

function confirmToggleCamera(cam: Camera) {
  const nextState = !cam.enabled
  Modal.confirm({
    title: nextState ? 'Kamerani yoqish?' : 'Kamerani o‘chirish?',
    content: nextState
      ? 'Haqiqatan ham kamerani YOQMOQCHIMISIZ?'
      : 'Haqiqatan ham kamerani O‘CHIRMOQCHIMISIZ?',
    okText: nextState ? 'Yoqish' : 'O‘chirish',
    cancelText: 'Bekor qilish',
    okButtonProps: { danger: !nextState },
    async onOk() {
      setPending(cam.id, 'camera', true)
      try {
        await camerasPinia.setCameraState({ cameraId: cam.id, enabled: nextState })
        cam.enabled = nextState
        message.success(nextState ? 'Kamera yoqildi ✅' : 'Kamera o‘chirildi ✅')
      } catch (e: any) {
        message.error(e?.message || 'Amal bajarilmadi')
        throw e
      } finally {
        setPending(cam.id, 'camera', false)
      }
    },
  })
}

function confirmToggleAnalytics(cam: Camera) {
  const nextState = !cam.analyticsOn
  Modal.confirm({
    title: nextState ? 'Analitikani yoqish?' : 'Analitikani o‘chirish?',
    content: nextState
      ? 'Haqiqatan ham ANALITIKANI YOQMOQCHIMISIZ?'
      : 'Haqiqatan ham ANALITIKANI O‘CHIRMOQCHIMISIZ?',
    okText: nextState ? 'Yoqish' : 'O‘chirish',
    cancelText: 'Bekor qilish',
    okButtonProps: { danger: !nextState },
    async onOk() {
      setPending(cam.id, 'analytics', true)
      try {
        await camerasPinia.setCameraAnalytics({ cameraId: cam.id, analyticsOn: nextState })
        cam.analyticsOn = nextState
        message.success(nextState ? 'Analitika yoqildi ✅' : 'Analitika o‘chirildi ✅')
      } catch (e: any) {
        message.error(e?.message || 'Amal bajarilmadi')
        throw e
      } finally {
        setPending(cam.id, 'analytics', false)
      }
    },
  })
}

async function doCheck(cam: Camera) {
  setPending(cam.id, 'check', true)
  try {
    await camerasPinia.checkCamera({ cameraId: cam.id })
    message.success('Tekshirildi ✅')
  } catch (e: any) {
    message.error(e?.message || 'Tekshirishda xatolik')
  } finally {
    setPending(cam.id, 'check', false)
  }
}

function edit(cam: Camera) {
  message.info(`Edit: ${cam.name || cam.id}`)
}

async function copyId(id: string) {
  try {
    await navigator.clipboard.writeText(id)
    message.success('ID nusxalandi')
  } catch {
    message.error('Nusxalash bo‘lmadi')
  }
}

// =========================
// ✅ LIVE WS PLAYER (AUTO DETECT + SAFE APPEND)
// Token YUBORILMAYDI
// videodata O'ZGARMAYDI
// =========================

const liveModalOpen = ref(false)
const liveCam = ref<Camera | null>(null)
const liveStatus = ref('')
const liveLoadingId = ref<string>('')

const videoRef = ref<HTMLVideoElement | null>(null)

let ws: WebSocket | null = null
let ms: MediaSource | null = null
let sb: SourceBuffer | null = null

let queue: ArrayBuffer[] = []
let appending = false

let detectedType: 'mp4' | 'jpeg' | 'unknown' = 'unknown'
let gotInit = false
let initWaitChunks = 0

const WS_URL = 'ws://192.168.1.59:3001'

// MP4 codec variantlari (serveringiz qaysi profile’da ekanini bilmaganimiz uchun)
const CODEC_CANDIDATES = [
  'video/mp4; codecs="avc1.42E01E"', // baseline
  'video/mp4; codecs="avc1.4D401E"', // main
  'video/mp4; codecs="avc1.64001E"', // high
  'video/mp4; codecs="avc1.42E01E, mp4a.40.2"', // video+audio
  'video/mp4; codecs="avc1.4D401E, mp4a.40.2"',
  'video/mp4; codecs="avc1.64001E, mp4a.40.2"',
]

// SIZNING videodata payloadingiz — o'zgartirmayman (shu holicha yuboriladi)
function buildDocPayload(_cam: Camera) {
  return {
    videodata: {
      id: '3d9cce08-9e80-4cf2-8797-2bd60811588f',
      idQuery: 'e06ad16f-9efe-4373-8f0a-00d5e1b1404e',
      live: true,
      merge_frames: 1,
      with_sound: false,
    },
  }
}

// ---- utils
function u8(buf: ArrayBuffer) {
  return new Uint8Array(buf)
}
function hasAscii(buf: ArrayBuffer, s: string, scanBytes = 2048) {
  const bytes = u8(buf)
  const max = Math.min(bytes.length, scanBytes)
  const needle = Array.from(s).map((c) => c.charCodeAt(0))
  for (let i = 0; i <= max - needle.length; i++) {
    let ok = true
    for (let j = 0; j < needle.length; j++) {
      if (bytes[i + j] !== needle[j]) {
        ok = false
        break
      }
    }
    if (ok) return true
  }
  return false
}
function detectContainer(buf: ArrayBuffer): 'mp4' | 'jpeg' | 'unknown' {
  // JPEG: FF D8 FF
  const b = u8(buf)
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg'

  // MP4: odatda init segmentda 'ftyp' yoki 'moov' bo'ladi
  if (
    hasAscii(buf, 'ftyp') ||
    hasAscii(buf, 'moov') ||
    hasAscii(buf, 'moof') ||
    hasAscii(buf, 'sidx')
  ) {
    return 'mp4'
  }

  return 'unknown'
}

function cleanupLive() {
  try {
    ws?.close()
  } catch {}
  ws = null

  queue = []
  appending = false
  detectedType = 'unknown'
  gotInit = false
  initWaitChunks = 0

  try {
    sb && (sb.onupdateend = null)
  } catch {}
  sb = null

  try {
    ms && (ms.onsourceopen = null)
  } catch {}
  ms = null

  const v = videoRef.value
  if (v) {
    try {
      v.pause()
      // @ts-ignore
      v.src = ''
      v.load()
    } catch {}
  }
}

function pump() {
  if (!sb || appending) return
  if (sb.updating) return
  const chunk = queue.shift()
  if (!chunk) return

  appending = true
  try {
    sb.appendBuffer(chunk)
  } catch (e) {
    queue = []
    appending = false
    liveStatus.value = 'Stream append xatosi. Format/codec mos emas yoki init segment yo‘q.'
  }
}

function tryCreateSourceBuffer(): boolean {
  if (!ms) return false
  for (const mime of CODEC_CANDIDATES) {
    try {
      if (!MediaSource.isTypeSupported(mime)) continue
      sb = ms.addSourceBuffer(mime)
      sb.mode = 'segments'
      sb.onupdateend = () => {
        appending = false
        pump()
      }
      liveStatus.value = `Codec tanlandi: ${mime}`
      return true
    } catch {
      // next
    }
  }
  return false
}

function handleBinary(buf: ArrayBuffer) {
  if (detectedType === 'unknown') {
    detectedType = detectContainer(buf)

    if (detectedType === 'jpeg') {
      // sizda <video> bor, lekin agar aslida JPEG bo'lsa, video bilan chiqmaydi.
      liveStatus.value =
        'Server JPEG frame yuboryapti (MJPEG). Buni <video> emas, <img>/<canvas> bilan chiqarish kerak.'
      return
    }

    if (detectedType === 'mp4') {
      liveStatus.value = 'MP4 fragmentlar kelmoqda. Init segment tekshirilmoqda...'
    } else {
      liveStatus.value = 'Format aniqlanmadi. (MP4/JPEG emas bo‘lishi mumkin)'
    }
  }

  if (detectedType !== 'mp4') return

  // MP4 init segment shart:
  // init: 'ftyp' + 'moov' (kamida bittasi birinchi segmentlarda bo'ladi)
  const isInit = hasAscii(buf, 'ftyp') || hasAscii(buf, 'moov')
  if (isInit) gotInit = true

  // init kelmaguncha append qilmang — aks holda sizdagi xato chiqadi
  if (!gotInit) {
    initWaitChunks++
    // 1-chi ~25 chunk ichida init kelmasa — server muammo deb aytamiz
    if (initWaitChunks > 25) {
      liveStatus.value =
        'Init segment (ftyp/moov) kelmayapti. Brauzer MSE bilan video chiqmaydi. Server init segment yuborishi shart.'
      return
    }
    // init kelguncha bufferda yig'ib turamiz (lekin juda ko'p emas)
    if (queue.length < 30) queue.push(buf)
    return
  }

  // Init bor — endi append qilamiz
  queue.push(buf)
  pump()
}

async function startLive(cam: Camera) {
  liveLoadingId.value = cam.id
  liveStatus.value = 'WebSocket ulanmoqda...'

  await nextTick()
  const v = videoRef.value
  if (!v) {
    liveLoadingId.value = ''
    liveStatus.value = 'Video element topilmadi'
    return
  }

  cleanupLive()

  // MediaSource init
  if (!('MediaSource' in window)) {
    liveLoadingId.value = ''
    liveStatus.value = 'Brauzer MediaSource qo‘llamaydi'
    return
  }

  ms = new MediaSource()
  v.src = URL.createObjectURL(ms)

  ms.onsourceopen = () => {
    if (!ms) return

    // SourceBuffer’ni codec candidates bilan yaratamiz
    const ok = tryCreateSourceBuffer()
    if (!ok) {
      liveStatus.value = 'MSE codec topilmadi. Server format/codec mos emas.'
      liveLoadingId.value = ''
      return
    }

    // WS connect
    ws = new WebSocket(WS_URL)
    ws.binaryType = 'arraybuffer'

    ws.onopen = () => {
      liveStatus.value = 'Ulandi. Videodata yuborildi...'
      // token yuborilmaydi
      ws?.send(JSON.stringify(buildDocPayload(cam)))
      liveLoadingId.value = ''
    }

    ws.onmessage = (ev) => {
      if (typeof ev.data === 'string') {
        // server status text yuborsa ko'rsatamiz
        liveStatus.value = ev.data
        return
      }
      if (ev.data instanceof ArrayBuffer) {
        handleBinary(ev.data)
        return
      }

      // ba'zi serverlar Blob yuborishi mumkin
      if (ev.data instanceof Blob) {
        ev.data
          .arrayBuffer()
          .then(handleBinary)
          .catch(() => {
            liveStatus.value = 'Blob -> ArrayBuffer o‘girishda xatolik'
          })
      }
    }

    ws.onerror = () => {
      liveStatus.value = 'WebSocket xatosi'
    }

    ws.onclose = () => {
      if (liveModalOpen.value) liveStatus.value = 'Ulanish uzildi'
    }
  }
}

async function openLive(cam: Camera) {
  liveCam.value = cam
  liveModalOpen.value = true
  await nextTick()
  await startLive(cam)
}

function closeLive() {
  liveModalOpen.value = false
  liveCam.value = null
  liveStatus.value = ''
  liveLoadingId.value = ''
  cleanupLive()
}

async function restartLive() {
  if (!liveCam.value) return
  await startLive(liveCam.value)
}

onBeforeUnmount(cleanupLive)

onMounted(refresh)
// onBeforeUnmount(() => cleanupLive())
</script>

<style scoped>
.page-card :deep(.ant-card-head-title) {
  font-weight: 800;
}

/* Toolbar */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.search {
  max-width: 460px;
}
.toolbar-right {
  display: flex;
  gap: 8px;
  align-items: center;
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 1200px) {
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 560px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

/* Card */
.cam-card {
  border-radius: 14px;
  overflow: hidden;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
  border: 1px solid #eef0f3;
}
.cam-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.08);
}

/* Preview */
.preview {
  position: relative;
  height: 140px;
  border-radius: 12px;
  overflow: hidden;
  background: #f3f4f6;
}
.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.preview-empty {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  color: #6b7280;
  font-size: 13px;
}

/* Pills */
.status-pill,
.analytics-pill {
  position: absolute;
  top: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 12px;
  letter-spacing: 0.4px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e5e7eb;
}
.status-pill {
  left: 10px;
}
.analytics-pill {
  right: 10px;
}

.status-pill.on,
.analytics-pill.on {
  color: #16a34a;
}

.status-pill.off,
.analytics-pill.off {
  color: #ef4444;
}

/* Title row */
.title-row {
  margin-top: 10px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.cam-title {
  font-weight: 800;
  font-size: 15px;
  line-height: 1.2;
}
.id-btn {
  border-radius: 10px;
}

/* Meta */
.meta {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.meta-row {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 13px;
}
.meta-label {
  color: #6b7280;
  width: 70px;
  flex: 0 0 auto;
}
.meta-value {
  color: #111827;
  min-width: 0;
}

/* Actions */
.actions {
  margin-top: 12px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.actions :deep(.ant-btn) {
  border-radius: 12px;
  height: 34px;
}

.live-btn {
  font-weight: 900;
}

/* Live modal */
.live-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.live-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.live-title {
  font-weight: 900;
  font-size: 14px;
}
.live-sub {
  margin-left: 8px;
  color: #6b7280;
  font-weight: 700;
}
.live-actions {
  display: flex;
  gap: 8px;
}
.live-player {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  background: #0b1220;
  border: 1px solid rgba(255, 255, 255, 0.06);
}
.live-player video {
  width: 100%;
  height: 520px;
  display: block;
  background: #0b1220;
}
.live-status {
  position: absolute;
  left: 12px;
  bottom: 12px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(6px);
}

@media (max-width: 900px) {
  .live-player video {
    height: 360px;
  }
}

/* helpers */
.clamp-1 {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
