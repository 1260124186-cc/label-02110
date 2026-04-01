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
            <span class="info-label">剩余时间</span>
            <span class="info-value" :class="{ 'text-danger': isExpired }">
              <van-icon name="clock-o" class="countdown-icon" />
              {{ formattedTime }}
            </span>
          </div>
          <div class="info-row">
            <span class="info-label">有效期至</span>
            <span class="info-value text-brand">{{ visitorInfo?.expireDate || '-' }}</span>
          </div>
        </div>
      </section>

      <!-- 二维码卡片 -->
      <section class="qrcode-card card">
        <div class="qrcode-wrapper" :class="{ 'is-loading': refreshing, 'is-expired': isExpired }">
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

          <div class="qrcode-expired-overlay" v-if="isExpired">
            <van-icon name="warning-o" size="48" color="#fff" />
            <p>二维码已过期</p>
          </div>
        </div>

        <div class="qrcode-status">
          <van-tag :type="statusTagType" size="medium" round>
            <van-icon :name="statusIcon" class="status-icon" />
            {{ statusText }}
          </van-tag>
        </div>

        <van-button
          type="primary"
          plain
          round
          size="small"
          icon="replay"
          :loading="refreshing"
          :disabled="refreshing && !isExpired"
          @click="handleRefresh"
          class="refresh-btn"
        >
          {{ isExpired ? '重新获取' : '刷新二维码' }}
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
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showDialog } from 'vant'
import QrcodeVue from 'qrcode.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useUserStore } from '@/stores/user'
import { getVisitorInfo, refreshQRCode } from '@/api/visitor'
import { useCountdown } from '@/composables/useCountdown'
import { formatPhone } from '@/utils/validators'
import { successToast, failToast, showLoading } from '@/utils/toast'
import type { VisitorInfo } from '@/types'

const router = useRouter()
const userStore = useUserStore()

// 状态
const visitorInfo = ref<VisitorInfo | null>(null)
const refreshing = ref(false)
const qrcodeSize = ref(200)

// 倒计时
const { remainingSeconds, formattedTime, startByEndTime } = useCountdown()

// 计算属性
const maskedPhone = computed(() => formatPhone(userStore.phone))

const isExpired = computed(() => remainingSeconds.value <= 0)

const statusTagType = computed(() => {
  if (isExpired.value) return 'danger'
  switch (visitorInfo.value?.status) {
    case 'valid': return 'success'
    case 'expired': return 'danger'
    case 'used': return 'warning'
    default: return 'default'
  }
})

const statusIcon = computed(() => {
  if (isExpired.value) return 'clock-o'
  switch (visitorInfo.value?.status) {
    case 'valid': return 'checked'
    case 'expired': return 'clock-o'
    case 'used': return 'passed'
    default: return 'info-o'
  }
})

const statusText = computed(() => {
  if (isExpired.value) return '已过期'
  switch (visitorInfo.value?.status) {
    case 'valid': return '出示中'
    case 'expired': return '已过期'
    case 'used': return '已使用'
    default: return '加载中'
  }
})

// 监听过期，自动更新状态
watch(isExpired, (expired) => {
  if (expired && visitorInfo.value && visitorInfo.value.status === 'valid') {
    visitorInfo.value.status = 'expired'
  }
})

// 加载访客信息
async function loadVisitorInfo() {
  try {
    const info = await getVisitorInfo(userStore.visitorId)
    info.phone = userStore.phone
    visitorInfo.value = info
    startByEndTime(info.expireDate)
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
      startByEndTime(expireDate)
    }

    loadingToast.close()
    successToast('刷新成功')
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

  .countdown-icon {
    margin-right: 4px;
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
  display: flex;
  align-items: center;

  &.text-brand {
    color: $primary-color;
  }

  &.text-danger {
    color: $danger-color;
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

  &.is-expired {
    filter: grayscale(100%);
    opacity: 0.7;
  }

  &:not(.is-expired):hover {
    border-color: $primary-color;
    box-shadow: 0 0 0 4px rgba($primary-color, 0.1);
  }
}

.qrcode-expired-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  border-radius: $radius-lg;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;

  p {
    margin-top: $spacing-sm;
    font-size: $font-size-md;
    font-weight: $font-weight-medium;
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
