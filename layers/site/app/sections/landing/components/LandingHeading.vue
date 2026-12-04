<template>
  <div class="heading">
    <h2 class="heading-title">{{ title }}</h2>
    <p
      v-if="postTitle"
      class="heading-sub">
      {{ postTitle }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  postTitle?: string
  title: string
}>()
</script>

<style scoped>
.heading-title {
  font-size: clamp(30px, 3.4vw, 46px);
  font-weight: var(--font-weight-bold);
  letter-spacing: -0.03em;
  line-height: 1.08;
  max-width: 20em;
  text-wrap: balance;
}

.heading-sub {
  color: var(--color-muted);
  font-size: var(--font-size-xl);
  line-height: 1.6;
  margin-top: 18px;
  max-width: 36em;
}

/* The authored line breaks only hold on wide screens; narrow ones wrap naturally. */
@media (width > 900px) {
  .heading-title {
    white-space: pre-line;
  }
}
</style>
