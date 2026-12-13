import type { ApiClient } from '#infrastructure/api/client'
import type { components } from '#infrastructure/api/generated'
import { isApiError, request } from '#infrastructure/api/request'
import { mapIssueAttributes } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.deps.impl'
import type { TourStateDeps, TourStatus } from '#layers/workspace/app/shared/composables/useTour'
import { DEFAULT_COLOR } from '#layers/workspace/app/shared/constants/colors'
import { getOrganizationKey } from '#layers/workspace/app/shared/utils/organizationKey'
import { createFeedbackDialogDeps } from '#layers/workspace/app/shells/organization/components/FeedbackDialog/FeedbackDialog.deps.impl'

import type {
  AdminSection,
  AppLayoutDeps,
  AppLayoutProblem,
  AppLayoutResult,
} from './AppLayout.deps'

type OnboardingId = components['schemas']['OnboardingId']

const loadTourStatus = async (
  client: ApiClient,
  onboardingId: OnboardingId,
): Promise<TourStatus | undefined> => {
  const onboarding = await request(
    client.GET('/api/user/onboarding/{onboardingId}', { params: { path: { onboardingId } } }),
  ).catch(() => undefined)
  const status = onboarding?.status
  return status === 'Completed' ? 'completed' : status === 'Dismissed' ? 'dismissed' : undefined
}

// A tour is optional: a failure to load or save its state never reaches the layout. Whoever saw the
// single workspace tour from before BRD-398 (AppLayoutV1) has seen what each of these shows.
const createTourState = (client: ApiClient, onboardingId: OnboardingId): TourStateDeps => ({
  loadStatus: async () =>
    (await loadTourStatus(client, onboardingId)) ?? (await loadTourStatus(client, 'AppLayoutV1')),
  saveStatus: async (status) => {
    await request(
      client.PUT('/api/user/onboarding/{onboardingId}', {
        body: { status: status === 'completed' ? 'Completed' : 'Dismissed' },
        params: { path: { onboardingId } },
      }),
    ).catch(() => undefined)
  },
})

const toProblem = (status: number): AppLayoutProblem => {
  if (status === 401) {
    return { kind: 'signed-out' }
  }
  if (status === 403) {
    return { kind: 'no-access' }
  }
  return { code: status, kind: 'load-failed' }
}

const loadAppLayout = async (
  client: ApiClient,
  organizationKey: string,
  signal: AbortSignal | undefined,
): Promise<AppLayoutResult> => {
  const [current, organizations] = await Promise.all([
    // No organization selected yet (401/404) is settled below by selecting the one in the url.
    request(client.GET('/api/organizations/current', { signal })).catch((error: unknown) => {
      if (isApiError(error, 401) || isApiError(error, 404)) {
        return undefined
      }
      throw error
    }),
    request(client.GET('/api/organizations', { signal })),
  ])
  const membership = organizations.find((item) => getOrganizationKey(item) === organizationKey)
  if (!membership) {
    return { problem: { kind: 'unknown-organization' }, status: 'problem' }
  }

  let organization = current
  if (!organization || String(organization.id) !== String(membership.id)) {
    // The organization cookie is set by the browser, so the server only reports the switch.
    if (import.meta.server) {
      return { problem: { kind: 'selecting-organization' }, status: 'problem' }
    }
    await request(
      client.POST('/api/organizations/login', {
        body: { organizationId: membership.id },
        parseAs: 'text',
      }),
    )
    organization = await request(client.GET('/api/organizations/current', { signal }))
    if (String(organization.id) !== String(membership.id)) {
      return { problem: { kind: 'unknown-organization' }, status: 'problem' }
    }
  }

  // Asked only once the session is in the organization: without one these answer 401, which
  // the client takes for signing out.
  const [spaces, tariff, attributes] = await Promise.all([
    request(client.GET('/api/spaces', { signal })),
    request(client.GET('/api/billing/tariff', { signal })),
    request(client.GET('/api/organizations/attributes', { signal })),
  ])
  return {
    data: {
      attributes: mapIssueAttributes(attributes),
      organization: {
        adminSections: (
          [
            ['general', membership.canUpdate],
            ['permissions', organization.canManage],
            ['attributes', organization.canManageAttributes],
            ['dataMovement', organization.canMassMove],
            ['transactions', organization.canViewBilling],
          ] satisfies Array<[AdminSection, boolean]>
        )
          .filter(([, allowed]) => allowed)
          .map(([section]) => section),
        canCreateSpaces: organization.canCreateSpaces,
        color: organization.color ?? DEFAULT_COLOR,
        hasGettingStartedBoard: organization.onboardingBoard !== null,
        id: String(organization.id),
        initial: organization.name[0] ?? '?',
        isPersonal: membership.isPersonal,
        name: organization.name,
      },
      spaces: spaces.map((space) => ({
        color: space.color,
        icon: space.icon,
        key: space.key,
        name: space.name,
      })),
      // How the user is shown in this organization.
      user: {
        color: organization.memberProfile.color,
        initials: organization.memberProfile.initials,
        name: organization.memberProfile.displayName,
        tariffName: tariff.name,
      },
    },
    status: 'success',
  }
}

export const createAppLayoutDeps = (client: ApiClient): AppLayoutDeps => ({
  feedback: createFeedbackDialogDeps(client),
  logout: async () => {
    await request(client.POST('/api/user/logout')).catch(() => undefined)
  },
  tours: {
    admin: createTourState(client, 'AdminV1'),
    basics: createTourState(client, 'BasicsV1'),
    createSpaces: createTourState(client, 'CreateSpacesV1'),
  },

  // Every failure is a problem the layout routes to: sign in, no access or a failed load.
  view: async ({ organizationKey, signal }) => {
    try {
      return await loadAppLayout(client, organizationKey, signal)
    } catch (error) {
      if (!isApiError(error)) {
        throw error
      }
      return { problem: toProblem(error.status), status: 'problem' }
    }
  },
})
