import type { StatusCategory } from '#layers/workspace/app/shared/components/StatusCategorySelect/StatusCategorySelect.types'

import { COLORS } from './colors'

// Status colors by meaning, so a board made in the window reads like the rest of the app.
export const STATUS_COLORS: Record<StatusCategory, string> = {
  Completed: COLORS.green,
  Created: COLORS.gray,
  InProgress: COLORS.blue,
  Review: COLORS.purple,
}
