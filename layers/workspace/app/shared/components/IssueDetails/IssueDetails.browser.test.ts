import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h } from 'vue'

import { ApiError } from '#infrastructure/api/request'
import BaseConfirmHost from '#layers/core/app/ui/components/BaseConfirmHost.vue'
import { useConfirm } from '#layers/core/app/ui/composables/useConfirm'
import { createConfirmation } from '#layers/core/app/ui/feedback/createConfirmation'
import { createOrganizationRoutes } from '#layers/workspace/app/shared/utils/organizationRoutes'

import type { IssueDetailsDeps, IssueDetailsViewModel } from './IssueDetails.deps'
import IssueDetails from './IssueDetails.vue'

const issue: IssueDetailsViewModel = {
  agentHandOff: { available: true, blocker: null, canSendBack: false, missingStatusCategories: [] },
  agentRun: null,
  assignee: 'Ada Lovelace',
  assigneeColor: '#111',
  assigneeId: '9',
  assigneeInitial: 'A',
  assigneeIsCurrentUser: true,
  attachments: [],
  attributes: [],
  boardColor: '#4774d4',
  boardId: '12',
  boardIsBacklog: false,
  boardLabel: 'Sprint board',
  canEdit: true,
  content: 'Fix the bug',
  createdAt: '2026-01-01T00:00:00Z',
  createdVia: null,
  issueKey: 'ISS-1',
  links: [],
  owner: 'Grace Hopper',
  ownerColor: '#222',
  ownerInitial: 'G',
  source: null,
  spaceColor: '#4774d4',
  spaceId: '7',
  spaceLabel: 'Product',
  statusCategory: 'Created',
  statusColor: '#444',
  statusId: '3',
  statusLabel: 'To do',
  title: 'Fix the bug',
  updatedAt: '2026-01-02T00:00:00Z',
}

const createDeps = (overrides: Partial<IssueDetailsDeps> = {}): IssueDetailsDeps => ({
  agentRun: {
    cancel: vi.fn<IssueDetailsDeps['agentRun']['cancel']>(async () => {}),
    handOff: vi.fn<IssueDetailsDeps['agentRun']['handOff']>(async () => {}),
    sendBack: vi.fn<IssueDetailsDeps['agentRun']['sendBack']>(async () => {}),
  },
  assigneeSelect: {
    loadAssignees: vi.fn<IssueDetailsDeps['assigneeSelect']['loadAssignees']>(async () => [
      {
        color: '#111',
        initials: 'A',
        isCurrentUser: false,
        label: 'Ada Lovelace',
        value: '9',
      },
    ]),
  },
  boardSelect: {
    loadBoards: vi.fn<IssueDetailsDeps['boardSelect']['loadBoards']>(async () => [
      { label: 'Sprint board', value: '12' },
    ]),
  },
  comments: {
    create: vi.fn<IssueDetailsDeps['comments']['create']>(),
    delete: vi.fn<IssueDetailsDeps['comments']['delete']>(),
    load: vi.fn<IssueDetailsDeps['comments']['load']>(async () => []),
    summarizeContent: vi.fn<IssueDetailsDeps['comments']['summarizeContent']>(
      async () => 'Improved content',
    ),
    update: vi.fn<IssueDetailsDeps['comments']['update']>(),
  },
  deleteIssue: vi.fn<IssueDetailsDeps['deleteIssue']>(async () => {}),
  description: {
    summarizeContent: vi.fn<IssueDetailsDeps['description']['summarizeContent']>(async () => ({
      content: 'Improved content',
      title: null,
    })),
  },
  history: {
    load: vi.fn<IssueDetailsDeps['history']['load']>(async () => ({
      hasNextPage: false,
      items: [],
    })),
  },
  links: {
    add: vi.fn<IssueDetailsDeps['links']['add']>(async () => ({ outcome: 'added' as const })),
    remove: vi.fn<IssueDetailsDeps['links']['remove']>(async () => {}),
    searchIssues: vi.fn<IssueDetailsDeps['links']['searchIssues']>(async () => ({
      issues: [],
      outcome: 'found' as const,
    })),
  },
  saveIssue: vi.fn<IssueDetailsDeps['saveIssue']>(),
  spaceSelect: {
    loadSpaces: vi.fn<IssueDetailsDeps['spaceSelect']['loadSpaces']>(async () => [
      { label: 'Product', value: '7' },
    ]),
  },
  statusSelect: {
    loadStatuses: vi.fn<IssueDetailsDeps['statusSelect']['loadStatuses']>(async () => [
      { label: 'To do', value: '3' },
    ]),
  },
  view: vi.fn<IssueDetailsDeps['view']>(async () => issue),
  ...overrides,
})

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

