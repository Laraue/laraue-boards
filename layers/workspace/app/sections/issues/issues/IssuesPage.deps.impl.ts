import type { ApiClient } from '#infrastructure/api/client'
import type { components } from '#infrastructure/api/generated'
import { request } from '#infrastructure/api/request'
import { mapAttributeLabels } from '#layers/workspace/app/shared/components/IssueAttributeLabels/IssueAttributeLabels.deps.impl'
import {
  mapIssueFilters,
  mapRawIssueFilters,
} from '#layers/workspace/app/shared/components/IssueFilters/IssueFilters.deps.impl'
import { createIssueListDeps } from '#layers/workspace/app/shared/components/IssueList/IssueList.deps.impl'
import type { IssueListItem } from '#layers/workspace/app/shared/components/IssueList/IssueList.types'
import { issueSourceField } from '#layers/workspace/app/shared/components/IssueSourceIcon/IssueSourceIcon.deps.impl'
import { COLORS } from '#layers/workspace/app/shared/constants/colors'
import type { ReadOrganizationCatalog } from '#layers/workspace/app/shells/organization/AppLayout.deps'

import type { IssueBoardStatus, IssuesPageDeps } from './IssuesPage.deps'

type Schemas = components['schemas']

const mapIssue = (issue: Schemas['SearchIssueDto']): IssueListItem => ({
  assignee: issue.assignee,
  assigneeColor: issue.assigneeColor,
  assigneeId: issue.assigneeId,
  assigneeInitial: issue.assigneeInitial ?? '?',
  attributes: mapAttributeLabels(issue.attributes),
  blocked: issue.isBlocked,
  boardColor: issue.space.color,
  boardId: String(issue.epicId),
  boardName: issue.epic.name,
  canMove: issue.canEdit,
  issueKey: issue.key,
  ...issueSourceField(issue.createdVia, issue.createdByApiKeyName),
  spaceColor: issue.space.color,
  spaceIcon: issue.space.icon,
  spaceKey: issue.spaceKey,
  spaceName: issue.space.name,
  status: issue.status?.name ?? null,
  statusCategory: issue.status?.category,
  statusColor: issue.status?.color ?? COLORS.gray,
  statusId: String(issue.statusId),
  time: issue.time,
  title: issue.title,
})

// The page counts from 1, the API from 0; empty lists and search mean "no filter".
const searchBody = (input: {
  assigneeIds?: string[]
  epicStatuses: IssueBoardStatus[]
  filters: Schemas['SearchRequest']['filters']
  page: number
  search: string
  spaceIds: string[]
  statusCategories: Schemas['StatusCategory'][]
}): Schemas['SearchRequest'] => ({
  assigneeIds: input.assigneeIds?.length ? input.assigneeIds : undefined,
  epicStatuses: input.epicStatuses.length ? input.epicStatuses : undefined,
  filters: input.filters,
  page: input.page - 1,
  perPage: 20,
  searchString: input.search || undefined,
  sorting: { $type: 'property', direction: 'Descending', property: 'CreatedAt' },
  spaceKeys: input.spaceIds.length ? input.spaceIds : undefined,
  statusCategories: input.statusCategories.length ? input.statusCategories : undefined,
})

export const createIssuesPageDeps = (
  client: ApiClient,
  readCatalog: ReadOrganizationCatalog,
): IssuesPageDeps => ({
  issueList: createIssueListDeps(client),

  searchIssues: async (input) => {
    const issues = await request(
      client.POST('/api/issues/search', {
        body: searchBody({ ...input, filters: mapIssueFilters(input.filters) }),
      }),
    )
    return { hasNextPage: issues.hasNextPage, issues: issues.data.map(mapIssue) }
  },

  // One request: the attributes and spaces come from the layout.
  view: async ({ attributeQuery, signal, ...input }) => {
    const { attributes, spaces } = readCatalog()
    const issues = await request(
      client.POST('/api/issues/search', {
        body: searchBody({ ...input, filters: mapRawIssueFilters(attributeQuery, attributes) }),
        signal,
      }),
    )
    return {
      attributes,
      hasNextPage: issues.hasNextPage,
      issues: issues.data.map(mapIssue),
      spaces: spaces.map((space) => ({
        color: space.color,
        icon: space.icon,
        label: space.name,
        value: space.key,
      })),
    }
  },
})
