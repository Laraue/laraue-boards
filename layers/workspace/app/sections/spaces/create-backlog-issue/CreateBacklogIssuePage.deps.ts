import type { CreateIssueFormDeps } from '#layers/workspace/app/shared/components/CreateIssueForm/CreateIssueForm.deps'
import type { IssueAttributeField } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.types'
import type { AppIconName } from '#layers/workspace/app/shared/constants/appIcons'

export type CreateBacklogIssuePageData = {
  attributes: IssueAttributeField[]
  boardId: string
  boardName: string
  spaceColor: string
  spaceIcon: AppIconName
  spaceName: string
}

export type CreateBacklogIssuePageDeps = {
  form: CreateIssueFormDeps
  view: (input: { signal?: AbortSignal; spaceKey: string }) => Promise<CreateBacklogIssuePageData>
}
