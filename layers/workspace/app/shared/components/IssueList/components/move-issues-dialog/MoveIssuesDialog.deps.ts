import type { BoardSelectDeps } from '#layers/workspace/app/shared/components/BoardSelect/BoardSelect.deps'
import type { SpaceSelectDeps } from '#layers/workspace/app/shared/components/SpaceSelect/SpaceSelect.deps'
import type { StatusSelectDeps } from '#layers/workspace/app/shared/components/StatusSelect/StatusSelect.deps'

// Where the issues go: a picked status, or a space's backlog, which has no status to pick.
export type MoveIssuesTarget =
  | { kind: 'backlog'; spaceKey: string }
  | { kind: 'status'; statusId: string }

export type MoveIssuesDialogDeps = {
  boardSelect: BoardSelectDeps
  moveIssues: (input: { issueKeys: string[]; target: MoveIssuesTarget }) => Promise<void>
  spaceSelect: SpaceSelectDeps
  statusSelect: StatusSelectDeps
}
