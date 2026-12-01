import type { AssigneeSelectDeps } from '#layers/workspace/app/shared/components/AssigneeSelect/AssigneeSelect.deps'
import type { BoardSelectDeps } from '#layers/workspace/app/shared/components/BoardSelect/BoardSelect.deps'
import type { IssueAttributeValueInput } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.types'
import type { IssueDescriptionDeps } from '#layers/workspace/app/shared/components/IssueDescription/IssueDescription.deps'
import type { SpaceSelectDeps } from '#layers/workspace/app/shared/components/SpaceSelect/SpaceSelect.deps'
import type { StatusSelectDeps } from '#layers/workspace/app/shared/components/StatusSelect/StatusSelect.deps'

// Where the issue goes: a picked status, or a space's backlog, which has no status to pick.
export type CreateIssueDestination =
  | { kind: 'backlog'; spaceKey: string }
  | { kind: 'status'; statusId: string }

export type CreateIssueFormInput = {
  assigneeId: string
  attributeValues: IssueAttributeValueInput[]
  content: string
  destination: CreateIssueDestination
  files: File[]
  title: string
}

export type CreateIssueFormDeps = {
  assigneeSelect: AssigneeSelectDeps
  boardSelect: BoardSelectDeps
  // Resolves with the key of the new issue.
  create: (input: CreateIssueFormInput) => Promise<string>
  description: IssueDescriptionDeps
  spaceSelect: SpaceSelectDeps
  statusSelect: StatusSelectDeps
}
