import type { ApiClient } from '#infrastructure/api/client'
import type { components } from '#infrastructure/api/generated'
import { ApiError, request } from '#infrastructure/api/request'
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

import type { BacklogPageDeps } from './BacklogPage.deps'

const PER_PAGE = 20

const mapIssue = (issue: components['schemas']['SearchIssueDto']): IssueListItem => ({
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
  spaceKey: issue.spaceKey,
  status: issue.status?.name ?? null,
  statusCategory: issue.status?.category,
  statusColor: issue.status?.color ?? COLORS.gray,
  statusId: String(issue.statusId),
  time: issue.time,
  title: issue.title,
})

export const createBacklogPageDeps = (
  client: ApiClient,
  readCatalog: ReadOrganizationCatalog,
): BacklogPageDeps => ({
  issueList: createIssueListDeps(client),

  // The page counts from 1, the API from 0.
  search: async ({ assigneeIds, backlogBoardId, filters, page, search }) => {
    const issues = await request(
      client.POST('/api/issues/search', {
        body: {
          assigneeIds: assigneeIds?.length ? assigneeIds : undefined,
          epicIds: [Number(backlogBoardId)],
          filters: mapIssueFilters(filters),
          page: page - 1,
          perPage: PER_PAGE,
          searchString: search || undefined,
          sorting: { $type: 'property', direction: 'Descending', property: 'CreatedAt' },
        },
      }),
    )
    return { hasNextPage: issues.hasNextPage, issues: issues.data.map(mapIssue) }
  },

  view: async ({ assigneeIds, attributeQuery, page, search, signal, spaceKey }) => {
    const { attributes, spaces } = readCatalog()
    const boards = await request(
      client.GET('/api/spaces/{key}/epics', { params: { path: { key: spaceKey } }, signal }),
    )
    const space = spaces.find((item) => item.key === spaceKey)
    const backlog = boards.find((board) => board.isDefault)
    if (!space || !backlog) {
      throw new ApiError(404)
    }
    // Filters offer every attribute of the organization: kept values of unused ones still match.
    const issues = await request(
      client.POST('/api/issues/search', {
        body: {
          assigneeIds: assigneeIds?.length ? assigneeIds : undefined,
          epicIds: [backlog.id],
          filters: mapRawIssueFilters(attributeQuery, attributes),
          page: page - 1,
          perPage: PER_PAGE,
          searchString: search || undefined,
          sorting: { $type: 'property', direction: 'Descending', property: 'CreatedAt' },
        },
        signal,
      }),
    )
    return {
      attributes,
      backlogBoardId: String(backlog.id),
      hasNextPage: issues.hasNextPage,
      issues: issues.data.map(mapIssue),
      spaceColor: space.color,
      spaceIcon: space.icon,
      spaceName: space.name,
      title: backlog.name,
    }
  },
})
