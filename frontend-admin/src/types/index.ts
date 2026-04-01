// 用户信息
export interface UserInfo {
  phone: string
  token: string
  visitorId: string
}

// 登录表单
export interface LoginForm {
  phone: string
  code: string
}

// 访客信息
export interface VisitorInfo {
  id: string
  phone: string
  visitDate: string
  expireDate: string
  qrCode: string
  status: 'valid' | 'expired' | 'used'
}

// API 响应
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

// 验证码响应
export interface SendCodeResponse {
  success: boolean
  message: string
}

// 登录响应
export interface LoginResponse {
  token: string
  visitorId: string
  phone: string
}