const mount = async (
  deps: IssueDetailsDeps,
  onBack: () => Promise<void> | void = vi.fn<() => void>(),
  onDirtyChange = vi.fn<(dirty: boolean) => void>(),
  inDialog = false,
) => {
  currentWrapper = await mountSuspended(IssueDetails, {
    attachTo: document.body,
    props: {
      deps,
      inDialog,
      issueKey: 'ISS-1',
      onBack,
      onDirtyChange,
      organizationRoutes: createOrganizationRoutes('acme-ab12'),
    },
    route: '/organizations/acme-ab12/issues/ISS-1',
  })
  return currentWrapper
}

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
  vi.restoreAllMocks()
})

it('copies the current description including unsaved edits', async () => {
  const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  const wrapper = await mount(createDeps())
  await wrapper.findComponent({ name: 'IssueDescription' }).setValue('# Updated\n\n**Details**')

  await page.getByRole('button', { exact: true, name: 'Copy issue description' }).click()

  expect(writeText).toHaveBeenCalledWith('# Updated\n\n**Details**')
  await expect
    .element(page.getByRole('button', { exact: true, name: 'Copied' }))
    .toBeInTheDocument()
})

it('offers manual copying when clipboard access is denied for a read-only issue', async () => {
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'))
  const prompt = vi.spyOn(window, 'prompt').mockReturnValue(null)
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({ ...issue, canEdit: false })),
    }),
  )

  await page.getByRole('button', { exact: true, name: 'Copy issue description' }).click()

  expect(prompt).toHaveBeenCalledWith('Copy issue description', issue.content)
  await expect
    .element(page.getByRole('button', { exact: true, name: 'Copied' }))
    .not.toBeInTheDocument()
})

it('shows the loaded issue', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => issue),
    }),
  )

  await expect.element(page.getByText('ISS-1', { exact: true })).toBeInTheDocument()
})

it('shows the table menu only while editing the table in the issue dialog', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        content: `| Header |\n| - |\n| Example ${'1'.repeat(500)} |`,
      })),
    }),
    undefined,
    undefined,
    true,
  )

  const addRow = page.getByRole('button', { exact: true, name: 'Add a row' })
  await expect.element(page.getByRole('cell', { name: /^Example/ })).toBeInTheDocument()
  await expect.element(addRow).not.toBeInTheDocument()

  await page.getByRole('cell', { name: /^Example/ }).click()
  await expect.element(addRow).toBeVisible()

  const table = currentWrapper!.get('table').element
  table.scrollLeft = 500
  table.dispatchEvent(new Event('scroll'))
  expect(table.scrollLeft).toBeGreaterThan(0)
  await expect
    .poll(() => {
      const editor = currentWrapper!.get('.markdown-editor').element.getBoundingClientRect()
      const menu = document.querySelector('.markdown-editor-table-menu')?.getBoundingClientRect()
      return !!menu && menu.left >= editor.left && menu.right <= editor.right
    })
    .toBe(true)

  await page.getByRole('textbox', { exact: true, name: 'Title' }).click()
  await expect.element(addRow).not.toBeInTheDocument()
})

it('folds kept values of attributes the board does not use, to read or clear', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        attributes: [
          {
            color: '#222',
            id: '3',
            inactive: false,
            name: 'Priority',
            type: 'text',
            value: 'High',
          },
          { color: '#333', id: '4', inactive: true, name: 'Client', type: 'text', value: 'Acme' },
        ],
      })),
    }),
  )

  await expect.element(page.getByLabelText('Priority')).toHaveValue('High')
  await expect.element(page.getByText('Acme')).not.toBeInTheDocument()

  await page.getByText('Not available on this board').click()
  await expect.element(page.getByText('Acme')).toBeVisible()
  await page.getByRole('button', { name: 'Clear Client' }).click()

  await expect.element(page.getByText('Not available on this board')).not.toBeInTheDocument()
})

const pickBoard = async (name: string) => {
  await page.getByRole('combobox', { exact: true, name: 'Board' }).click()
  await page.getByRole('option', { exact: true, name }).click()
}

it('hides the status of a backlog issue until another board is picked', async () => {
  const backlogIssue: IssueDetailsViewModel = {
    ...issue,
    boardId: '5',
    boardIsBacklog: true,
    boardLabel: 'Backlog',
    statusId: '50',
    statusLabel: '',
  }
  const saveIssue = vi.fn<IssueDetailsDeps['saveIssue']>(() => new Promise(() => {}))
  await mount(
    createDeps({
      boardSelect: {
        loadBoards: vi.fn<IssueDetailsDeps['boardSelect']['loadBoards']>(async () => [
          { isBacklog: true, label: 'Backlog', value: '5' },
          { label: 'Sprint board', value: '12' },
        ]),
      },
      saveIssue,
      view: vi.fn<IssueDetailsDeps['view']>(async () => backlogIssue),
    }),
  )
  const status = page.getByRole('combobox', { exact: true, name: 'Status' })

  await expect.element(page.getByText('ISS-1', { exact: true })).toBeInTheDocument()
  await expect.element(status).not.toBeInTheDocument()

  await pickBoard('Sprint board')
  await expect.element(status).toBeVisible()
  // The new board's first status is picked for the user.
  await expect.element(status).toHaveTextContent('To do')

  await pickBoard('Backlog')
  await expect.element(status).not.toBeInTheDocument()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  await vi.waitFor(() =>
    expect(saveIssue).toHaveBeenCalledWith(
      expect.objectContaining({ boardId: '5', statusId: '50' }),
    ),
  )
})

