<template>
  <div class="visitor-page page-container safe-area-bottom">
    <PageHeader
      title="访客凭证"
      subtitle="请在入口处出示此二维码"
      icon="qr"
    />

    <main class="visitor-main">
      <!-- 用户信息卡片 -->
      <section class="info-card card">
        <h3 class="section-title">访客信息</h3>
        <div class="info-list">
          <div class="info-row">
            <span class="info-label">手机号</span>
            <span class="info-value">{{ maskedPhone }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">访问日期</span>
            <span class="info-value">{{ visitorInfo?.visitDate || '-' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">有效期至</span>
            <span class="info-value text-brand">{{ visitorInfo?.expireDate || '-' }}</span>
          </div>
        </div>
      </section>

      <!-- 二维码卡片 -->
      <section class="qrcode-card card">
        <div class="qrcode-wrapper" :class="{ 'is-loading': refreshing }">
          <QrcodeVue
            v-if="visitorInfo?.qrCode"
            :value="visitorInfo.qrCode"
            :size="qrcodeSize"
            level="M"
            render-as="svg"
          />
          <div class="qrcode-placeholder" v-else>
            <van-loading type="spinner" color="#2E86DE" />
          </div>

          <div class="qrcode-overlay" v-if="refreshing">
            <van-loading type="spinner" color="#fff" />
          </div>
          <div class="qrcode-expired-overlay" v-if="visitorInfo?.status === 'expired'">
            <van-icon name="closed" size="40" color="#fff" />
            <span class="expired-text">二维码已过期</span>
          </div>
        </div>

        <div class="qrcode-status">
          <van-tag :type="statusTagType" size="medium" round>
            <van-icon :name="statusIcon" class="status-icon" />
            {{ statusText }}
          </van-tag>
        </div>

        <div class="countdown-wrapper" v-if="visitorInfo?.status === 'valid'">
          <van-icon name="clock-o" class="countdown-icon" />
          <span class="countdown-text">剩余有效时间：</span>
          <span class="countdown-value">{{ remainingTimeText }}</span>
        </div>

        <van-button
          type="primary"
          plain
          round
          size="small"
          icon="replay"
          :loading="refreshing"
          @click="handleRefresh"
          class="refresh-btn"
        >
          刷新二维码
        </van-button>

        <p class="qrcode-tip">二维码每次刷新后有效期重置</p>
      </section>
    </main>

    <!-- 退出按钮 -->
    <footer class="logout-wrapper">
      <van-button
        type="default"
        block
        round
        @click="handleLogout"
        class="logout-btn"
      >
        退出登录
      </van-button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { showDialog } from 'vant'
import QrcodeVue from 'qrcode.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useUserStore } from '@/stores/user'
import { getVisitorInfo, refreshQRCode } from '@/api/visitor'
import { formatPhone } from '@/utils/validators'
import { successToast, failToast, showLoading } from '@/utils/toast'
import type { VisitorInfo } from '@/types'

const router = useRouter()
const userStore = useUserStore()

// 状态
const visitorInfo = ref<VisitorInfo | null>(null)
const refreshing = ref(false)
const qrcodeSize = ref(200)
const remainingSeconds = ref(0)
let countdownTimer: number | null = null

// 计算属性
const maskedPhone = computed(() => formatPhone(userStore.phone))

const statusTagType = computed(() => {
  switch (visitorInfo.value?.status) {
    case 'valid': return 'success'
    case 'expired': return 'danger'
    case 'used': return 'warning'
    default: return 'default'
  }
})

const statusIcon = computed(() => {
  switch (visitorInfo.value?.status) {
    case 'valid': return 'checked'
    case 'expired': return 'clock-o'
    case 'used': return 'passed'
    default: return 'info-o'
  }
})

const statusText = computed(() => {
  switch (visitorInfo.value?.status) {
    case 'valid': return '出示中'
    case 'expired': return '已过期'
    case 'used': return '已使用'
    default: return '加载中'
  }
})

const remainingTimeText = computed(() => {
  const total = remainingSeconds.value
  if (total <= 0) return '即将过期'

  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60

  if (hours > 0) {
    return `${hours}小时${minutes}分${seconds}秒`
  } else if (minutes > 0) {
    return `${minutes}分${seconds}秒`
  } else {
    return `${seconds}秒`
  }
})

// 启动倒计时
function startCountdown() {
  if (!visitorInfo.value?.expireDate) return

  const expireTime = new Date(visitorInfo.value.expireDate).getTime()
  const now = Date.now()
  remainingSeconds.value = Math.max(0, Math.floor((expireTime - now) / 1000))

  if (countdownTimer) {
    clearInterval(countdownTimer)
  }

  countdownTimer = window.setInterval(() => {
    remainingSeconds.value--

    if (remainingSeconds.value <= 0) {
      stopCountdown()
      if (visitorInfo.value) {
        visitorInfo.value.status = 'expired'
      }
    }
  }, 1000)
}

// 停止倒计时
function stopCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

// 加载访客信息
async function loadVisitorInfo() {
  try {
    const info = await getVisitorInfo(userStore.visitorId)
    info.phone = userStore.phone
    visitorInfo.value = info

    if (info.status === 'valid') {
      startCountdown()
    }
  } catch {
    failToast('加载失败')
  }
}

// 刷新二维码
async function handleRefresh() {
  if (refreshing.value) return

  refreshing.value = true
  const loadingToast = showLoading('刷新中...')

  try {
    const newQrCode = await refreshQRCode(userStore.visitorId)

    if (visitorInfo.value) {
      visitorInfo.value.qrCode = newQrCode
      // 更新有效期
      const now = new Date()
      const expireDate = new Date(now.getTime() + 24 * 60 * 60 * 1000)
      visitorInfo.value.visitDate = formatDateTime(now)
      visitorInfo.value.expireDate = formatDateTime(expireDate)
      visitorInfo.value.status = 'valid'
    }

    loadingToast.close()
    successToast('刷新成功')
    startCountdown()
  } catch {
    loadingToast.close()
    failToast('刷新失败')
  } finally {
    refreshing.value = false
  }
}

// 格式化日期时间
function formatDateTime(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 退出登录
async function handleLogout() {
  try {
    await showDialog({
      title: '提示',
      message: '确定要退出登录吗？',
      showCancelButton: true,
      confirmButtonColor: '#2E86DE'
    })

    userStore.logout()
    successToast('已退出')
    router.push('/login')
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadVisitorInfo()
})

onUnmounted(() => {
  stopCountdown()
})
</script>

<style lang="scss" scoped>
.visitor-page {
  display: flex;
  flex-direction: column;
  background: $bg-gradient;
}

.visitor-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.info-card {
  background: $bg-card;
  border: 1px solid $border-light;
}

.section-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  color: $text-secondary;
  margin-bottom: $spacing-md;
  padding-bottom: $spacing-sm;
  border-bottom: 1px solid $border-light;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: $spacing-xs;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-sm 0;

  &:not(:last-child) {
    border-bottom: 1px dashed $border-light;
  }
}

.info-label {
  font-size: $font-size-sm;
  color: $text-tertiary;
}

.info-value {
  font-size: $font-size-sm;
  color: $text-primary;
  font-weight: $font-weight-medium;

  &.text-brand {
    color: $primary-color;
  }
}

.qrcode-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $spacing-lg;
  background: $bg-card;
  border: 1px solid $border-light;
}

.qrcode-wrapper {
  position: relative;
  padding: $spacing-md;
  background: white;
  border-radius: $radius-lg;
  border: 2px solid $border-color;
  margin-bottom: $spacing-md;
  transition: all $transition-normal;

  &.is-loading {
    opacity: 0.6;
  }

  &:hover {
    border-color: $primary-color;
    box-shadow: 0 0 0 4px rgba($primary-color, 0.1);
  }
}

.qrcode-placeholder {
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $bg-input;
  border-radius: $radius-md;
}

.qrcode-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  border-radius: $radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qrcode-expired-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  border-radius: $radius-lg;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: $spacing-sm;

  .expired-text {
    color: #fff;
    font-size: $font-size-md;
    font-weight: $font-weight-medium;
  }
}

.qrcode-status {
  margin-bottom: $spacing-md;

  .status-icon {
    margin-right: 4px;
  }

  :deep(.van-tag) {
    padding: 4px 12px;
    font-size: $font-size-sm;
  }
}

.countdown-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-bottom: $spacing-md;
  padding: 6px 12px;
  background: linear-gradient(135deg, #FFF7E6 0%, #FFEED8 100%);
  border-radius: 16px;
  border: 1px solid #FFD591;
}

.countdown-icon {
  color: #FF8C00;
  font-size: 14px;
}

.countdown-text {
  font-size: $font-size-xs;
  color: #B36D00;
}

.countdown-value {
  font-size: $font-size-xs;
  color: #E67E00;
  font-weight: $font-weight-semibold;
  font-variant-numeric: tabular-nums;
}

.refresh-btn {
  min-width: 120px;
  transition: all $transition-fast;

  &:not(:disabled):hover {
    transform: translateY(-1px);
    box-shadow: $shadow-sm;
  }

  &:not(:disabled):active {
    transform: translateY(0);
  }
}

.qrcode-tip {
  margin-top: $spacing-md;
  font-size: $font-size-xs;
  color: $text-placeholder;
}

.logout-wrapper {
  padding-top: $spacing-md;
  padding-bottom: $spacing-lg;

  .logout-btn {
    color: $text-secondary;
    border-color: $border-color;
    background: $bg-card;
    transition: all $transition-fast;

    &:hover {
      border-color: $text-secondary;
      background: $bg-hover;
    }

    &:active {
      transform: scale(0.99);
    }
  }
}
</style>
