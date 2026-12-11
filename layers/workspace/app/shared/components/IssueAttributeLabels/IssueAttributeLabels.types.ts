import type { AttributeIconName } from '#layers/workspace/app/shared/constants/attributeIcons'

export type IssueAttributeLabel = {
  color: string
  icon: AttributeIconName
  // Dates and date-times come in ISO 8601.
  kind: 'date' | 'dateTime' | 'text'
  name: string
  value: string
}
