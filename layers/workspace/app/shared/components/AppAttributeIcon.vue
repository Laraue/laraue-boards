<template>
  <component
    :is="ATTRIBUTE_ICONS[icon]"
    aria-hidden="true" />
</template>

<script setup lang="ts">
import {
  ATTRIBUTE_ICONS,
  type AttributeIconName,
} from '#layers/workspace/app/shared/constants/attributeIcons'

// Attributes such as `style` and `class` fall through to the icon.
defineProps<{ icon: AttributeIconName }>()
</script>
