<template>
  <div class="slider-captcha">
    <div class="captcha-header">
      <span class="captcha-title">请完成安全验证</span>
      <van-icon
        name="cross"
        class="captcha-close"
        @click="handleClose"
      />
    </div>

    <div class="captcha-body">
      <div class="captcha-image" ref="imageRef">
        <div class="captcha-bg">
          <div class="puzzle-piece" :style="puzzleStyle"></div>
          <div class="puzzle-slot" :style="slotStyle"></div>
        </div>
      </div>

      <div class="slider-track" ref="trackRef">
        <div class="slider-progress" :style="{ width: `${sliderPosition}px` }"></div>
        <div
          class="slider-handle"
          :class="{ 'is-success': isSuccess, 'is-error': isError }"
          :style="{ left: `${sliderPosition}px` }"
          @mousedown="handleMouseDown"
          @touchstart="handleTouchStart"
        >
          <van-icon :name="handleIcon" />
        </div>
        <span class="slider-tip" v-if="!isDragging && !isSuccess">
          {{ tipText }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const emit = defineEmits<{
  success: []
  close: []
}>()

// 状态
const sliderPosition = ref(0)
const isDragging = ref(false)
const isSuccess = ref(false)
const isError = ref(false)
const startX = ref(0)
const trackRef = ref<HTMLElement | null>(null)
const imageRef = ref<HTMLElement | null>(null)

// 目标位置（随机生成）
const targetPosition = ref(0)
const tolerance = 15 // 容差范围，增加到15px

onMounted(() => {
  // 等待DOM渲染完成后计算位置
  setTimeout(() => {
    const imageWidth = imageRef.value?.offsetWidth || 300

    // 目标位置应该在合理范围内（这是卡槽在图片中的位置）
    const minPos = 100  // 最小位置，给拼图块留出空间
    const maxPos = imageWidth - 100 // 最大位置，避免卡槽太靠右

    // 随机生成卡槽位置
    targetPosition.value = Math.floor(minPos + Math.random() * (maxPos - minPos))

    console.log('初始化位置:', { imageWidth, slotPosition: targetPosition.value })
  }, 100)
})

// 计算属性
const puzzleStyle = computed(() => ({
  left: `${20 + sliderPosition.value}px`  // 初始位置20px + 滑动距离
}))

const slotStyle = computed(() => ({
  left: `${targetPosition.value}px`  // 卡槽的绝对位置
}))

const handleIcon = computed(() => {
  if (isSuccess.value) return 'success'
  if (isError.value) return 'cross'
  return 'arrow'
})

const tipText = computed(() => {
  if (isError.value) return '验证失败，请重试'
  return '向右滑动完成验证'
})

// 事件处理
function handleMouseDown(e: MouseEvent) {
  if (isSuccess.value) return
  startDrag(e.clientX)
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

function handleTouchStart(e: TouchEvent) {
  if (isSuccess.value) return
  startDrag(e.touches[0].clientX)
  document.addEventListener('touchmove', handleTouchMove)
  document.addEventListener('touchend', handleTouchEnd)
}

function startDrag(x: number) {
  isDragging.value = true
  isError.value = false
  startX.value = x - sliderPosition.value
}

function handleMouseMove(e: MouseEvent) {
  if (!isDragging.value) return
  updatePosition(e.clientX)
}

function handleTouchMove(e: TouchEvent) {
  if (!isDragging.value) return
  updatePosition(e.touches[0].clientX)
}

function updatePosition(clientX: number) {
  const trackWidth = trackRef.value?.offsetWidth || 280
  const maxPosition = trackWidth - 40 // 滑块宽度

  let newPosition = clientX - startX.value
  newPosition = Math.max(0, Math.min(newPosition, maxPosition))
  sliderPosition.value = newPosition
}

function handleMouseUp() {
  endDrag()
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

function handleTouchEnd() {
  endDrag()
  document.removeEventListener('touchmove', handleTouchMove)
  document.removeEventListener('touchend', handleTouchEnd)
}

function endDrag() {
  if (!isDragging.value) return
  isDragging.value = false

  // 验证位置：拼图块当前位置(20px + 移动距离) 应该等于卡槽位置
  const puzzleCurrentPos = 20 + sliderPosition.value  // 拼图块当前实际位置
  const slotPos = targetPosition.value                 // 卡槽位置
  const diff = Math.abs(puzzleCurrentPos - slotPos)

  console.log('验证位置:', {
    sliderPosition: sliderPosition.value,
    puzzleCurrentPos,
    slotPos,
    diff,
    tolerance,
    success: diff <= tolerance
  })

  if (diff <= tolerance) {
    isSuccess.value = true
    setTimeout(() => {
      emit('success')
    }, 500)
  } else {
    isError.value = true
    setTimeout(() => {
      sliderPosition.value = 0
      isError.value = false
    }, 800)
  }
}

function handleClose() {
  emit('close')
}

onUnmounted(() => {
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  document.removeEventListener('touchmove', handleTouchMove)
  document.removeEventListener('touchend', handleTouchEnd)
})
</script>

<style lang="scss" scoped>
.slider-captcha {
  background: $card-bg;
  border-radius: $radius-lg;
  overflow: hidden;
  box-shadow: $shadow-lg;
}

.captcha-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-md;
  border-bottom: 1px solid $border-color;
  background: #FAFBFC;
}

.captcha-title {
  font-size: $font-size-md;
  font-weight: 500;
  color: $text-primary;
}

.captcha-close {
  font-size: 20px;
  color: $text-secondary;
  cursor: pointer;
  padding: $spacing-xs;
  border-radius: $radius-sm;
  transition: all $transition-fast;

  &:hover {
    background: $bg-hover;
    color: $text-primary;
  }

  &:active {
    opacity: 0.7;
    transform: scale(0.95);
  }
}

.captcha-body {
  padding: $spacing-md;
}

.captcha-image {
  width: 100%;
  height: 140px;
  margin-bottom: $spacing-md;
  border-radius: $radius-md;
  overflow: hidden;
}

.captcha-bg {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #3498DB 0%, #2E86DE 50%, #1E6FBF 100%);
  position: relative;

  // 添加一些装饰元素
  &::before {
    content: '';
    position: absolute;
    top: 20%;
    right: 20%;
    width: 60px;
    height: 60px;
    background: rgba(255, 255, 255, 0.12);
    border-radius: 50%;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: 10%;
    left: 10%;
    width: 40px;
    height: 40px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: $radius-sm;
    transform: rotate(45deg);
  }
}

.puzzle-piece {
  position: absolute;
  top: 50%;
  left: 20px;
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: $radius-sm;
  margin-top: -22px;  // 使用 margin 代替 transform 来垂直居中
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: left 0.05s linear;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 20px;
    height: 20px;
    background: linear-gradient(135deg, #3498DB 0%, #2E86DE 100%);
    border-radius: 50%;
    transform: translate(-50%, -50%);
  }
}

.puzzle-slot {
  position: absolute;
  top: 50%;
  width: 44px;
  height: 44px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: $radius-sm;
  margin-top: -22px;  // 使用 margin 代替 transform 来垂直居中
  border: 2px dashed rgba(255, 255, 255, 0.5);
}

.slider-track {
  position: relative;
  height: 44px;
  background: #F0F2F5;
  border-radius: 22px;
  border: 1px solid $border-color;
}

.slider-progress {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: linear-gradient(90deg, #E8F5E9 0%, #C8E6C9 100%);
  border-radius: 22px 0 0 22px;
  transition: width 0.05s linear;
}

.slider-handle {
  position: absolute;
  top: 2px;
  width: 40px;
  height: 40px;
  background: $card-bg;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  transition: background-color $transition-fast, box-shadow $transition-fast;
  user-select: none;
  touch-action: none;

  &:active {
    cursor: grabbing;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }

  &.is-success {
    background: $success-color;
    color: white;
  }

  &.is-error {
    background: $danger-color;
    color: white;
  }

  .van-icon {
    font-size: 18px;
    color: $primary-color;
  }

  &.is-success .van-icon,
  &.is-error .van-icon {
    color: white;
  }
}

.slider-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: $font-size-sm;
  color: $text-secondary;
  white-space: nowrap;
  pointer-events: none;
}
</style>
