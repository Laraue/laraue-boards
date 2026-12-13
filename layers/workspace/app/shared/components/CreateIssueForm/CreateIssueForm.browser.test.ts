import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { ApiError } from '#infrastructure/api/request'

import type { CreateIssueFormDeps } from './CreateIssueForm.deps'
import CreateIssueForm from './CreateIssueForm.vue'

const createDeps = (): CreateIssueFormDeps => ({
  assigneeSelect: {
    loadAssignees: vi.fn<CreateIssueFormDeps['assigneeSelect']['loadAssignees']>(async () => [
      {
        color: '#4774d4',
        initials: 'AL',
        isCurrentUser: true,
        label: 'Ann Lee',
        value: '9',
      },
    ]),
  },
  boardSelect: {
    loadBoards: vi.fn<CreateIssueFormDeps['boardSelect']['loadBoards']>(async () => [
      { label: 'Sprint board', value: '12' },
    ]),
  },
  create: vi.fn<CreateIssueFormDeps['create']>(async () => 'ISS-1'),
  description: {
    summarizeContent: vi.fn<CreateIssueFormDeps['description']['summarizeContent']>(async () => ({
      content: 'Improved content',
      title: null,
    })),
  },
  spaceSelect: {
    loadSpaces: vi.fn<CreateIssueFormDeps['spaceSelect']['loadSpaces']>(async () => [
      { icon: 'Stack', label: 'Product', value: '7' },
    ]),
  },
  statusSelect: {
    loadStatuses: vi.fn<CreateIssueFormDeps['statusSelect']['loadStatuses']>(async () => [
      { label: 'To do', value: '1' },
    ]),
  },
})

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const chooseOption = async (label: string, option: string) => {
  await page.getByLabelText(label).click()
  await page.getByRole('option', { name: option }).click()
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('lets the user choose a destination and create an issue from the issue list', async () => {
  const onCreated = vi.fn<(issueKey: string) => void>()
  const deps = createDeps()
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: { attributes: [], deps, onCreated },
  })

  await page.getByLabelText('Title', { exact: true }).fill('Bug title')
  await page.getByLabelText('Content').fill('Fix the bug')
  await chooseOption('Space', 'Product')
  await chooseOption('Board', 'Sprint board')
  await expect.element(page.getByLabelText('Status')).toHaveTextContent('To do')
  await expect.element(page.getByLabelText('Assignee')).toHaveTextContent('Ann Lee')
  await page.getByRole('button', { name: 'Add issue' }).click()

  expect(deps.create).toHaveBeenCalledWith({
    assigneeId: '9',
    attributeValues: [],
    content: 'Fix the bug',
    destination: { kind: 'status', statusId: '1' },
    files: [],
    title: 'Bug title',
  })
  expect(onCreated).toHaveBeenCalledWith('ISS-1')
})

it('creates an issue in the backlog without asking for a status when the backlog is picked', async () => {
  const onCreated = vi.fn<(issueKey: string) => void>()
  const deps = createDeps()
  deps.boardSelect.loadBoards = vi.fn<CreateIssueFormDeps['boardSelect']['loadBoards']>(
    async () => [
      { isBacklog: true, label: 'Backlog', value: '11' },
      { label: 'Sprint board', value: '12' },
    ],
  )
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: { attributes: [], deps, onCreated },
  })

  await page.getByLabelText('Title', { exact: true }).fill('Bug title')
  await chooseOption('Space', 'Product')
  await chooseOption('Board', 'Backlog')
  await expect.element(page.getByLabelText('Status')).not.toBeInTheDocument()
  await expect.element(page.getByLabelText('Assignee')).toHaveTextContent('Ann Lee')
  await page.getByRole('button', { name: 'Add issue' }).click()

  expect(deps.create).toHaveBeenCalledWith(
    expect.objectContaining({ destination: { kind: 'backlog', spaceKey: '7' } }),
  )
  expect(deps.statusSelect.loadStatuses).not.toHaveBeenCalled()
  expect(onCreated).toHaveBeenCalledWith('ISS-1')
})

it('creates an issue in a fixed backlog without a status field', async () => {
  const onCreated = vi.fn<(issueKey: string) => void>()
  const deps = createDeps()
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: {
      attributes: [],
      board: {
        id: '11',
        isBacklog: true,
        name: 'Backlog',
        spaceIcon: 'Stack',
        spaceKey: 'product',
      },
      deps,
      onCreated,
    },
  })

  await page.getByLabelText('Title', { exact: true }).fill('Bug title')
  await expect.element(page.getByLabelText('Status')).not.toBeInTheDocument()
  await expect.element(page.getByLabelText('Assignee')).toHaveTextContent('Ann Lee')
  await page.getByRole('button', { name: 'Add issue' }).click()

  expect(deps.create).toHaveBeenCalledWith(
    expect.objectContaining({ destination: { kind: 'backlog', spaceKey: 'product' } }),
  )
  expect(onCreated).toHaveBeenCalledWith('ISS-1')
})

it('keeps a wide Markdown table inside the description when creating an issue', async () => {
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: { attributes: [], deps: createDeps(), onCreated: vi.fn<(issueKey: string) => void>() },
  })
  await currentWrapper
    .findComponent({ name: 'IssueDescription' })
    .setValue(`|   |   |   |\n| - | - | - |\n|   | Example | ${'1'.repeat(500)} |`)

  await expect
    .poll(() => {
      const main = currentWrapper!.get('.issue-form-main').element
      const table = currentWrapper!.get('table').element
      return {
        descriptionFits: main.scrollWidth <= main.clientWidth + 1,
        tableScrolls: table.scrollWidth > table.clientWidth,
      }
    })
    .toEqual({ descriptionFits: true, tableScrolls: true })
})