it('moves an issue to the backlog without asking for a status', async () => {
  const saveIssue = vi.fn<IssueDetailsDeps['saveIssue']>(() => new Promise(() => {}))
  await mount(
    createDeps({
      boardSelect: {
        loadBoards: vi.fn<IssueDetailsDeps['boardSelect']['loadBoards']>(async () => [
          { isBacklog: true, label: 'Backlog', value: '5' },
          { label: 'Sprint board', value: '12' },
        ]),
      },
      saveIssue,
    }),
  )
  const status = page.getByRole('combobox', { exact: true, name: 'Status' })

  await expect.element(status).toBeVisible()
  await pickBoard('Backlog')
  await expect.element(status).not.toBeInTheDocument()
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  await vi.waitFor(() =>
    expect(saveIssue).toHaveBeenCalledWith(
      expect.objectContaining({ boardId: '5', boardIsBacklog: true, previousBoardId: '12' }),
    ),
  )
})

it('refreshes the issue and its mounted comments through the page callback', async () => {
  const deps = createDeps()
  await mount(deps)
  await vi.waitFor(() => expect(deps.comments.load).toHaveBeenCalledTimes(1))

  await page.getByRole('button', { exact: true, name: 'Refresh' }).click()

  await vi.waitFor(() => {
    expect(deps.view).toHaveBeenCalledTimes(2)
    expect(deps.comments.load).toHaveBeenCalledTimes(2)
  })
})

it('previews markdown content', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        content: '# Steps\n\nUse **preview**.',
      })),
    }),
  )

  await expect.element(page.getByRole('heading', { name: 'Steps' })).toBeInTheDocument()
  await expect.element(page.getByText('preview', { exact: true })).toBeInTheDocument()
})

const bold = () => document.querySelector('[aria-label="Content"] strong')?.textContent

it('formats selected description text', async () => {
  await mount(createDeps())
  const modifier = /Mac/i.test(navigator.platform) ? 'Meta' : 'Control'

  await page.getByLabelText('Content').fill('Fix the bug')
  await userEvent.keyboard(`{${modifier}>}a{/${modifier}}`)
  await page.getByRole('button', { name: 'Bold (Ctrl+B)' }).click()
  await vi.waitFor(() => expect(bold()).toBe('Fix the bug'))

  await userEvent.keyboard(`{${modifier}>}z{/${modifier}}`)
  await vi.waitFor(() => expect(bold()).toBeUndefined())

  await userEvent.keyboard(`{${modifier}>}a{/${modifier}}`)
  await userEvent.keyboard('### Steps')
  await expect.element(page.getByRole('heading', { name: 'Steps' })).toBeInTheDocument()
})

it('shows comments loaded after creating one', async () => {
  const comment = {
    attachments: [],
    canModify: true,
    createdAt: '2026-01-03T00:00:00Z',
    id: '12',
    owner: { color: '#111', initials: 'A', name: 'Ada Lovelace' },
    text: 'New comment',
    updatedAt: '2026-01-03T00:00:00Z',
  }
  const create = vi.fn<IssueDetailsDeps['comments']['create']>(async () => {})
  const load = vi
    .fn<IssueDetailsDeps['comments']['load']>()
    .mockResolvedValueOnce([])
    .mockResolvedValue([comment])
  const view = vi.fn<IssueDetailsDeps['view']>(async () => issue)

  await mount(
    createDeps({
      comments: {
        create,
        delete: vi.fn<IssueDetailsDeps['comments']['delete']>(),
        load,
        summarizeContent: vi.fn<IssueDetailsDeps['comments']['summarizeContent']>(
          async () => 'Improved content',
        ),
        update: vi.fn<IssueDetailsDeps['comments']['update']>(),
      },
      view,
    }),
  )

  await page.getByLabelText('Write a comment').fill('New comment')
  await page.getByRole('button', { name: 'Add comment' }).click()

  await expect.element(page.getByText('New comment')).toBeInTheDocument()
  expect(load).toHaveBeenCalledTimes(2)
  expect(view).toHaveBeenCalledOnce()
})

