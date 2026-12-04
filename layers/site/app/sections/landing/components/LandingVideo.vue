<template>
  <!-- Load the external player only after a click. -->
  <iframe
    v-if="playing"
    ref="player"
    allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
    allowfullscreen
    class="video"
    :src="`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`"
    :title="t('video_title')"></iframe>
  <button
    v-else
    :aria-label="t('video_play')"
    class="video"
    type="button"
    @click="play">
    <span
      aria-hidden="true"
      class="poster">
      <span class="poster-caption">Laraue Boards</span>
      <span class="poster-board">
        <span class="poster-column">
          <small>{{ t('todo') }}</small>
          <strong>WEB-42</strong>
          <span>{{ t('issue') }}</span>
        </span>
        <span class="poster-column">
          <small>{{ t('progress') }}</small>
          <strong>WEB-39</strong>
          <span>{{ t('delivery') }}</span>
        </span>
      </span>
    </span>
    <span class="video-play"><IconPlayerPlayFilled /></span>
  </button>
</template>

<script setup lang="ts">
import { IconPlayerPlayFilled } from '@tabler/icons-vue'
import { nextTick, ref } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'

// The Product Hunt demo on the Laraue YouTube channel, made in laraue-boards-videos.
const videoId = '2_myvbHysJc'

const playing = ref(false)
const player = ref<HTMLIFrameElement>()

const play = async (): Promise<void> => {
  playing.value = true
  await nextTick()
  player.value?.focus()
}

const { t } = useI18n({
  en: {
    delivery: 'Show delivery estimates',
    issue: 'Fix expired coupons',
    progress: 'In progress',
    todo: 'To do',
    video_play: 'Play the video: Laraue Boards in a minute and a half',
    video_title: 'Laraue Boards in a minute and a half',
  },
  ru: {
    delivery: 'Показать сроки доставки',
    issue: 'Исправить проверку промокодов',
    progress: 'В работе',
    todo: 'К работе',
    video_play: 'Смотреть видео: Laraue Boards за полторы минуты',
    video_title: 'Laraue Boards за полторы минуты',
  },
})
</script>

<style scoped>
/* The poster and, once pressed, the player take the same 16:9 box. */
.video {
  aspect-ratio: 16 / 9;
  background: var(--color-soft);
  border: 1px solid var(--color-border-surface);
  border-radius: 20px;
  display: block;
  overflow: hidden;
  padding: 0;
  position: relative;
  width: 100%;
}

button.video {
  cursor: pointer;
}

button.video:focus-visible {
  border-color: var(--color-focus);
  outline: none;
}

.poster {
  background: linear-gradient(130deg, #adc9e6, #d9e7fa 58%, #edf0fa);
  color: #20354e;
  display: grid;
  gap: 8px;
  height: 100%;
  overflow: hidden;
  padding: 5% 8%;
  text-align: start;
}

.poster-caption {
  font-size: clamp(1rem, 2vw, 1.55rem);
  font-weight: 700;
}

.poster-board {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  transform: rotate(-3deg);
}

.poster-column {
  align-content: start;
  background: #fff;
  border-radius: 9px;
  display: grid;
  font-size: 0.9rem;
  gap: 6px;
  padding: 12px;
}

.poster-column small {
  border-bottom: 2px solid #a8bcdc;
  padding-bottom: 6px;
}

.video-play {
  align-items: center;
  background: var(--color-accent);
  border-radius: var(--radius-card);
  color: var(--color-on-action);
  display: flex;
  height: 4rem;
  inset: 0;
  justify-content: center;
  margin: auto;
  position: absolute;
  transition: background 120ms ease;
  width: 5.75rem;
}

button.video:hover .video-play,
button.video:focus-visible .video-play {
  background: var(--color-accent-hover);
}

.video-play svg {
  height: 2.25rem;
  width: 2.25rem;
}
</style>
