import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo } from '@/types'

const STORAGE_KEY = 'visitor_user'

export const useUserStore = defineStore('user', () => {
  // 从 localStorage 恢复状态
  const savedUser = localStorage.getItem(STORAGE_KEY)
  const initialUser = savedUser ? JSON.parse(savedUser) : null

  const userInfo = ref<UserInfo | null>(initialUser)

  const isLoggedIn = computed(() => !!userInfo.value?.token)
  const phone = computed(() => userInfo.value?.phone || '')
  const visitorId = computed(() => userInfo.value?.visitorId || '')

  function setUser(info: UserInfo) {
    userInfo.value = info
    localStorage.setItem(STORAGE_KEY, JSON.stringify(info))
  }

  function logout() {
    userInfo.value = null
    localStorage.removeItem(STORAGE_KEY)
  }

  return {
    userInfo,
    isLoggedIn,
    phone,
    visitorId,
    setUser,
    logout
  }
})
