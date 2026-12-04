<template>
  <div
    class="telegram"
    :class="{ campaign: artwork }">
    <header>
      <IconChevronLeft />
      <span
        aria-hidden="true"
        class="avatar">
        <IconMountain v-if="artwork" />
        <template v-else>W</template>
      </span>
      <strong>
        {{ t(artwork ? 'campaign' : 'team') }}
        <small>{{ t(artwork ? 'campaignMembers' : 'members') }}</small>
      </strong>
      <IconDotsVertical />
    </header>
    <div class="messages">
      <template v-if="mode === 'link'">
        <div class="bubble outgoing">
          <code>/link</code>
          <time>
            10:24
            <IconChecks aria-hidden="true" />
          </time>
        </div>
        <div class="bubble incoming">
          <b>Message Board</b>
          <p>{{ t('linked') }}</p>
          <strong>{{ t('destination') }}</strong>
          <p>{{ t('manual') }}</p>
        </div>
      </template>
      <template v-else>
        <div class="bubble incoming">
          <b>{{ t('maya') }}</b>
          <img
            v-if="artwork"
            :alt="t('artworkAlt')"
            class="artwork"
            height="480"
            loading="lazy"
            :src="boardsImageUrl('mountain.avif')"
            width="720" />
          <CheckoutPreview v-else />
          <p>
            {{ caption }}
            <time>10:24</time>
          </p>
        </div>
        <div class="bubble outgoing">
          <blockquote>
            <b>{{ t('maya') }}</b>
            {{ caption }}
          </blockquote>
          <code>/save</code>
          {{ issueTitle }}
          <time>
            10:25
            <IconChecks aria-hidden="true" />
          </time>
        </div>
        <div
          v-if="artwork || mode === 'receipt'"
          class="bot-reply">
          <div class="bubble incoming">
            <b>Message Board</b>
            <strong>{{ artwork ? 'DES-18' : 'WEB-42' }} · Acme Studio</strong>
            <p>
              {{ issueTitle }}
              <time>10:25</time>
            </p>
          </div>
          <span class="inline-key">
            <IconLink aria-hidden="true" />
            {{ t('openIssue') }}
          </span>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IconChecks,
  IconChevronLeft,
  IconDotsVertical,
  IconLink,
  IconMountain,
} from '@tabler/icons-vue'
import { computed } from 'vue'

import { boardsImageUrl } from '#layers/core/app/branding/brandIcons'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import CheckoutPreview from './CheckoutPreview.vue'

const props = defineProps<{ mode: 'artwork' | 'link' | 'receipt' | 'save' }>()
const artwork = computed(() => props.mode === 'artwork')
const { t } = useI18n({
  en: {
    artworkAlt: 'Artwork for the campaign poster: blue mountain peaks beneath a red sun.',
    brief: 'Use this for the summer campaign.',
    campaign: 'Summer campaign',
    campaignMembers: '8 members',
    destination: 'Acme Studio › Web Shop › Sprint 12',
    linked: 'This chat is now linked to',
    manual: 'Only messages you reply to with /save become tasks.',
    maya: 'Maya',
    members: '4 members',
    openIssue: 'Open issue',
    posterTask: 'Design the campaign poster',
    report: 'This expired coupon still works.',
    team: 'Web Shop team',
    title: 'Fix expired coupons',
  },
  ru: {
    artworkAlt: 'Иллюстрация для афиши: синие горы под красным солнцем.',
    brief: 'Возьмите её для летней кампании.',
    campaign: 'Летняя кампания',
    campaignMembers: '8 участников',
    destination: 'Acme Studio › Магазин › Спринт 12',
    linked: 'Чат привязан к доске',
    manual: 'В задачи попадают сообщения, на которые вы ответите командой /save.',
    maya: 'Майя',
    members: '4 участника',
    openIssue: 'Открыть карточку',
    posterTask: 'Подготовить афишу',
    report: 'Просроченный промокод всё ещё работает.',
    team: 'Команда магазина',
    title: 'Исправить проверку промокодов',
  },
})
const caption = computed(() => t(artwork.value ? 'brief' : 'report'))
const issueTitle = computed(() => t(artwork.value ? 'posterTask' : 'title'))
</script>

<style scoped>
.telegram {
  background: #dce9dc;
  border-radius: 12px;
  color: #192d32;
  overflow: hidden;
  text-align: start;
  width: 100%;
}

header {
  align-items: center;
  background: #fbfdfc;
  display: flex;
  gap: 9px;
  padding: 8px 12px;
}

header svg {
  color: #4b7493;
  width: 18px;
}

header > svg:last-child {
  margin-inline-start: auto;
}

.avatar {
  background: linear-gradient(150deg, #518fbb, #3965a0);
  border-radius: 50%;
  color: white;
  display: grid;
  flex: 0 0 36px;
  font-weight: 700;
  height: 36px;
  place-items: center;
}
.campaign {
  background: #e7e3f1;
}
.campaign .avatar {
  background: #766199;
}
.campaign .avatar svg {
  color: white;
  width: 24px;
}
.campaign .outgoing {
  background: #f4edff;
}
.campaign blockquote {
  background: #e6dcf2;
  border-color: #9a7cb5;
}
.campaign .messages {
  background-image: radial-gradient(#9288aa38 1px, transparent 1px);
}
.bot-reply {
  justify-self: start;
  max-width: 90%;
}
.bot-reply .bubble {
  max-width: 100%;
}
.inline-key {
  align-items: center;
  background: rgb(30 40 60 / 55%);
  border-radius: 4px 4px 9px 9px;
  color: white;
  display: flex;
  font-size: 0.85rem;
  font-weight: 600;
  gap: 5px;
  justify-content: center;
  margin-top: 2px;
  padding: 6px 12px;
}
.inline-key svg {
  height: 15px;
  width: 15px;
}

small {
  color: #52666f;
  display: block;
  font-size: 0.75rem;
  font-weight: 400;
}

.artwork {
  border-radius: 6px;
  display: block;
  height: auto;
  max-width: 100%;
  width: 240px;
}

.messages {
  background-image: radial-gradient(#86ad9436 1px, transparent 1px);
  background-size: 12px 12px;
  display: grid;
  gap: 6px;
  padding: clamp(10px, 2vw, 18px);
}

.bubble {
  box-shadow: 0 1px 2px #25433322;
  font-size: 0.92rem;
  line-height: 1.35;
  max-width: 90%;
  padding: 7px 10px;
}

.incoming {
  background: #fff;
  border-radius: 11px 11px 11px 3px;
  justify-self: start;
}

.bubble b,
code {
  color: #275f86;
}

.bubble b {
  display: block;
  font-size: 0.84rem;
  margin-bottom: 3px;
}

.bubble p {
  margin: 4px 0 0;
}

.outgoing {
  background: #eaffd9;
  border-radius: 11px 11px 3px;
  justify-self: end;
}

blockquote {
  background: #daefc9;
  border-inline-start: 3px solid #76a965;
  border-radius: 3px;
  font-size: 0.82rem;
  margin: 0 0 5px;
  padding: 3px 7px;
}

time {
  color: #547064;
  font-size: 0.75rem;
  white-space: nowrap;
}

time svg {
  height: 1.15em;
  vertical-align: -0.18em;
  width: 1.15em;
}
</style>
