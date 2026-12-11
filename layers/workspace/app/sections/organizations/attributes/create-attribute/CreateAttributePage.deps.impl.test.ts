import { assert, test } from 'vitest'

import { createTestApiClient } from '#infrastructure/api/testApiClient'

import { createCreateAttributePageDeps } from './CreateAttributePage.deps.impl'

test('sends list values for a list attribute', async () => {
  const { client, requests } = createTestApiClient(() => 42)

  await createCreateAttributePageDeps(client).create({
    color: '#fff',
    data: { listValues: ['Low', 'High'], type: 'list' },
    icon: 'Tag',
    name: 'Severity',
  })
  assert.deepEqual(await requests[0]!.json(), {
    color: '#fff',
    icon: 'Tag',
    listValues: [{ name: 'Low' }, { name: 'High' }],
    name: 'Severity',
    type: 'List',
  })
})

test('maps scalar attribute types', async () => {
  const { client, requests } = createTestApiClient(() => 42)

  await createCreateAttributePageDeps(client).create({
    color: '#fff',
    data: { type: 'text' },
    icon: 'Tag',
    name: 'Priority',
  })
  await createCreateAttributePageDeps(client).create({
    color: '#fff',
    data: { type: 'integer' },
    icon: 'Tag',
    name: 'Estimate',
  })
  await createCreateAttributePageDeps(client).create({
    color: '#fff',
    data: { type: 'decimal' },
    icon: 'Tag',
    name: 'Cost',
  })
  await createCreateAttributePageDeps(client).create({
    color: '#fff',
    data: { type: 'date' },
    icon: 'Tag',
    name: 'Due',
  })
  await createCreateAttributePageDeps(client).create({
    color: '#fff',
    data: { type: 'dateTime' },
    icon: 'Tag',
    name: 'Starts',
  })

  assert.deepEqual(await requests[0]!.json(), {
    color: '#fff',
    icon: 'Tag',
    listValues: null,
    name: 'Priority',
    type: 'Text',
  })
  assert.deepEqual(await requests[1]!.json(), {
    color: '#fff',
    icon: 'Tag',
    listValues: null,
    name: 'Estimate',
    type: 'Integer',
  })
  assert.deepEqual(await requests[2]!.json(), {
    color: '#fff',
    icon: 'Tag',
    listValues: null,
    name: 'Cost',
    type: 'Decimal',
  })
  assert.deepEqual(await requests[3]!.json(), {
    color: '#fff',
    icon: 'Tag',
    listValues: null,
    name: 'Due',
    type: 'Date',
  })
  assert.deepEqual(await requests[4]!.json(), {
    color: '#fff',
    icon: 'Tag',
    listValues: null,
    name: 'Starts',
    type: 'DateTime',
  })
})
