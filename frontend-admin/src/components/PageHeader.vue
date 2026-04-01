<template>
  <header class="page-header">
    <div class="header-content">
      <div class="header-icon">
        <slot name="icon">
          <van-icon :name="icon" />
        </slot>
      </div>
      <h1 class="header-title">{{ title }}</h1>
      <p class="header-subtitle" v-if="subtitle">{{ subtitle }}</p>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  icon?: string
}>()
</script>

<style lang="scss" scoped>
.page-header {
  padding: $spacing-xl $spacing-md;
  text-align: center;
  background: transparent;
}

.header-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $spacing-sm;
}

.header-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, $primary-color 0%, $primary-light 100%);
  border-radius: $radius-xl;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: $spacing-sm;
  box-shadow: $shadow-lg, 0 4px 16px rgba($primary-color, 0.25);
  transition: transform $transition-normal, box-shadow $transition-normal;

  &:hover {
    transform: translateY(-2px);
    box-shadow: $shadow-xl, 0 6px 20px rgba($primary-color, 0.3);
  }

  :deep(.van-icon) {
    font-size: 32px;
    color: white;
  }
}

.header-title {
  font-size: $font-size-h2;
  font-weight: $font-weight-semibold;
  color: $text-primary;
  margin: 0;
  line-height: $line-height-tight;
}

.header-subtitle {
  font-size: $font-size-sm;
  color: $text-secondary;
  line-height: $line-height-normal;
  margin: 0;
  max-width: 280px;
}
</style>
