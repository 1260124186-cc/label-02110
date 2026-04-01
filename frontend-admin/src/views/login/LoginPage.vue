<template>
  <div class="login-page page-container safe-area-bottom">
    <PageHeader
      title="访客登录"
      subtitle="请使用手机号验证登录"
      icon="user-o"
    />

    <main class="login-main">
      <div class="login-card card">
        <van-form @submit="handleSubmit">
          <!-- 手机号输入 -->
          <div class="form-section">
            <van-field
              v-model="form.phone"
              type="tel"
              name="phone"
              label="手机号"
              placeholder="请输入手机号"
              maxlength="11"
              clearable
            >
              <template #left-icon>
                <van-icon name="phone-o" class="field-icon" />
              </template>
            </van-field>
          </div>

          <!-- 验证码输入 -->
          <div class="form-section code-section">
            <van-field
              v-model="form.code"
              type="digit"
              name="code"
              label="验证码"
              placeholder="请输入"
              maxlength="6"
              clearable
              center
            >
              <template #left-icon>
                <van-icon name="shield-o" class="field-icon" />
              </template>
              <template #button>
                <van-button
                  size="mini"
                  type="primary"
                  :disabled="!canSendCode || isCounting"
                  :loading="sendingCode"
                  @click="handleSendCode"
                  class="code-btn"
                >
                  {{ codeButtonText }}
                </van-button>
              </template>
            </van-field>
          </div>

          <!-- 登录按钮 -->
          <div class="login-button-wrapper">
            <van-button
              type="primary"
              block
              round
              size="large"
              native-type="submit"
              :loading="loading"
              class="login-btn"
            >
              登录
            </van-button>
          </div>
        </van-form>
      </div>
    </main>

    <!-- 人机验证弹窗 -->
    <van-popup
      v-model:show="showCaptcha"
      round
      :close-on-click-overlay="false"
      :style="{ width: '90%', maxWidth: '340px' }"
    >
      <SliderCaptcha
        @success="handleCaptchaSuccess"
        @close="showCaptcha = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import SliderCaptcha from '@/components/SliderCaptcha.vue'
import { useUserStore } from '@/stores/user'
import { useCountdown } from '@/composables/useCountdown'
import { sendVerifyCode, login } from '@/api/auth'
import { isValidPhone, isValidCode } from '@/utils/validators'
import { successToast, failToast } from '@/utils/toast'

const router = useRouter()
const userStore = useUserStore()
const { countdown, isCounting, start: startCountdown } = useCountdown(60)

// 表单数据
const form = ref({
  phone: '',
  code: ''
})

// 状态
const loading = ref(false)
const sendingCode = ref(false)
const showCaptcha = ref(false)
const captchaVerified = ref(false)

// 计算属性
const canSendCode = computed(() => isValidPhone(form.value.phone))

const codeButtonText = computed(() => {
  if (isCounting.value) {
    return `${countdown.value}s`
  }
  return '获取验证码'
})

// 发送验证码
async function handleSendCode() {
  if (!canSendCode.value || isCounting.value || sendingCode.value) return

  // 先进行人机验证
  if (!captchaVerified.value) {
    showCaptcha.value = true
    return
  }

  await doSendCode()
}

async function doSendCode() {
  sendingCode.value = true

  try {
    await sendVerifyCode(form.value.phone)
    successToast('验证码已发送')
    startCountdown()
  } catch {
    failToast('发送失败，请重试')
  } finally {
    sendingCode.value = false
  }
}

// 人机验证成功
function handleCaptchaSuccess() {
  captchaVerified.value = true
  showCaptcha.value = false

  // 如果是从登录按钮触发的验证，验证成功后自动提交登录
  if (isValidCode(form.value.code)) {
    // 延迟一下再提交，避免界面闪烁
    setTimeout(() => {
      doLogin()
    }, 300)
  } else {
    // 否则是从获取验证码触发的，自动发送验证码
    doSendCode()
  }
}

// 执行登录
async function doLogin() {
  if (loading.value) return

  loading.value = true

  try {
    const result = await login(form.value)

    userStore.setUser({
      phone: result.phone,
      token: result.token,
      visitorId: result.visitorId
    })

    successToast('登录成功')

    setTimeout(() => {
      router.push('/visitor')
    }, 500)
  } catch (err) {
    failToast((err as Error).message || '登录失败')
  } finally {
    loading.value = false
  }
}

// 提交登录
async function handleSubmit() {
  // 先校验表单
  if (!form.value.phone) {
    failToast('请输入手机号')
    return
  }
  if (!isValidPhone(form.value.phone)) {
    failToast('手机号格式不正确')
    return
  }
  if (!form.value.code) {
    failToast('请输入验证码')
    return
  }
  if (!isValidCode(form.value.code)) {
    failToast('验证码为6位数字')
    return
  }

  if (loading.value) return

  // 如果还没通过人机验证，先弹出验证
  if (!captchaVerified.value) {
    showCaptcha.value = true
    return
  }

  await doLogin()
}
</script>

<style lang="scss" scoped>
.login-page {
  display: flex;
  flex-direction: column;
  background: $bg-gradient;
}

.login-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.login-card {
  background: $bg-card;
  border-radius: $radius-lg;
  box-shadow: $shadow-md;
  border: 1px solid $border-light;
  overflow: hidden;
}

.form-section {
  border-bottom: 1px solid $border-light;

  &:last-of-type {
    border-bottom: none;
  }

  :deep(.van-field) {
    padding: $spacing-md;
    background: $bg-card;

    &::after {
      display: none;
    }
  }

  :deep(.van-field__label) {
    width: 60px;
    color: $text-primary;
    font-weight: $font-weight-medium;
  }

  :deep(.van-field__control) {
    color: $text-primary;

    &::placeholder {
      color: $text-placeholder;
    }

    // 移除自动填充背景色
    &:-webkit-autofill,
    &:-webkit-autofill:hover,
    &:-webkit-autofill:focus,
    &:-webkit-autofill:active {
      -webkit-box-shadow: 0 0 0 30px $bg-card inset !important;
      -webkit-text-fill-color: $text-primary !important;
      background-color: transparent !important;
    }

    // 移除选中文本的背景色
    &::selection {
      background-color: transparent;
      color: $text-primary;
    }

    &::-moz-selection {
      background-color: transparent;
      color: $text-primary;
    }
  }

  &.code-section {
    :deep(.van-field__body) {
      flex-wrap: nowrap;
    }

    :deep(.van-field__value) {
      flex: 1;
      min-width: 0;
    }
  }
}

.field-icon {
  color: $primary-color;
  font-size: 18px;
  margin-right: $spacing-sm;
}

.code-btn {
  min-width: 72px;
  height: 28px;
  font-size: $font-size-xs;
  border-radius: $radius-sm;
  padding: 0 $spacing-sm;
  transition: all $transition-fast;

  &:not(:disabled):hover {
    opacity: 0.9;
  }

  &:not(:disabled):active {
    transform: scale(0.98);
  }
}

.login-button-wrapper {
  padding: $spacing-lg $spacing-md;

  .login-btn {
    height: 48px;
    font-size: $font-size-body;
    font-weight: $font-weight-medium;
    border-radius: $radius-pill;
    box-shadow: 0 4px 12px rgba($primary-color, 0.25);
    transition: all $transition-fast;

    &:not(:disabled):hover {
      box-shadow: 0 6px 16px rgba($primary-color, 0.35);
      transform: translateY(-1px);
    }

    &:not(:disabled):active {
      transform: translateY(0) scale(0.99);
    }
  }
}
</style>
