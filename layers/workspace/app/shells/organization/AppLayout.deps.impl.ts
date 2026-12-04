import type { ApiClient } from '#infrastructure/api/client'
import { isApiError, request } from '#infrastructure/api/request'
import { mapIssueAttributes } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.deps.impl'
import { DEFAULT_COLOR } from '#layers/workspace/app/shared/constants/colors'
import { getOrganizationKey } from '#layers/workspace/app/shared/utils/organizationKey'
import { createFeedbackDialogDeps } from '#layers/workspace/app/shells/organization/components/FeedbackDialog/FeedbackDialog.deps.impl'

import type { AppLayoutDeps, AppLayoutProblem, AppLayoutResult } from './AppLayout.deps'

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
        canCreateSpaces: organization.canCreateSpaces,
        canManage: organization.canManage,
        canManageAttributes: organization.canManageAttributes,
        canMassMove: organization.canMassMove,
        canUpdate: membership.canUpdate,
        canViewBilling: organization.canViewBilling,
        color: organization.color ?? DEFAULT_COLOR,
        id: String(organization.id),
        initial: organization.name[0] ?? '?',
        name: organization.name,
      },
      spaces: spaces.map((space) => ({ color: space.color, key: space.key, name: space.name })),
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
