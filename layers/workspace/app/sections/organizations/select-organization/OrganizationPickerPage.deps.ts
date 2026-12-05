import type { TourStateDeps } from '#layers/workspace/app/shared/composables/useTour'

export type OrganizationPickerItem = {
  canLeave: boolean
  color: string
  id: string
  initial: string
  isPersonal: boolean
  key: string
  name: string
}

/** Where entering an organization lands: its "Getting started" board while the user has one there
 * (BRD-398), otherwise its issues. */
export type OrganizationEntry = {
  onboardingBoard?: { boardId: string; spaceKey: string }
}

export type OrganizationPickerPageDeps = {
  leave: (input: { id: string }) => Promise<void>
  select: (input: { organizationId: string }) => Promise<OrganizationEntry>
  tour: TourStateDeps
  view: (input: { signal?: AbortSignal }) => Promise<OrganizationPickerItem[]>
}
