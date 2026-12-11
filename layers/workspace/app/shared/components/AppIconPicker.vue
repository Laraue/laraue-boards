<template>
  <BasePopover class="icon-picker">
    <template #trigger="{ open, toggle }">
      <BaseButton
        v-bind="$attrs"
        :aria-expanded="open"
        aria-haspopup="listbox"
        class="icon-trigger"
        :disabled="disabled"
        @click="toggle">
        <AppAttributeIcon
          :icon="model"
          :style="{ color }" />
        {{ t(model) }}
      </BaseButton>
    </template>
    <template #default="{ close }">
      <div
        class="icon-grid"
        role="listbox">
        <button
          v-for="icon in ATTRIBUTE_ICON_NAMES"
          :key="icon"
          :aria-label="t(icon)"
          :aria-selected="icon === model"
          class="icon-option"
          :class="{ selected: icon === model }"
          role="option"
          type="button"
          @click="select(icon, close)">
          <AppAttributeIcon
            :icon="icon"
            :style="{ color }" />
        </button>
      </div>
    </template>
  </BasePopover>
</template>

<script setup lang="ts">
import { useI18n } from '#layers/core/app/i18n/useI18n'
import BaseButton from '#layers/core/app/ui/components/BaseButton.vue'
import BasePopover from '#layers/core/app/ui/components/BasePopover.vue'
import AppAttributeIcon from '#layers/workspace/app/shared/components/AppAttributeIcon.vue'
import {
  ATTRIBUTE_ICON_NAMES,
  type AttributeIconName,
} from '#layers/workspace/app/shared/constants/attributeIcons'

defineProps<{
  // Tints the icons, so the pick is seen as it will look on a card.
  color?: string
  disabled?: boolean
}>()
defineOptions({ inheritAttrs: false })
const model = defineModel<AttributeIconName>({ required: true })

const { t } = useI18n({
  en: {
    Bolt: 'Bolt',
    Box: 'Box',
    Branch: 'Branch',
    Briefcase: 'Briefcase',
    Bug: 'Bug',
    Bulb: 'Light bulb',
    Calendar: 'Calendar',
    Category: 'Category',
    ChartBar: 'Chart',
    Checklist: 'Checklist',
    Clock: 'Clock',
    Cloud: 'Cloud',
    Code: 'Code',
    Coin: 'Coin',
    Compass: 'Compass',
    Devices: 'Devices',
    Flag: 'Flag',
    Flask: 'Flask',
    Folder: 'Folder',
    Gauge: 'Gauge',
    Heart: 'Heart',
    Hourglass: 'Hourglass',
    Language: 'Language',
    Link: 'Link',
    MapPin: 'Location',
    Message: 'Message',
    Palette: 'Palette',
    PriorityUp: 'Priority',
    Progress: 'Progress',
    Puzzle: 'Puzzle',
    Rocket: 'Rocket',
    Ruler: 'Ruler',
    Shield: 'Shield',
    Stack: 'Layers',
    Star: 'Star',
    Tag: 'Tag',
    Target: 'Target',
    Tool: 'Wrench',
    User: 'Person',
    Users: 'People',
    Versions: 'Versions',
    Warning: 'Warning',
  },
  ru: {
    Bolt: 'Молния',
    Box: 'Коробка',
    Branch: 'Ветка',
    Briefcase: 'Портфель',
    Bug: 'Баг',
    Bulb: 'Лампочка',
    Calendar: 'Календарь',
    Category: 'Категория',
    ChartBar: 'График',
    Checklist: 'Чек-лист',
    Clock: 'Часы',
    Cloud: 'Облако',
    Code: 'Код',
    Coin: 'Монета',
    Compass: 'Компас',
    Devices: 'Устройства',
    Flag: 'Флажок',
    Flask: 'Колба',
    Folder: 'Папка',
    Gauge: 'Датчик',
    Heart: 'Сердце',
    Hourglass: 'Песочные часы',
    Language: 'Язык',
    Link: 'Ссылка',
    MapPin: 'Место',
    Message: 'Сообщение',
    Palette: 'Палитра',
    PriorityUp: 'Приоритет',
    Progress: 'Прогресс',
    Puzzle: 'Пазл',
    Rocket: 'Ракета',
    Ruler: 'Линейка',
    Shield: 'Щит',
    Stack: 'Слои',
    Star: 'Звезда',
    Tag: 'Тег',
    Target: 'Цель',
    Tool: 'Гаечный ключ',
    User: 'Человек',
    Users: 'Люди',
    Versions: 'Версии',
    Warning: 'Предупреждение',
  },
})
const select = (value: AttributeIconName, close: () => void) => {
  model.value = value
  close()
}
</script>

<style scoped>
/* As wide as the icon name; a parent may stretch it, and the trigger follows. */
.icon-picker {
  width: fit-content;
}

.icon-trigger {
  justify-content: flex-start;
  width: 100%;
}

.icon-grid {
  display: grid;
  gap: var(--space-1);
  grid-template-columns: repeat(6, 1fr);
  padding: var(--space-3);
}

.icon-option {
  align-items: center;
  background: transparent;
  border: 2px solid transparent;
  border-radius: var(--radius-small);
  display: flex;
  height: 2rem;
  justify-content: center;
  padding: 0;
  width: 2rem;
}

.icon-option:hover {
  border-color: var(--color-muted);
}

.icon-option.selected {
  border-color: var(--color-text);
}
</style>