it('retries the first history page after a failed load', async () => {
  const load = vi
    .fn<IssueDetailsDeps['history']['load']>()
    .mockRejectedValueOnce(new ApiError(503))
    .mockResolvedValueOnce({
      hasNextPage: false,
      items: [
        {
          changes: [
            {
              kind: 'status',
              newColor: null,
              newValue: 'Done',
              oldColor: null,
              oldValue: 'To do',
            },
          ],
          createdAt: '2026-01-03T00:00:00Z',
          owner: { color: '#111', initials: 'A', name: 'Ada Lovelace' },
        },
      ],
    })
  await mount(createDeps({ history: { load } }))
  await page.getByRole('tab', { name: 'History' }).click()
  await page.getByRole('button', { name: 'Try again' }).click()

  await expect.element(page.getByText('Done', { exact: true })).toBeInTheDocument()
  expect(load).toHaveBeenCalledTimes(2)
  expect(load).toHaveBeenNthCalledWith(2, { issueKey: 'ISS-1', page: 0 })
  await expect.element(page.getByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
})

it('loads history only when its tab is opened', async () => {
  const loadHistory = vi.fn<IssueDetailsDeps['history']['load']>(async () => ({
    hasNextPage: false,
    items: [
      {
        changes: [
          {
            kind: 'status',

            newColor: null,
            newValue: 'Done',
            oldColor: null,
            oldValue: 'To do',
          },
          {
            commentAction: null,
            diff: [
              {
                kind: 'removed',
                oldLine: 1,
                spans: [
                  { changed: false, text: '- List Item ' },
                  { changed: true, text: '3' },
                ],
                text: '- List Item 3',
              },
              {
                kind: 'added',
                newLine: 1,
                spans: [
                  { changed: false, text: '- List Item ' },
                  { changed: true, text: '4' },
                ],
                text: '- List Item 4',
              },
            ],
            kind: 'description',
          },
        ],
        createdAt: '2026-01-03T00:00:00Z',
        owner: { color: '#111', initials: 'A', name: 'Ada Lovelace' },
      },
    ],
  }))

  await mount(createDeps({ history: { load: loadHistory } }))

  expect(loadHistory).not.toHaveBeenCalled()
  await expect.element(page.getByLabelText('Write a comment')).toBeInTheDocument()
  await page.getByRole('tab', { name: 'History' }).click()

  expect(loadHistory).toHaveBeenCalledWith({ issueKey: 'ISS-1', page: 0 })
  await expect.element(page.getByText('Status:')).toBeInTheDocument()
  await expect.element(page.getByText('Done')).toBeInTheDocument()
  await page.getByText('Description', { exact: true }).click()
  const changes = page.getByLabelText('Description changes')
  await expect.element(changes).toHaveTextContent('List Item')
  await expect.element(changes.getByRole('deletion')).toHaveTextContent('3')
  await expect.element(changes.getByRole('insertion')).toHaveTextContent('4')
  await expect.element(page.getByRole('button', { name: 'Unified' })).not.toBeInTheDocument()
})

it('links the dialog heading to the issue page without a back button', async () => {
  await mount(createDeps(), undefined, undefined, true)

  await expect
    .element(page.getByRole('link', { name: 'ISS-1' }))
    .toHaveAttribute('href', '/organizations/acme-ab12/issues/ISS-1')
  await expect.element(page.getByRole('button', { name: 'Back' })).not.toBeInTheDocument()
  await expect.element(page.getByText('ISS-1', { exact: true })).toBeInTheDocument()
})

it('stays on the page after the issue is saved', async () => {
  const onBack = vi.fn<() => void>()
  const onDirtyChange = vi.fn<(dirty: boolean) => void>()
  const view = vi
    .fn<IssueDetailsDeps['view']>()
    .mockResolvedValueOnce(issue)
    .mockImplementation(() => new Promise(() => {}))
  await mount(
    createDeps({
      saveIssue: vi.fn<IssueDetailsDeps['saveIssue']>(async () => ({
        boardId: '12',
        boardIsBacklog: false,
        complete: true,
        content: 'Document the reproduction steps',
        issueKey: 'ISS-1',
        previousBoardId: '12',
        previousIssueKey: 'ISS-1',
        previousStatusId: '3',
        spaceKey: '7',
        statusId: '3',
        title: 'Fix the bug',
      })),
      view,
    }),
    onBack,
    onDirtyChange,
  )

  await page.getByLabelText('Content').fill('Document the reproduction steps')
  await vi.waitFor(() => expect(onDirtyChange).toHaveBeenLastCalledWith(true))
  await page.getByRole('button', { exact: true, name: 'Save' }).click()

  expect(onBack).not.toHaveBeenCalled()
  expect(onDirtyChange).toHaveBeenLastCalledWith(false)
  await expect.element(page.getByText('ISS-1', { exact: true })).toBeInTheDocument()
})

it('hands the issue to the agent and shows the new run', async () => {
  const view = vi
    .fn<IssueDetailsDeps['view']>()
    .mockResolvedValueOnce(issue)
    .mockResolvedValue({
      ...issue,
      agentRun: { failureReason: null, finishedAt: null, id: '5', state: 'ready' },
    })
  const deps = createDeps({ view })
  await mount(deps)

  await page.getByRole('button', { name: 'Hand to agent' }).click()

  expect(deps.agentRun.handOff).toHaveBeenCalledWith({ issueKey: 'ISS-1' })
  await expect.element(page.getByText('For agent')).toBeInTheDocument()
  await expect
    .element(
      page.getByRole('note', {
        name: "For agent: Handed to the agent: waits for the assignee's runner to pick it up.",
      }),
    )
    .toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Cancel run' })).toBeInTheDocument()
})

// Bullets the editor writes back as "- ": any write-back while nothing was edited would mark the page dirty.
const unnormalizedIssue: IssueDetailsViewModel = { ...issue, content: '* First\n* Second' }

it('does not mark an untouched issue dirty when it is handed to the agent', async () => {
  const onDirtyChange = vi.fn<(dirty: boolean) => void>()
  const view = vi
    .fn<IssueDetailsDeps['view']>()
    .mockResolvedValueOnce(unnormalizedIssue)
    .mockResolvedValue({
      ...unnormalizedIssue,
      agentRun: { failureReason: null, finishedAt: null, id: '5', state: 'ready' },
    })
  await mount(createDeps({ view }), undefined, onDirtyChange)

  await page.getByRole('button', { name: 'Hand to agent' }).click()

  await expect.element(page.getByRole('button', { name: 'Cancel run' })).toBeInTheDocument()
  expect(onDirtyChange).not.toHaveBeenCalledWith(true)
})

it('does not mark an untouched issue dirty when it is sent back to the agent', async () => {
  const onDirtyChange = vi.fn<(dirty: boolean) => void>()
  const view = vi
    .fn<IssueDetailsDeps['view']>()
    .mockResolvedValueOnce({
      ...unnormalizedIssue,
      agentHandOff: {
        available: false,
        blocker: 'issueStarted',
        canSendBack: true,
        missingStatusCategories: [],
      },
      agentRun: { failureReason: null, finishedAt: '2026-01-02T10:00:00Z', id: '5', state: 'done' },
      statusCategory: 'Review',
    })
    .mockResolvedValue({
      ...unnormalizedIssue,
      agentRun: { failureReason: null, finishedAt: null, id: '6', state: 'ready' },
    })
  await mount(createDeps({ view }), undefined, onDirtyChange)

  await page.getByRole('button', { name: 'Send back to agent' }).click()
  await page.getByLabelText("What's wrong").fill('The button is still blue.')
  await page.getByRole('button', { name: 'Send to agent' }).click()

  await expect.element(page.getByRole('button', { name: 'Cancel run' })).toBeInTheDocument()
  expect(onDirtyChange).not.toHaveBeenCalledWith(true)
})

it('cancels the open agent run after confirmation, leaving the untouched issue not dirty', async () => {
  const onDirtyChange = vi.fn<(dirty: boolean) => void>()
  const deps = createDeps({
    view: vi
      .fn<IssueDetailsDeps['view']>()
      .mockResolvedValueOnce({
        ...unnormalizedIssue,
        agentRun: { failureReason: null, finishedAt: null, id: '5', state: 'working' },
      })
      .mockResolvedValue({
        ...unnormalizedIssue,
        agentRun: { failureReason: null, finishedAt: null, id: '5', state: 'cancelled' },
      }),
  })
  // The confirmation is drawn by the app layout's host, which a bare page mount doesn't have.
  const confirmation = createConfirmation()
  const PageWithConfirmHost = defineComponent({
    setup: () => () => [
      h(BaseConfirmHost, {
        answer: confirmation.answer,
        cancelLabel: 'Cancel',
        dangerLabel: 'Delete',
        request: confirmation.pending.value,
      }),
      h(IssueDetails, {
        deps,
        issueKey: 'ISS-1',
        onBack: vi.fn<() => void>(),
        onDirtyChange,
        organizationRoutes: createOrganizationRoutes('acme-ab12'),
      }),
    ],
  })
  await vi.mocked(useConfirm).withImplementation(
    () => confirmation.ask,
    async () => {
      currentWrapper = await mountSuspended(PageWithConfirmHost, {
        attachTo: document.body,
        route: '/organizations/acme-ab12/issues/ISS-1',
      })

      await page.getByRole('button', { name: 'Cancel run' }).click()
      await page.getByRole('alertdialog').getByRole('button', { name: 'Stop agent' }).click()

      await vi.waitFor(() => expect(deps.agentRun.cancel).toHaveBeenCalledWith({ runId: '5' }))
      await expect.element(page.getByText('Agent cancelled')).toBeInTheDocument()
      expect(onDirtyChange).not.toHaveBeenCalledWith(true)
    },
  )
})

it('hides the hand-off when the backend does not allow it', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'notAllowed',
          canSendBack: false,
          missingStatusCategories: [],
        },
      })),
    }),
  )

  await expect.element(page.getByRole('heading', { name: 'Agent' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Hand to agent' })).not.toBeInTheDocument()
})

it('locks the fields but still lets anyone who can edit cancel the run', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'notAllowed',
          canSendBack: false,
          missingStatusCategories: [],
        },
        agentRun: { failureReason: null, finishedAt: null, id: '5', state: 'ready' },
      })),
    }),
  )

  await expect.element(page.getByRole('textbox', { name: 'Title' })).toBeDisabled()
  await expect
    .element(
      page.getByText(
        'Editing is locked while the agent has the issue. Cancel the run to change it.',
      ),
    )
    .toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Cancel run' })).toBeEnabled()
})

