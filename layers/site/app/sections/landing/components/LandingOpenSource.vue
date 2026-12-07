<template>
  <section
    aria-labelledby="open-heading"
    class="open">
    <div class="inner">
      <div class="sources">
        <LandingIcon name="code" />
        <h2 id="open-heading">{{ t('os_title') }}</h2>
        <p>{{ t('os_code_desc') }}</p>
        <a :href="githubRepositoryUrl">
          <strong>{{ t('backend_repo') }}</strong>
          <span>C# · PostgreSQL</span>
        </a>
        <a href="https://github.com/Laraue/laraue-boards">
          <strong>{{ t('frontend_repo') }}</strong>
          <span>Vue · TypeScript</span>
        </a>
      </div>
      <article class="journal">
        <span class="masthead">{{ t('os_devlog_title') }}</span>
        <h3>{{ t('story') }}</h3>
        <p>{{ t('os_devlog_desc') }}</p>
        <a :href="devlogUrl">{{ t('os_devlog_cta') }}</a>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { githubRepositoryUrl, laraueWebsiteUrl } from '#layers/core/app/constants/links'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import LandingIcon from './LandingIcon.vue'

const { locale, t } = useI18n({
  en: {
    backend_repo: 'Backend repository',
    frontend_repo: 'Frontend repository',
    os_code_desc:
      'Backend and frontend are both on GitHub. People told us they were not ready to trust private notes to a product they did not know — code you can read is the honest answer to that.',
    os_devlog_cta: 'Read the full story',
    os_devlog_desc:
      'We write down how the product is being built, including what went wrong — the bot that asked too many questions and had to be rolled back, the database decision we got wrong.',
    os_devlog_title: 'Development journal',
    os_title: 'Public code, mistakes included',
    story: 'When the bot asked too many questions',
  },
  ru: {
    backend_repo: 'Репозиторий бэкенда',
    frontend_repo: 'Репозиторий фронтенда',
    os_code_desc:
      'Бэкенд и фронтенд лежат на GitHub. Пользователи говорили, что не готовы доверять личные заметки незнакомому сервису, и код, который можно прочитать, — честный ответ на это.',
    os_devlog_cta: 'Читать полную историю',
    os_devlog_desc:
      'Мы пишем о том, как разрабатывается продукт, в том числе о том, что пошло не так: о боте, который задавал слишком много вопросов и который пришлось откатить, и о решении в базе данных, которое оказалось ошибкой.',
    os_devlog_title: 'Дневник разработки',
    os_title: 'Открытый код — и ошибки тоже',
    story: 'Когда бот задавал слишком много вопросов',
  },
})

const devlogUrl = computed(() =>
  laraueWebsiteUrl(
    locale.value,
    '/blog/articles/building-jira-alternative-solo-why-and-repositories',
  ),
)
</script>

<style scoped>
.open {
  background: var(--color-background);
  color: var(--color-text);
}

.inner {
  align-items: center;
  display: grid;
  gap: clamp(30px, 8vw, 120px);
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.85fr);
  margin: auto;
  max-width: 1360px;
  padding: clamp(64px, 7vw, 108px) clamp(16px, 3vw, 36px);
}

.sources h2 {
  font-size: clamp(2.2rem, 4.4vw, 4.4rem);
  letter-spacing: -0.055em;
  line-height: 1.04;
  margin: 16px 0;
}

.sources p,
.journal p {
  font-size: 1.05rem;
  line-height: 1.6;
  margin-bottom: 26px;
}

.sources p {
  color: var(--color-muted);
}

.sources a {
  align-items: baseline;
  border-top: 1px solid #65738c;
  color: inherit;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  justify-content: space-between;
  padding: 14px 0;
  text-underline-offset: 4px;
}

.sources a span {
  color: var(--color-muted);
  font-size: 0.875rem;
}

.journal {
  background: #fff7e8;
  border-top: 6px solid #e5a460;
  color: #27262a;
  padding: clamp(24px, 4vw, 56px);
}

.masthead {
  border-bottom: 1px solid #bba88c;
  display: block;
  font-weight: 600;
  padding-bottom: 14px;
}

.journal h3 {
  font-size: clamp(1.85rem, 3.3vw, 3.2rem);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.1;
  margin: 24px 0 16px;
}

.journal a {
  color: #533715;
  font-weight: 600;
  text-underline-offset: 4px;
}

@media (width <= 760px) {
  .inner {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
