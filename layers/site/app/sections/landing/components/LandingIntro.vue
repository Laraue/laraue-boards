<template>
  <section
    aria-labelledby="hero-heading"
    class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <p class="hero-eyebrow">{{ preTitle }}</p>
        <h1
          id="hero-heading"
          class="hero-title">
          {{ title }}
        </h1>
        <p class="hero-sub">{{ postTitle }}</p>
        <div class="hero-actions">
          <slot name="actions" />
        </div>
      </div>
      <div class="hero-visual">
        <slot name="visual" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  postTitle: string
  preTitle: string
  title: string
}>()
</script>

<style scoped>
.hero {
  background: color-mix(in srgb, var(--color-action) 7%, var(--color-background));
  border-bottom: 1px solid var(--color-divider);
  padding: 120px 24px 96px;
  position: relative;
}

.hero-inner {
  align-items: center;
  display: grid;
  gap: 64px;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  margin: 0 auto;
  /* The width of the header and footer (1360px with 24px of padding), so the page lines up with them. */
  max-width: 1312px;
  position: relative;
}

.hero-eyebrow {
  color: var(--color-accent);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  margin-bottom: 14px;
}

.hero-title {
  font-size: clamp(36px, 4.2vw, 60px);
  font-weight: var(--font-weight-bold);
  letter-spacing: -0.035em;
  line-height: 1.04;
  margin-bottom: 24px;
  text-wrap: balance;
}

.hero-sub {
  color: var(--color-muted);
  font-size: var(--font-size-xl);
  line-height: 1.6;
  margin-bottom: 28px;
  max-width: 34em;
}

.hero-actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hero-visual {
  display: flex;
  justify-content: flex-end;
  min-width: 0;
}

@media (width > 900px) {
  .hero-title {
    white-space: pre-line;
  }
}

@media (width <= 1000px) {
  .hero {
    padding: 96px 16px 72px;
  }

  .hero-inner {
    gap: 32px;
    grid-template-columns: minmax(0, 1fr);
  }

  .hero-visual {
    justify-content: center;
  }
}
</style>
