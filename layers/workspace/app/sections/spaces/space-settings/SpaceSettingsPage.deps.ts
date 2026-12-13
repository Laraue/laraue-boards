import type {
  AttributeSettingsSave,
  AttributeSettingsView,
} from '#layers/workspace/app/shared/components/AttributeSettings/AttributeSettings.types'
import type { AppIconName } from '#layers/workspace/app/shared/constants/appIcons'

export type SpaceLinkItem = {
  description: string
  id: string
  url: string
}

// A link as edited on the page: without an id until it's saved.
export type SpaceLinkDraft = {
  description: string
  // The saved link's id, only to key its row in the form.
  id?: string
  url: string
}

export type SpaceSettingsPageData = {
  attributeSettings: AttributeSettingsView
  canDelete: boolean
  canUpdate: boolean
  color: string
  description: string
  icon: AppIconName
  links: SpaceLinkItem[]
  name: string
}

export type SaveSpaceSettingsInput = {
  // Null leaves the space's attribute settings as they are.
  attributeSettings: AttributeSettingsSave | null
  color: string
  description: string
  icon: AppIconName
  links: SpaceLinkDraft[]
  name: string
  newKey: string
  oldKey: string
}

export type SpaceSettingsPageDeps = {
  remove: (input: { spaceKey: string }) => Promise<void>
  save: (input: SaveSpaceSettingsInput) => Promise<void>
  view: (input: { signal?: AbortSignal; spaceKey: string }) => Promise<SpaceSettingsPageData>
}
