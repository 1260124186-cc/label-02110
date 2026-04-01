import { ref, computed, onUnmounted } from 'vue'

export function useCountdown(initialSeconds = 60) {
  const countdown = ref(0)
  const isCounting = ref(false)
  const expireTime = ref<number>(0)
  let timer: ReturnType<typeof setInterval> | null = null

  const formattedTime = computed(() => {
    if (countdown.value <= 0) return '已过期'
    const hours = Math.floor(countdown.value / 3600)
    const minutes = Math.floor((countdown.value % 3600) / 60)
    const seconds = countdown.value % 60
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  })

  function start(seconds = initialSeconds) {
    if (isCounting.value) return

    expireTime.value = Date.now() + seconds * 1000
    countdown.value = seconds
    isCounting.value = true

    timer = setInterval(() => {
      const now = Date.now()
      countdown.value = Math.max(0, Math.ceil((expireTime.value - now) / 1000))
      if (countdown.value <= 0) {
        stop()
      }
    }, 1000)
  }

  function startByExpireTime(expireDateStr: string) {
    const expireDate = new Date(expireDateStr).getTime()
    const now = Date.now()
    const remainingSeconds = Math.max(0, Math.ceil((expireDate - now) / 1000))
    
    expireTime.value = expireDate
    countdown.value = remainingSeconds
    
    if (remainingSeconds > 0) {
      isCounting.value = true
      timer = setInterval(() => {
        const currentNow = Date.now()
        countdown.value = Math.max(0, Math.ceil((expireTime.value - currentNow) / 1000))
        if (countdown.value <= 0) {
          stop()
        }
      }, 1000)
    } else {
      stop()
    }
  }

  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    countdown.value = 0
    isCounting.value = false
  }

  function reset() {
    stop()
  }

  onUnmounted(() => {
    stop()
  })

  return {
    countdown,
    isCounting,
    formattedTime,
    start,
    startByExpireTime,
    stop,
    reset
  }
}
