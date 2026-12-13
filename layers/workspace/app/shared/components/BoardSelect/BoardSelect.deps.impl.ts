import type { ApiClient } from '#infrastructure/api/client'
import { request } from '#infrastructure/api/request'

import type { BoardSelectDeps } from './BoardSelect.deps'

export const createBoardSelectDeps = (client: ApiClient): BoardSelectDeps => ({
  loadBoards: async ({ signal, spaceKey }) => {
    const boards = await request(
      client.GET('/api/spaces/{key}/epics', { params: { path: { key: spaceKey } }, signal }),
    )
    return boards.map((board) => ({
      isBacklog: board.isDefault,
      label: board.name,
      value: String(board.id),
    }))
  },
})
