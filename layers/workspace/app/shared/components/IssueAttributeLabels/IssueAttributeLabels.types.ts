import type { AppIconName } from '#layers/workspace/app/shared/constants/appIcons'

export type IssueAttributeLabel = {
  color: string
  icon: AppIconName
  // Dates and date-times come in ISO 8601.
  kind: 'date' | 'dateTime' | 'text'
  name: string
  value: string
}