it('disables the hand-off and says which statuses the board lacks', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'boardNotReady',
          canSendBack: false,
          missingStatusCategories: ['InProgress', 'Review'],
        },
      })),
    }),
  )

  await expect.element(page.getByRole('button', { name: 'Hand to agent' })).toBeDisabled()
  await expect
    .element(
      page.getByRole('note', {
        name: 'Hand to agent: To hand issues to the agent, add statuses for these stages to the board: In progress, In review.',
      }),
    )
    .toBeInTheDocument()
})

it('disables the hand-off until the user has an API key for the runner', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'noApiKey',
          canSendBack: false,
          missingStatusCategories: [],
        },
      })),
    }),
  )

  await expect.element(page.getByRole('button', { name: 'Hand to agent' })).toBeDisabled()
  await expect
    .element(
      page.getByRole('note', {
        name: 'Hand to agent: Create an API key for your agent runner first: Organization profile → API keys.',
      }),
    )
    .toBeInTheDocument()
})

it('disables the hand-off of a started issue and says why', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'issueStarted',
          canSendBack: false,
          missingStatusCategories: [],
        },
      })),
    }),
  )

  await expect.element(page.getByRole('button', { name: 'Hand to agent' })).toBeDisabled()
  await expect
    .element(
      page.getByRole('note', {
        name: 'Hand to agent: Move the issue to a not started status to hand it to the agent.',
      }),
    )
    .toBeInTheDocument()
})

