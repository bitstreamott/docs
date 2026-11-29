<script setup lang="ts">
// The admin API reference is rendered by Scalar inside an iframe
// (public/api-reference.html), so its styles never touch the docs theme.
// The iframe reloads when the docs switch between light and dark.
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { isDark } = useData()
const src = computed(() => withBase(`/api-reference.html?theme=${isDark.value ? 'dark' : 'light'}`))
</script>

<template>
  <iframe :key="src" :src="src" class="api-frame" title="Bitstream admin API reference" loading="lazy" />
</template>

<style scoped>
.api-frame {
  display: block;
  width: 100%;
  height: calc(100vh - var(--vp-nav-height) - 24px);
  min-height: 600px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
}
</style>
