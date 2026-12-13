import type { ApiClient } from '#infrastructure/api/client'
import { request } from '#infrastructure/api/request'
import { DEFAULT_SPACE_ICON } from '#layers/workspace/app/shared/constants/appIcons'
import { COLORS, DEFAULT_COLOR } from '#layers/workspace/app/shared/constants/colors'
import type { ReadOrganizationCatalog } from '#layers/workspace/app/shells/organization/AppLayout.deps'

import type { CreateBoardPageDeps } from './CreateBoardPage.deps'

export const createCreateBoardPageDeps = (
  client: ApiClient,
  readCatalog: ReadOrganizationCatalog,
): CreateBoardPageDeps => ({
  create: async ({ color, name, spaceKey, statuses }) =>
    String(
      await request(
        client.POST('/api/epics', {
          body: { color, name, spaceKey, statuses },
          parseAs: 'text',
        }),
      ),
    ),

  getSpace: (spaceKey) => {
    const space = readCatalog().spaces.find((item) => item.key === spaceKey)
    return {
      color: space?.color ?? DEFAULT_COLOR,
      icon: space?.icon ?? DEFAULT_SPACE_ICON,
      name: space?.name ?? spaceKey,
    }
  },

  searchBoards: async ({ page, search, signal }) => {
    const result = await request(
      client.POST('/api/epics/get-with-statuses', {
        body: { pagination: { page: page - 1, perPage: 10 }, searchString: search },
        signal,
      }),
    )
    return {
      boards: result.data.map((board) => ({
        id: String(board.epicId),
        name: board.epicName,
        spaceName: board.spaceName,
        statuses: board.statuses.map((status) => ({
          category: status.category,
          color: status.color ?? COLORS.gray,
          name: status.name,
        })),
      })),
      hasNextPage: result.hasNextPage,
    }
  },
})
