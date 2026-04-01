import type { VisitorInfo } from '@/types'
import { generateRandomString, formatDate } from '@/utils/validators'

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

// 获取访客信息
export async function getVisitorInfo(visitorId: string): Promise<VisitorInfo> {
  await delay(600)

  const now = new Date()
  const expireDate = new Date(now.getTime() + 24 * 60 * 60 * 1000) // 24小时后过期

  return {
    id: visitorId,
    phone: '',
    visitDate: formatDate(now, 'YYYY-MM-DD HH:mm:ss'),
    expireDate: formatDate(expireDate, 'YYYY-MM-DD HH:mm:ss'),
    qrCode: generateQRCodeContent(visitorId),
    status: 'valid'
  }
}

// 刷新二维码
export async function refreshQRCode(visitorId: string): Promise<string> {
  await delay(500)

  return generateQRCodeContent(visitorId)
}

// 生成二维码内容
function generateQRCodeContent(visitorId: string): string {
  const timestamp = Date.now()
  const random = generateRandomString(8)
  return `VISITOR:${visitorId}:${timestamp}:${random}`
}
