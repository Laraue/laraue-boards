import type { IssueAttributeField } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.types'
import type { TourStateDeps } from '#layers/workspace/app/shared/composables/useTour'
import type { AppIconName } from '#layers/workspace/app/shared/constants/appIcons'
import type { FeedbackDialogDeps } from '#layers/workspace/app/shells/organization/components/FeedbackDialog/FeedbackDialog.deps'

/** A section of the organization's admin page, each behind its own right. */
export type AdminSection =
  | 'attributes'
  | 'dataMovement'
  | 'general'
  | 'permissions'
  | 'transactions'

export type AppLayoutData = {
  organization: {
    /** The admin sections this user can open, in the admin page's order. The sidebar's Admin link,
     * its tour and the admin page's tabs all follow it; empty, there is no Admin. */
    adminSections: AdminSection[]
    canCreateSpaces: boolean
    color: string
    /** Whether the organization still has the Getting started board sign-up made (BRD-398). */
    hasGettingStartedBoard: boolean
    id: string
    initial: string
    isPersonal: boolean
    name: string
  }
  // The organization's issue attributes, for the pages that filter or fill them in.
  attributes: IssueAttributeField[]
  spaces: Array<{
    color: string
    icon: AppIconName
    key: string
    name: string
  }>
  user: { color: string; initials: string; name: string; tariffName: string }
}

/** The spaces and attributes the layout loaded once for the organization (BRD-301). Pages read
 * them instead of asking the API again; the pages that change them refresh the layout. */
export type OrganizationCatalog = Pick<AppLayoutData, 'attributes' | 'spaces'>

export type ReadOrganizationCatalog = () => OrganizationCatalog

export type AppLayoutProblem =
  | { code: number; kind: 'load-failed' }
  | { kind: 'no-access' }
  | { kind: 'selecting-organization' }
  | { kind: 'signed-out' }
  | { kind: 'unknown-organization' }

// The route wires useSignInRedirect into its API client; the layout waits while it redirects.
export type RoutableProblem = Exclude<
  AppLayoutProblem,
  { kind: 'selecting-organization' } | { kind: 'signed-out' }
>

export type AppLayoutResult =
  | { data: AppLayoutData; status: 'success' }
  | { problem: AppLayoutProblem; status: 'problem' }

export type ViewAppLayout = (input: {
  organizationKey: string
  signal?: AbortSignal
}) => Promise<AppLayoutResult>

/** The user's workspace tours, each saved on its own (BRD-398, useWorkspaceTours). */
export type WorkspaceTourStates = {
  admin: TourStateDeps
  basics: TourStateDeps
  createSpaces: TourStateDeps
}

export type AppLayoutDeps = {
  feedback: FeedbackDialogDeps
  logout: () => Promise<void>
  tours: WorkspaceTourStates
  view: ViewAppLayout
}
