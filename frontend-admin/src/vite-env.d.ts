/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

declare module 'qrcode.vue' {
  import type { DefineComponent } from 'vue'
  const QrcodeVue: DefineComponent<{
    value: string
    size?: number
    level?: 'L' | 'M' | 'Q' | 'H'
    renderAs?: 'canvas' | 'svg'
  }>
  export default QrcodeVue
}
