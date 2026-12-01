import type { ApiClient } from '#infrastructure/api/client'
import { request } from '#infrastructure/api/request'
import { createBoardSelectDeps } from '#layers/workspace/app/shared/components/BoardSelect/BoardSelect.deps.impl'
import { createSpaceSelectDeps } from '#layers/workspace/app/shared/components/SpaceSelect/SpaceSelect.deps.impl'
import { createStatusSelectDeps } from '#layers/workspace/app/shared/components/StatusSelect/StatusSelect.deps.impl'

import type { MoveIssuesDialogDeps } from './MoveIssuesDialog.deps'

export const createMoveIssuesDialogDeps = (client: ApiClient): MoveIssuesDialogDeps => ({
  boardSelect: createBoardSelectDeps(client),
  moveIssues: async ({ issueKeys, target }) => {
    if (target.kind === 'backlog') {
      await request(
        client.POST('/api/spaces/{key}/backlog/move', {
          body: { issueKeys },
          params: { path: { key: target.spaceKey } },
        }),
      )
      return
    }
    await request(
      client.POST('/api/issues/status', {
        body: { issueKeys, statusId: Number(target.statusId) },
      }),
    )
  },
  spaceSelect: createSpaceSelectDeps(client),
  statusSelect: createStatusSelectDeps(client),
})
