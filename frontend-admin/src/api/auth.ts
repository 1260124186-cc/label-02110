import type { LoginForm, LoginResponse, SendCodeResponse } from '@/types'
import { generateRandomString } from '@/utils/validators'

/**
 * ============================================
 * ⚠️ MOCK API - 演示模式
 * ============================================
 * 本文件所有接口均为 Mock 实现，无需后端服务
 * 生产环境请替换为真实 API 调用
 * ============================================
 */

// 模拟 API 延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// 模拟发送验证码
export async function sendVerifyCode(phone: string): Promise<SendCodeResponse> {
  await delay(800)

  // 模拟发送成功
  console.log(`[Mock API] 发送验证码到: ${phone}`)

  return {
    success: true,
    message: '验证码已发送'
  }
}

// 模拟登录
export async function login(form: LoginForm): Promise<LoginResponse> {
  await delay(1000)

  // 演示模式：验证码为 123456 即可登录
  if (form.code !== '123456') {
    throw new Error('验证码错误')
  }

  return {
    token: `token_${generateRandomString(32)}`,
    visitorId: `visitor_${generateRandomString(16)}`,
    phone: form.phone
  }
}

// 模拟登出
export async function logout(): Promise<void> {
  await delay(300)
  console.log('[Mock API] 用户登出')
}
