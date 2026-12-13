<template>
  <component
    :is="APP_ICONS[icon]"
    aria-hidden="true" />
</template>

<script setup lang="ts">
import { APP_ICONS, type AppIconName } from '#layers/workspace/app/shared/constants/appIcons'

// Attributes such as `style` and `class` fall through to the icon.
defineProps<{ icon: AppIconName }>()
</script>
