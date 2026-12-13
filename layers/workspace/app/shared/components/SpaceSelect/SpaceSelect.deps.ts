import type { AppIconName } from '#layers/workspace/app/shared/constants/appIcons'

export type SpaceSelectOption = {
  // Colors the space's icon; without it the icon is muted.
  color?: string
  // The space's icon; the default one when absent.
  icon?: AppIconName
  label: string
  value: string
}

export type SpaceSelectDeps = {
  loadSpaces: (input: {
    organizationId?: string
    signal?: AbortSignal
  }) => Promise<SpaceSelectOption[]>
}
