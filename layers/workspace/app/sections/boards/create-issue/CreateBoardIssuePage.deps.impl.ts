import type { ApiClient } from '#infrastructure/api/client'
import { ApiError, request } from '#infrastructure/api/request'
import { createCreateIssueFormDeps } from '#layers/workspace/app/shared/components/CreateIssueForm/CreateIssueForm.deps.impl'
import { mapIssueAttributes } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.deps.impl'
import { DEFAULT_SPACE_ICON } from '#layers/workspace/app/shared/constants/appIcons'
import { DEFAULT_COLOR } from '#layers/workspace/app/shared/constants/colors'
import type { ReadOrganizationCatalog } from '#layers/workspace/app/shells/organization/AppLayout.deps'

import type { CreateBoardIssuePageDeps } from './CreateBoardIssuePage.deps'

export const createCreateBoardIssuePageDeps = (
  client: ApiClient,
  readCatalog: ReadOrganizationCatalog,
): CreateBoardIssuePageDeps => ({
  form: createCreateIssueFormDeps(client),
  view: async ({ boardId, signal, spaceKey }) => {
    const { spaces } = readCatalog()
    const [board, attributes] = await Promise.all([
      request(client.GET('/api/epics/{id}', { params: { path: { id: Number(boardId) } }, signal })),
      request(
        client.GET('/api/epics/{id}/attributes', {
          params: { path: { id: Number(boardId) } },
          signal,
        }),
      ),
    ])
    if (!board.canCreateIssues) {
      throw new ApiError(403)
    }
    const space = spaces.find((item) => item.key === spaceKey)
    return {
      attributes: mapIssueAttributes(attributes),
      boardColor: space?.color ?? DEFAULT_COLOR,
      boardName: board.name,
      spaceColor: space?.color ?? DEFAULT_COLOR,
      spaceIcon: space?.icon ?? DEFAULT_SPACE_ICON,
      spaceName: space?.name ?? spaceKey,
    }
  },
})
