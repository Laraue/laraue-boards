import type { IssueAttributeField } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.types'
import type { IssueListDeps } from '#layers/workspace/app/shared/components/IssueList/IssueList.deps'
import type { IssueListItem } from '#layers/workspace/app/shared/components/IssueList/IssueList.types'
import type { StatusCategory } from '#layers/workspace/app/shared/components/StatusCategorySelect/StatusCategorySelect.types'
import type { AppIconName } from '#layers/workspace/app/shared/constants/appIcons'

export const issueBoardStatuses = ['New', 'Active', 'Done'] as const
export type IssueBoardStatus = (typeof issueBoardStatuses)[number]

export const issueStatusCategories = [
  'Created',
  'InProgress',
  'Review',
  'Completed',
] as const satisfies StatusCategory[]
// What the page shows when the URL names no status: every issue that is not done yet.
export const activeStatusCategories: StatusCategory[] = ['Created', 'InProgress', 'Review']

export type IssuesPageData = {
  attributes: IssueAttributeField[]
  hasNextPage: boolean
  issues: IssueListItem[]
  spaces: Array<{ color?: string; icon?: AppIconName; label: string; value: string }>
}

export type IssuesFilter =
  | { attributeId: string; from?: string; to?: string; type: 'date' }
  | { attributeId: string; from?: string; to?: string; type: 'dateTime' }
  | { attributeId: string; from?: string; to?: string; type: 'decimal' }
  | { attributeId: string; from?: string; to?: string; type: 'integer' }
  | { attributeId: string; searchString: string; type: 'text' }
  | { attributeId: string; type: 'list'; valueIds: string[] }

export type SearchIssuesResult = {
  hasNextPage: boolean
  issues: IssueListItem[]
}

type IssuesRequest = {
  assigneeIds?: string[]
  epicStatuses: IssueBoardStatus[]
  page: number
  search: string
  spaceIds: string[]
  statusCategories: StatusCategory[]
}

export type IssuesPageDeps = {
  issueList: IssueListDeps
  searchIssues: (input: IssuesRequest & { filters: IssuesFilter[] }) => Promise<SearchIssuesResult>
  view: (
    input: IssuesRequest & { attributeQuery: Record<string, string[]>; signal?: AbortSignal },
  ) => Promise<IssuesPageData>
}
