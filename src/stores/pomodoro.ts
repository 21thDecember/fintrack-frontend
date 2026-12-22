import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { ElNotification } from 'element-plus'

export type PomodoroPhase = 'focus' | 'break'

const STORAGE_KEY = 'pomodoro'
const BREAK_MINUTES = 5

// Countdown prefix on the tab title; the router rewrites the rest per route.
const TITLE_PREFIX = /^\d+:\d\d · \w+ — /
const baseTitle = () => document.title.replace(TITLE_PREFIX, '')

const today = () => new Date().toISOString().slice(0, 10)

function beep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    osc.connect(ctx.destination)
    osc.frequency.value = 880
    osc.start()
    osc.stop(ctx.currentTime + 0.4)
  } catch { /* audio unavailable: silent finish is fine */ }
}

// Lives in a store (persisted to localStorage) so the timer survives closing the dialog, navigation and reloads.
export const usePomodoroStore = defineStore('pomodoro', () => {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')

  const phase = ref<PomodoroPhase>(saved.phase ?? 'focus')
  const focusMinutes = ref<number>(saved.focusMinutes ?? 25)
  const running = ref<boolean>(saved.running ?? false)
  const elapsedMs = ref<number>(saved.elapsedMs ?? 0) // time accumulated before the current run
  const startedAt = ref<number>(saved.startedAt ?? 0)
  const countDate = ref<string>(saved.countDate ?? today())
  const completedToday = ref<number>(saved.countDate === today() ? saved.completedToday ?? 0 : 0)
  const pendingLogMinutes = ref<number | null>(saved.pendingLogMinutes ?? null)
  const now = ref(Date.now())
  let tick: number | undefined

  const totalMs = computed(() => (phase.value === 'focus' ? focusMinutes.value || 25 : BREAK_MINUTES) * 60_000)
  // Derived from timestamps, so it stays accurate when the tab is throttled in the background.
  const spentMs = computed(() => elapsedMs.value + (running.value ? now.value - startedAt.value : 0))
  const remainingMs = computed(() => Math.max(0, totalMs.value - spentMs.value))
  const percent = computed(() => Math.min(100, (spentMs.value / totalMs.value) * 100))
  const display = computed(() => {
    const s = Math.ceil(remainingMs.value / 1000)
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  })
  const isIdle = computed(() => !running.value && elapsedMs.value === 0)

  watch(
    [phase, focusMinutes, running, elapsedMs, startedAt, countDate, completedToday, pendingLogMinutes],
    () => localStorage.setItem(STORAGE_KEY, JSON.stringify({
      phase: phase.value,
      focusMinutes: focusMinutes.value,
      running: running.value,
      elapsedMs: elapsedMs.value,
      startedAt: startedAt.value,
      countDate: countDate.value,
      completedToday: completedToday.value,
      pendingLogMinutes: pendingLogMinutes.value
    }))
  )

  function startTicking() {
    clearInterval(tick)
    tick = window.setInterval(() => {
      now.value = Date.now()
      document.title = `${display.value} · ${phase.value === 'focus' ? 'Focus' : 'Break'} — ${baseTitle()}`
      if (remainingMs.value === 0) complete()
    }, 250)
  }

  function stopTicking() {
    clearInterval(tick)
    document.title = baseTitle()
  }

  function start() {
    startedAt.value = Date.now()
    now.value = startedAt.value
    running.value = true
    startTicking()
  }

  function pause() {
    elapsedMs.value = spentMs.value
    running.value = false
    stopTicking()
  }

  function resetClock() {
    stopTicking()
    running.value = false
    elapsedMs.value = 0
  }

  function bumpCount() {
    if (countDate.value !== today()) {
      countDate.value = today()
      completedToday.value = 0
    }
    completedToday.value++
  }

  // Ends the focus phase (early or on time): queue it for logging and roll into a break.
  function finishFocus() {
    const spent = spentMs.value
    resetClock()
    pendingLogMinutes.value = Math.max(1, Math.round(spent / 60_000))
    bumpCount()
    phase.value = 'break'
    start()
  }

  function skipBreak() {
    resetClock()
    phase.value = 'focus'
  }

  function complete() {
    beep()
    if (phase.value === 'focus') {
      finishFocus()
      ElNotification({ title: 'Focus done', message: `Break ${BREAK_MINUTES}m`, type: 'success' })
    } else {
      skipBreak()
      ElNotification({ title: 'Break over', message: 'Ready to focus', type: 'info' })
    }
  }

  function takePendingLog() {
    const mins = pendingLogMinutes.value
    pendingLogMinutes.value = null
    return mins
  }

  if (running.value) {
    now.value = Date.now()
    startTicking()
  }

  return {
    phase, focusMinutes, running, completedToday, pendingLogMinutes,
    remainingMs, percent, display, isIdle,
    start, pause, resetClock, finishFocus, skipBreak, takePendingLog
  }
})
