import type { AttributeIconName } from '#layers/workspace/app/shared/constants/attributeIcons'

type DraftListValue = { key: number; name: string }

export type AttributeDraft = {
  color: string
  data:
    | { listValues: DraftListValue[]; type: 'list' }
    | { type: 'date' }
    | { type: 'dateTime' }
    | { type: 'decimal' }
    | { type: 'integer' }
    | { type: 'text' }
  icon: AttributeIconName
  name: string
}

export type CreateAttributeInput = {
  color: string
  data:
    | { listValues: string[]; type: 'list' }
    | { type: 'date' }
    | { type: 'dateTime' }
    | { type: 'decimal' }
    | { type: 'integer' }
    | { type: 'text' }
  icon: AttributeIconName
  name: string
}

export type CreateAttributePageDeps = {
  create: (input: CreateAttributeInput) => Promise<void>
}
