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
    Tag: 'Tag',
    Flag: 'Flag',
    PriorityUp: 'Priority',
    Warning: 'Warning',
    Bug: 'Bug',
    Checklist: 'Checklist',
    Category: 'Category',
    Stack: 'Layers',
    Puzzle: 'Puzzle',
    Box: 'Box',
    Folder: 'Folder',
    Compass: 'Compass',
    MapPin: 'Location',
    Cloud: 'Cloud',
    Devices: 'Devices',
    Code: 'Code',
    Branch: 'Branch',
    Versions: 'Versions',
    Calendar: 'Calendar',
    Clock: 'Clock',
    Hourglass: 'Hourglass',
    Ruler: 'Ruler',
    Gauge: 'Gauge',
    Target: 'Target',
    Rocket: 'Rocket',
    Bulb: 'Light bulb',
    Star: 'Star',
    Shield: 'Shield',
    Users: 'People',
    User: 'Person',
    Message: 'Message',
    Link: 'Link',
    Language: 'Language',
    Coin: 'Coin',
    ChartBar: 'Chart',
    Briefcase: 'Briefcase',
    Palette: 'Palette',
    Flask: 'Flask',
    Tool: 'Wrench',
    Bolt: 'Bolt',
    Progress: 'Progress',
    Heart: 'Heart',
  },
  ru: {
    Tag: 'Тег',
    Flag: 'Флажок',
    PriorityUp: 'Приоритет',
    Warning: 'Предупреждение',
    Bug: 'Баг',
    Checklist: 'Чек-лист',
    Category: 'Категория',
    Stack: 'Слои',
    Puzzle: 'Пазл',
    Box: 'Коробка',
    Folder: 'Папка',
    Compass: 'Компас',
    MapPin: 'Место',
    Cloud: 'Облако',
    Devices: 'Устройства',
    Code: 'Код',
    Branch: 'Ветка',
    Versions: 'Версии',
    Calendar: 'Календарь',
    Clock: 'Часы',
    Hourglass: 'Песочные часы',
    Ruler: 'Линейка',
    Gauge: 'Датчик',
    Target: 'Цель',
    Rocket: 'Ракета',
    Bulb: 'Лампочка',
    Star: 'Звезда',
    Shield: 'Щит',
    Users: 'Люди',
    User: 'Человек',
    Message: 'Сообщение',
    Link: 'Ссылка',
    Language: 'Язык',
    Coin: 'Монета',
    ChartBar: 'График',
    Briefcase: 'Портфель',
    Palette: 'Палитра',
    Flask: 'Колба',
    Tool: 'Гаечный ключ',
    Bolt: 'Молния',
    Progress: 'Прогресс',
    Heart: 'Сердце',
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