it('links the Links and Agent sections to their documentation', async () => {
  await mount(createDeps())

  await expect
    .element(
      page.getByRole('link', {
        name: 'Links: how it works (opens the documentation in a new tab)',
      }),
    )
    .toHaveAttribute('href', '/documentation/features/issue-links')
  await expect
    .element(
      page.getByRole('link', {
        name: 'Agent: how it works (opens the documentation in a new tab)',
      }),
    )
    .toHaveAttribute('href', '/documentation/integrations/agent-hand-off')
})

it('shows why a failed run gave up and how to try again', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'issueStarted',
          canSendBack: false,
          missingStatusCategories: [],
        },
        agentRun: {
          failureReason: 'Timed out after 60 min',
          finishedAt: '2026-01-02T10:00:00Z',
          id: '5',
          state: 'failed',
        },
      })),
    }),
  )

  await expect.element(page.getByRole('status')).toHaveTextContent(/Timed out after 60 min/)
  await expect.element(page.getByText('Agent failed')).not.toBeInTheDocument()
  await expect
    .element(page.getByText(/To try again, move the issue back to a not started status\./))
    .toBeInTheDocument()
})

it('shows a failed run of a completed issue as finished without the agent', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'issueStarted',
          canSendBack: false,
          missingStatusCategories: [],
        },
        agentRun: {
          failureReason: 'The runner was stopped',
          finishedAt: '2026-01-02T10:00:00Z',
          id: '5',
          state: 'failed',
        },
        statusCategory: 'Completed',
      })),
    }),
  )

  await expect.element(page.getByText('Finished without agent')).toBeInTheDocument()
  await expect.element(page.getByText(/The runner was stopped/)).not.toBeInTheDocument()
})

it('asks for a review when the agent is done and sends the issue back with a comment', async () => {
  const deps = createDeps({
    view: vi.fn<IssueDetailsDeps['view']>(async () => ({
      ...issue,
      agentHandOff: {
        available: false,
        blocker: 'issueStarted',
        canSendBack: true,
        missingStatusCategories: [],
      },
      agentRun: { failureReason: null, finishedAt: '2026-01-02T10:00:00Z', id: '5', state: 'done' },
      statusCategory: 'Review',
    })),
  })
  await mount(deps)

  await expect.element(page.getByText('Agent done · review')).toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Hand to agent' })).not.toBeInTheDocument()

  await page.getByRole('button', { name: 'Send back to agent' }).click()
  await page.getByLabelText("What's wrong").fill('  The button is still blue.  ')
  await page.getByRole('button', { name: 'Send to agent' }).click()

  await vi.waitFor(() =>
    expect(deps.agentRun.sendBack).toHaveBeenCalledWith({
      comment: 'The button is still blue.',
      issueKey: 'ISS-1',
    }),
  )
})

