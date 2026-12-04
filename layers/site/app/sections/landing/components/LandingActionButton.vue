<template>
  <a
    class="btn"
    :class="type"
    :href="link"
    :rel="isExternal ? 'noopener' : undefined"
    :target="isExternal ? '_blank' : undefined">
    {{ title }}
    <IconWorld
      v-if="type === 'site'"
      stroke="2.2" />
    <IconArrowRight
      v-else-if="type === 'start'"
      stroke="2.2" />
    <svg
      v-else
      fill="currentColor"
      height="16"
      viewBox="0 0 24 24"
      width="16">
      <path
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8l-1.68 7.92c-.12.54-.46.67-.93.42l-2.58-1.9-1.24 1.2c-.14.13-.26.25-.52.25l.18-2.6 4.74-4.28c.2-.18-.05-.28-.32-.1L7.36 14.5l-2.52-.79c-.55-.17-.56-.55.11-.81l9.86-3.8c.46-.17.86.11.83.7z" />
    </svg>
  </a>
</template>

<script setup lang="ts">
import { IconArrowRight, IconWorld } from '@tabler/icons-vue'
import { computed } from 'vue'

const props = defineProps<{
  link: string
  title: string
  // `start` looks like `site` with an arrow, for a call to action that opens the app at a given page.
  type: 'site' | 'start' | 'telegram'
}>()

const isExternal = computed(() => props.link.startsWith('http'))
</script>

<style scoped>
.btn {
  align-items: center;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  display: inline-flex;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  gap: 10px;
  height: 48px;
  padding: 0 22px;
  text-decoration: none;
  transition:
    background var(--duration-base),
    border-color var(--duration-base);
}

.btn svg {
  height: 18px;
  width: 18px;
}

.btn:focus-visible {
  box-shadow: inset 0 0 0 2px var(--color-on-action);
  outline: 1px solid var(--color-focus);
  outline-offset: -1px;
}

.btn.site,
.btn.start {
  background: var(--btn-site-bg, var(--color-action));
  color: var(--btn-site-color, var(--color-on-action));
}

.btn.site:hover,
.btn.start:hover {
  background: var(--btn-site-hover, var(--color-action-hover));
}

.btn.telegram {
  background: var(--btn-alt-bg, var(--color-surface));
  border-color: var(--btn-alt-border, var(--color-border));
  color: var(--btn-alt-color, var(--color-text));
}

.btn.telegram:hover {
  border-color: var(--btn-alt-hover, var(--color-border-hover));
}
</style>