it('creates an issue in a fixed board without showing destination selects', async () => {
  const onCreated = vi.fn<(issueKey: string) => void>()
  const deps = createDeps()
  deps.statusSelect.loadStatuses = vi.fn<CreateIssueFormDeps['statusSelect']['loadStatuses']>(
    async () => [
      { label: 'To do', value: '1' },
      { label: 'In progress', value: '2' },
    ],
  )
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: {
      attributes: [],
      board: { id: '12', name: 'Sprint board', spaceIcon: 'Stack', spaceKey: 'product' },
      deps,
      initialStatusId: '2',
      onCreated,
    },
  })

  await page.getByLabelText('Title', { exact: true }).fill('Bug title')
  await page.getByLabelText('Content').fill('Fix the bug')
  await expect.element(page.getByLabelText('Status')).toHaveTextContent('In progress')
  await expect.element(page.getByLabelText('Assignee')).toHaveTextContent('Ann Lee')
  await page.getByRole('button', { name: 'Add issue' }).click()

  await expect.element(page.getByText('Sprint board')).toBeInTheDocument()
  await expect.element(page.getByLabelText('Space')).not.toBeInTheDocument()
  await expect.element(page.getByLabelText('Board')).not.toBeInTheDocument()
  expect(onCreated).toHaveBeenCalledWith('ISS-1')
})

it('keeps the form open and shows the message when creation fails', async () => {
  const onCreated = vi.fn<(issueKey: string) => void>()
  const deps = createDeps()
  deps.create = vi
    .fn<CreateIssueFormDeps['create']>()
    .mockRejectedValue(new ApiError(400, 'This board no longer accepts issues.'))
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: {
      attributes: [],
      board: { id: '12', name: 'Sprint board', spaceIcon: 'Stack', spaceKey: 'product' },
      deps,
      onCreated,
    },
  })

  await page.getByLabelText('Title', { exact: true }).fill('Bug title')
  await page.getByLabelText('Content').fill('Fix the bug')
  await chooseOption('Status', 'To do')
  await chooseOption('Assignee', 'Ann Lee')
  await page.getByRole('button', { name: 'Add issue' }).click()

  await expect.element(page.getByText('This board no longer accepts issues.')).toBeInTheDocument()
  expect(onCreated).not.toHaveBeenCalled()
})

it('fills the title and the content with the AI summary', async () => {
  const deps = createDeps()
  deps.description.summarizeContent = vi.fn<CreateIssueFormDeps['description']['summarizeContent']>(
    async () => ({ content: '- Login fails on retry', title: 'Fix login retry' }),
  )
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: {
      attributes: [],
      board: { id: '12', name: 'Sprint board', spaceIcon: 'Stack', spaceKey: 'product' },
      deps,
      onCreated: vi.fn<(issueKey: string) => void>(),
    },
  })

  await page.getByLabelText('Content').fill('login fails on retry pls')
  await page.getByRole('button', { name: 'Improve with AI' }).click()

  await expect.element(page.getByLabelText('Title', { exact: true })).toHaveValue('Fix login retry')
  await expect
    .element(page.getByLabelText('Content').getByRole('listitem'))
    .toHaveTextContent('Login fails on retry')
})

it('adds an issue without a title so the server generates it', async () => {
  const onCreated = vi.fn<(issueKey: string) => void>()
  const deps = createDeps()
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: {
      attributes: [],
      board: { id: '12', name: 'Sprint board', spaceIcon: 'Stack', spaceKey: 'product' },
      deps,
      onCreated,
    },
  })

  await page.getByLabelText('Content').fill('Fix the bug')
  await chooseOption('Status', 'To do')
  await chooseOption('Assignee', 'Ann Lee')
  await page.getByRole('button', { name: 'Add issue' }).click()

  expect(deps.create).toHaveBeenCalledWith(
    expect.objectContaining({ content: 'Fix the bug', title: '' }),
  )
  expect(onCreated).toHaveBeenCalledWith('ISS-1')
})

it('adds an issue with a title and no content', async () => {
  const onCreated = vi.fn<(issueKey: string) => void>()
  const deps = createDeps()
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: {
      attributes: [],
      board: { id: '12', name: 'Sprint board', spaceIcon: 'Stack', spaceKey: 'product' },
      deps,
      onCreated,
    },
  })

  await page.getByLabelText('Title', { exact: true }).fill('Bug title')
  await chooseOption('Status', 'To do')
  await chooseOption('Assignee', 'Ann Lee')
  await page.getByRole('button', { name: 'Add issue' }).click()

  expect(deps.create).toHaveBeenCalledWith(
    expect.objectContaining({ content: '', title: 'Bug title' }),
  )
  expect(onCreated).toHaveBeenCalledWith('ISS-1')
})

it('does not let an issue be added without a title and content', async () => {
  const deps = createDeps()
  currentWrapper = await mountSuspended(CreateIssueForm, {
    attachTo: document.body,
    props: {
      attributes: [],
      board: { id: '12', name: 'Sprint board', spaceIcon: 'Stack', spaceKey: 'product' },
      deps,
      onCreated: vi.fn<(issueKey: string) => void>(),
    },
  })

  await chooseOption('Status', 'To do')
  await chooseOption('Assignee', 'Ann Lee')

  await expect.element(page.getByRole('button', { name: 'Add issue' })).toBeDisabled()
})