it('reloads the issue and its comments after sending it back', async () => {
  const deps = createDeps({
    view: vi.fn<IssueDetailsDeps['view']>(async () => ({
      ...issue,
      agentHandOff: {
        available: false,
        blocker: 'issueStarted',
        canSendBack: true,
        missingStatusCategories: [],
      },
      agentRun: { failureReason: null, finishedAt: '2026-01-02T10:00:00Z', id: '5', state: 'done' },
      statusCategory: 'Review',
    })),
  })
  await mount(deps)
  await vi.waitFor(() => expect(deps.comments.load).toHaveBeenCalledTimes(1))
  const viewCalls = vi.mocked(deps.view).mock.calls.length

  await page.getByRole('button', { name: 'Send back to agent' }).click()
  await page.getByLabelText("What's wrong").fill('The button is still blue.')
  await page.getByRole('button', { name: 'Send to agent' }).click()

  await vi.waitFor(() => expect(deps.comments.load).toHaveBeenCalledTimes(2))
  expect(vi.mocked(deps.view).mock.calls.length).toBeGreaterThan(viewCalls)
})

it('keeps the agent badge once the issue moved on or the run was cancelled', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'issueStarted',
          canSendBack: true,
          missingStatusCategories: [],
        },
        agentRun: {
          failureReason: null,
          finishedAt: '2026-01-02T10:00:00Z',
          id: '5',
          state: 'done',
        },
        statusCategory: 'Completed',
      })),
    }),
  )

  await expect.element(page.getByText('Done by agent')).toBeInTheDocument()
})

it('shows a cancelled run as cancelled', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentRun: {
          failureReason: null,
          finishedAt: '2026-01-02T10:00:00Z',
          id: '5',
          state: 'cancelled',
        },
      })),
    }),
  )

  await expect.element(page.getByText('Agent cancelled')).toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Hand to agent' })).toBeEnabled()
})

it('says the agent waits for the open blockers', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        links: [
          {
            issueKey: 'ISS-2',
            relation: 'blockedBy',
            statusCategory: 'InProgress',
            statusColor: '#111',
            statusLabel: 'In progress',
            title: 'Do this first',
          },
          {
            issueKey: 'ISS-3',
            relation: 'blockedBy',
            statusCategory: 'Completed',
            statusColor: '#222',
            statusLabel: 'Done',
            title: 'Already done',
          },
        ],
      })),
    }),
  )

  await expect
    .element(page.getByText('Blocked by ISS-2: the agent starts once they are completed.'))
    .toBeInTheDocument()
})

it('hides the agent actions when the issue cannot be edited', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        agentHandOff: {
          available: false,
          blocker: 'notAllowed',
          canSendBack: false,
          missingStatusCategories: [],
        },
        canEdit: false,
      })),
    }),
  )

  await expect.element(page.getByRole('heading', { name: 'Agent' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Hand to agent' })).not.toBeInTheDocument()
})

it('hides the actions when the issue cannot be edited', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({ ...issue, canEdit: false })),
    }),
  )

  await expect
    .element(page.getByRole('button', { exact: true, name: 'Save' }))
    .not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Delete issue' })).not.toBeInTheDocument()
})

it('reloads the issue when the failed request is retried', async () => {
  const view = vi
    .fn<IssueDetailsDeps['view']>()
    .mockRejectedValueOnce(new ApiError(403))
    .mockResolvedValue(issue)

  await mount(createDeps({ view }))

  await page.getByRole('button', { name: 'Try again' }).click()

  await expect.element(page.getByText('ISS-1', { exact: true })).toBeInTheDocument()
})

it('lists the issue links by what they mean and removes one', async () => {
  const remove = vi.fn<IssueDetailsDeps['links']['remove']>(async () => {})
  const view = vi.fn<IssueDetailsDeps['view']>(async () => ({
    ...issue,
    links: [
      {
        issueKey: 'ISS-2',
        relation: 'blockedBy' as const,
        statusCategory: 'InProgress' as const,
        statusColor: '#444',
        statusLabel: 'Doing',
        title: 'Build the API',
      },
    ],
  }))
  await mount(createDeps({ links: { ...createDeps().links, remove }, view }))

  await expect.element(page.getByRole('heading', { name: 'Blocked by' })).toBeInTheDocument()
  await expect.element(page.getByText('Build the API')).toBeInTheDocument()

  await page.getByRole('button', { name: 'Remove the link to ISS-2' }).click()

  expect(remove).toHaveBeenCalledWith({ issueKey: 'ISS-1', otherIssueKey: 'ISS-2' })
  expect(view).toHaveBeenCalledTimes(2)
})

