import type { StatusCategory } from '#layers/workspace/app/shared/components/StatusCategorySelect/StatusCategorySelect.types'
import type { AppIconName } from '#layers/workspace/app/shared/constants/appIcons'

export type BoardStatus = { category: StatusCategory; color: string; name: string }

export type CreateBoardInput = {
  color: string
  name: string
  spaceKey: string
  statuses?: BoardStatus[]
}

export type CopySource = { id: string; name: string; spaceName: string; statuses: BoardStatus[] }

export type CreateBoardPageDeps = {
  create: (input: CreateBoardInput) => Promise<string>
  getSpace: (spaceKey: string) => { color: string; icon: AppIconName; name: string }
  searchBoards: (input: { page: number; search: string; signal: AbortSignal }) => Promise<{
    boards: CopySource[]
    hasNextPage: boolean
  }>
}
