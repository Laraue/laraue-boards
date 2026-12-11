import {
  IconBolt,
  IconBookmark,
  IconBriefcase,
  IconBug,
  IconBulb,
  IconCalendar,
  IconChartBar,
  IconClock,
  IconCoin,
  IconFlag,
  IconFlame,
  IconFolder,
  IconHash,
  IconHeart,
  IconLink,
  IconMail,
  IconMessage,
  IconRocket,
  IconStar,
  IconTag,
  IconTarget,
  IconTool,
  IconUser,
  IconUsers,
  IconWorld,
} from '@tabler/icons-vue'
import type { Component } from 'vue'

// The names are the API's `AttributeIcon` values, so mapping a response is a plain assignment and
// a value the API adds fails type-checking here until it gets an icon. The order is the picker's.
export const ATTRIBUTE_ICONS = {
  Bolt: IconBolt,
  Bookmark: IconBookmark,
  Briefcase: IconBriefcase,
  Bug: IconBug,
  Bulb: IconBulb,
  Calendar: IconCalendar,
  ChartBar: IconChartBar,
  Clock: IconClock,
  Coin: IconCoin,
  Flag: IconFlag,
  Flame: IconFlame,
  Folder: IconFolder,
  Globe: IconWorld,
  Hash: IconHash,
  Heart: IconHeart,
  Link: IconLink,
  Mail: IconMail,
  Message: IconMessage,
  Rocket: IconRocket,
  Star: IconStar,
  Tag: IconTag,
  Target: IconTarget,
  Tool: IconTool,
  User: IconUser,
  Users: IconUsers,
} as const satisfies Record<string, Component>

export type AttributeIconName = keyof typeof ATTRIBUTE_ICONS

export const ATTRIBUTE_ICON_NAMES = Object.keys(ATTRIBUTE_ICONS) as AttributeIconName[]

// What every attribute had before the icon could be chosen, and what a new one starts with.
export const DEFAULT_ATTRIBUTE_ICON: AttributeIconName = 'Tag'