it('adds a link to an issue picked from the suggestions', async () => {
  const add = vi.fn<IssueDetailsDeps['links']['add']>(async () => ({ outcome: 'added' as const }))
  const searchIssues = vi.fn<IssueDetailsDeps['links']['searchIssues']>(async () => ({
    issues: [
      { issueKey: 'ISS-1', title: 'Fix the bug' },
      { issueKey: 'ISS-7', title: 'Build the API' },
    ],
    outcome: 'found' as const,
  }))
  await mount(createDeps({ links: { ...createDeps().links, add, searchIssues } }))

  await page.getByRole('button', { name: 'Add link' }).click()
  await page.getByRole('combobox', { name: 'Issue' }).fill('api')
  await page.getByRole('option', { name: /ISS-7/ }).click()
  await page.getByRole('button', { exact: true, name: 'Add' }).click()

  expect(searchIssues).toHaveBeenCalledWith(expect.objectContaining({ search: 'api' }))
  // The issue itself is not suggested.
  expect(page.getByRole('option', { name: /ISS-1/ }).all()).toHaveLength(0)
  expect(add).toHaveBeenCalledWith({
    issueKey: 'ISS-1',
    otherIssueKey: 'ISS-7',
    relation: 'blockedBy',
  })
  await expect.element(page.getByRole('combobox', { name: 'Issue' })).not.toBeInTheDocument()
})

it('keeps the link fields open when no such issue is found', async () => {
  const add = vi.fn<IssueDetailsDeps['links']['add']>(async () => ({
    outcome: 'notFound' as const,
  }))
  await mount(createDeps({ links: { ...createDeps().links, add } }))

  await page.getByRole('button', { name: 'Add link' }).click()
  await page.getByRole('combobox', { name: 'Issue' }).fill('ISS-404')
  // Enter adds the typed key; the suggestion list's "No issues found" covers the Add button.
  await userEvent.keyboard('{Enter}')

  await expect.element(page.getByText('No issue ISS-404 that you can see')).toBeInTheDocument()
  await expect.element(page.getByRole('combobox', { name: 'Issue' })).toBeInTheDocument()
})

it('shows the Telegram message the issue was created from, with a link to it', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        source: {
          chatTitle: 'Team',
          isPrivateChat: false,
          messageUrl: 'https://t.me/team_chat/12',
        },
      })),
    }),
  )

  await expect.element(page.getByText('Created via', { exact: true })).toBeInTheDocument()
  await expect.element(page.getByText('Team', { exact: true })).toBeInTheDocument()
  await expect.element(page.getByRole('img', { name: 'Created from Telegram' })).toBeInTheDocument()
  await expect
    .element(page.getByRole('link', { name: 'Open message in Telegram' }))
    .toHaveAttribute('href', 'https://t.me/team_chat/12')
})

it('shows the Telegram source without a link when Telegram has none', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        source: {
          chatTitle: 'Team',
          isPrivateChat: false,
          messageUrl: null,
        },
      })),
    }),
  )

  await expect.element(page.getByText('Team', { exact: true })).toBeInTheDocument()
  await expect
    .element(page.getByRole('link', { name: 'Open message in Telegram' }))
    .not.toBeInTheDocument()
})

it('names the private chat with the bot as the source', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        source: {
          chatTitle: null,
          isPrivateChat: true,
          messageUrl: null,
        },
      })),
    }),
  )

  await expect.element(page.getByText('private chat with the bot')).toBeInTheDocument()
})

it('shows no source when the API sends none', async () => {
  await mount(createDeps())

  await expect.element(page.getByText('ISS-1', { exact: true })).toBeInTheDocument()
  await expect.element(page.getByText('Created via', { exact: true })).not.toBeInTheDocument()
})

it('names the key an issue created through MCP was created with as its source', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        createdVia: { keyName: 'My laptop', kind: 'mcp' },
      })),
    }),
  )

  await expect.element(page.getByText('My laptop', { exact: true })).toBeInTheDocument()
  await expect
    .element(page.getByRole('img', { name: 'Created via MCP · My laptop' }))
    .toBeInTheDocument()
})

it('names the agent an issue was created by as its source', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        createdVia: { keyName: 'Claude Code agent (dev-laptop)', kind: 'agent' },
      })),
    }),
  )

  await expect
    .element(page.getByText('Claude Code agent (dev-laptop)', { exact: true }))
    .toBeInTheDocument()
  await expect
    .element(page.getByRole('img', { name: 'Created by agent · Claude Code agent (dev-laptop)' }))
    .toBeInTheDocument()
})

it('shows the web app as the source of an issue created there', async () => {
  await mount(
    createDeps({
      view: vi.fn<IssueDetailsDeps['view']>(async () => ({
        ...issue,
        createdVia: { keyName: null, kind: 'web' },
      })),
    }),
  )

  await expect.element(page.getByText('Web app', { exact: true })).toBeInTheDocument()
  await expect
    .element(page.getByRole('img', { name: 'Created in the web app' }))
    .toBeInTheDocument()
})
