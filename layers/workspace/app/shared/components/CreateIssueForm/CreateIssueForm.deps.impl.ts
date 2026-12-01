import type { ApiClient } from '#infrastructure/api/client'
import { request } from '#infrastructure/api/request'
import { createAssigneeSelectDeps } from '#layers/workspace/app/shared/components/AssigneeSelect/AssigneeSelect.deps.impl'
import { createBoardSelectDeps } from '#layers/workspace/app/shared/components/BoardSelect/BoardSelect.deps.impl'
import { mapIssueAttributeValues } from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.deps.impl'
import { createIssueDescriptionDeps } from '#layers/workspace/app/shared/components/IssueDescription/IssueDescription.deps.impl'
import { createSpaceSelectDeps } from '#layers/workspace/app/shared/components/SpaceSelect/SpaceSelect.deps.impl'
import { createStatusSelectDeps } from '#layers/workspace/app/shared/components/StatusSelect/StatusSelect.deps.impl'

import type { CreateIssueFormDeps } from './CreateIssueForm.deps'

export const createCreateIssueFormDeps = (client: ApiClient): CreateIssueFormDeps => ({
  assigneeSelect: createAssigneeSelectDeps(client),
  boardSelect: createBoardSelectDeps(client),

  // Sent as a form, so the attached files go with it. The backlog's single status isn't picked:
  // the server puts the issue there by the space.
  create: ({ destination, ...input }) => {
    const formData = createIssueFormData({
      ...input,
      attributeValues: mapIssueAttributeValues(input.attributeValues),
    })
    if (destination.kind === 'backlog') {
      return request(
        client.POST('/api/spaces/{key}/backlog/issues', {
          body: {},
          bodySerializer: () => formData,
          params: { path: { key: destination.spaceKey } },
          parseAs: 'text',
        }),
      )
    }
    formData.append('StatusId', destination.statusId)
    return request(
      client.POST('/api/issues', { body: {}, bodySerializer: () => formData, parseAs: 'text' }),
    )
  },

  description: createIssueDescriptionDeps(client),
  spaceSelect: createSpaceSelectDeps(client),
  statusSelect: createStatusSelectDeps(client),
})

type AttributeValue = ReturnType<typeof mapIssueAttributeValues>[number]

const appendIssueFields = (
  formData: FormData,
  input: {
    assigneeId: string
    attributeValues: AttributeValue[]
    content: string
    title: string
  },
) => {
  formData.append('AssigneeId', input.assigneeId)
  formData.append('AttributeValues', JSON.stringify(input.attributeValues))
  formData.append('Content', input.content)
  // No title asks the server to generate one.
  if (input.title.trim()) {
    formData.append('Title', input.title)
  }
}

export const createIssueFormData = (input: {
  assigneeId: string
  attributeValues: AttributeValue[]
  content: string
  files: File[]
  title: string
}) => {
  const formData = new FormData()
  appendIssueFields(formData, input)
  input.files.forEach((file) => formData.append('Files', file))
  return formData
}
