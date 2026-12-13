import type { IssueAttributeField } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.types'
import type { IssueDetailsDeps } from '#layers/workspace/app/shared/components/IssueDetails/IssueDetails.deps'
import type { AppIconName } from '#layers/workspace/app/shared/constants/appIcons'

import type { BoardColumnViewModel } from './components/BoardColumn/BoardColumn.types'
import type {
  IssueCardDeps,
  IssueCardViewModel,
} from './components/BoardColumn/components/IssueCard.types'

export type BoardPageAttributeViewModel = IssueAttributeField

export type BoardPageFilterValue = {
  assigneeIds?: string[]
  attributes: Record<string, string | string[]>
}

export type BoardPageViewModel = {
  attributes: BoardPageAttributeViewModel[]
  canCreateIssues: boolean
  canDelete: boolean
  canMoveIssues: boolean
  canUpdate: boolean
  color: null | string
  columns: BoardColumnViewModel[]
  id: string
  issueCount: number
  // The key while the space isn't among the user's spaces.
  spaceColor: string
  spaceIcon: AppIconName
  spaceName: string
  // Derived by the backend from the board's issues, so shown read-only.
  status: BoardStatus
  title: string
}

export type BoardStatus = 'Active' | 'Done' | 'New'

export type LoadMoreBoardIssuesResult = {
  hasNext: boolean
  issues: IssueCardViewModel[]
}

export type SearchBoardIssuesResult = {
  columns: Array<{
    hasNext: boolean
    id: string
    issueCount: number
    issues: IssueCardViewModel[]
  }>
  issueCount: number
}

export type IssueFilter =
  | { attributeId: string; from?: string; to?: string; type: 'date' }
  | { attributeId: string; from?: string; to?: string; type: 'dateTime' }
  | { attributeId: string; from?: string; to?: string; type: 'decimal' }
  | { attributeId: string; from?: string; to?: string; type: 'integer' }
  | { attributeId: string; searchString: string; type: 'text' }
  | { attributeId: string; type: 'list'; valueIds: string[] }

export type BoardPageDeps = {
  issueCard: IssueCardDeps
  issueDialog: IssueDetailsDeps
  loadMoreBoardIssues: (input: {
    assigneeIds?: string[]
    filters: IssueFilter[]
    offset: number
    search: string
    statusId: string
    take: number
  }) => Promise<LoadMoreBoardIssuesResult>
  moveBoardIssue: (input: {
    issueKey: string
    statusId: string
    target?: { issueKey: string; position: 'After' | 'Before' }
    updateStatus: boolean
  }) => Promise<void>
  moveIssueToBacklog: (input: {
    boardId: string
    issueKey: string
    spaceKey: string
  }) => Promise<void>
  searchBoardIssues: (input: {
    assigneeIds?: string[]
    boardId: string
    filters: IssueFilter[]
    search: string
    take: number
  }) => Promise<SearchBoardIssuesResult>
  view: (input: {
    assigneeIds?: string[]
    attributeQuery: Record<string, string[]>
    boardId: string
    search: string
    signal?: AbortSignal
    spaceKey: string
  }) => Promise<BoardPageViewModel>
}
