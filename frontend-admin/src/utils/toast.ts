import { showToast, showSuccessToast, showFailToast, showLoadingToast } from 'vant'

// 默认配置
const defaultOptions = {
  duration: 2500,
  forbidClick: false,
  className: 'custom-toast',
  position: 'middle' as const
}

// 封装 Toast 方法
export const toast = (message: string, options = {}) => {
  return showToast({
    message,
    ...defaultOptions,
    ...options
  })
}

export const successToast = (message: string, options = {}) => {
  return showSuccessToast({
    message,
    ...defaultOptions,
    duration: 2000,
    ...options
  })
}

export const failToast = (message: string, options = {}) => {
  return showFailToast({
    message,
    ...defaultOptions,
    duration: 3000,
    ...options
  })
}

export const loadingToast = (message: string, options = {}) => {
  return showLoadingToast({
    message,
    forbidClick: true,
    loadingType: 'spinner',
    className: 'custom-toast',
    duration: 0, // 不自动关闭
    ...options
  })
}

// 快捷方法
export const showSuccess = (message: string) => successToast(message)
export const showError = (message: string) => failToast(message)
export const showInfo = (message: string) => toast(message)
export const showLoading = (message = '加载中...') => loadingToast(message)

// 导出原始方法（保持兼容性）
export { showToast, showSuccessToast, showFailToast, showLoadingToast }
