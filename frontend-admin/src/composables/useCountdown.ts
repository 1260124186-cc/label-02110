import { ref, computed, onUnmounted } from 'vue'

export function useCountdown(initialSeconds = 60) {
  const remainingSeconds = ref(0)
  const isCounting = ref(false)
  let timer: ReturnType<typeof setInterval> | null = null

  const countdown = remainingSeconds

  const formattedTime = computed(() => {
    const total = remainingSeconds.value
    if (total <= 0) return '已过期'

    const hours = Math.floor(total / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    const seconds = total % 60

    if (hours > 0) {
      return `${hours}小时${String(minutes).padStart(2, '0')}分${String(seconds).padStart(2, '0')}秒`
    }
    return `${String(minutes).padStart(2, '0')}分${String(seconds).padStart(2, '0')}秒`
  })

  function start(seconds = initialSeconds) {
    if (isCounting.value) return

    remainingSeconds.value = seconds
    isCounting.value = true

    timer = setInterval(() => {
      remainingSeconds.value--
      if (remainingSeconds.value <= 0) {
        stop()
      }
    }, 1000)
  }

  function startByEndTime(endTime: Date | string) {
    stop()

    const end = new Date(endTime)
    updateRemaining(end)

    isCounting.value = true
    timer = setInterval(() => {
      updateRemaining(end)
      if (remainingSeconds.value <= 0) {
        stop()
      }
    }, 1000)
  }

  function updateRemaining(end: Date) {
    const now = new Date()
    remainingSeconds.value = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000))
  }

  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    isCounting.value = false
  }

  onUnmounted(() => {
    stop()
  })

  return {
    countdown,
    remainingSeconds,
    isCounting,
    formattedTime,
    start,
    startByEndTime,
    stop
  }
}
