import { assert, test } from 'vitest'

import {
  type IssueAttributeDto,
  mapIssueAttributes,
  mapIssueAttributeValues,
} from '#layers/workspace/app/shared/components/IssueAttributeFields/IssueAttributeFields.deps.impl'
import {
  toLocalIssueDateTime,
  toUtcIssueDateTime,
} from '#layers/workspace/app/shared/components/IssueAttributeFields/issueDateTime'
import {
  mapIssueFilters,
  mapRawIssueFilters,
} from '#layers/workspace/app/shared/components/IssueFilters/IssueFilters.deps.impl'
import { COLORS } from '#layers/workspace/app/shared/constants/colors'

const attributeDtos: IssueAttributeDto[] = [
  {
    color: COLORS.gray,
    icon: 'Tag',
    id: 1,
    isEnabled: true,
    listValues: [],
    name: 'Reference',
    showOnCard: true,
    type: 'Text',
  },
  {
    color: COLORS.amber,
    icon: 'Tag',
    id: 2,
    isEnabled: true,
    listValues: [
      { id: 3, name: 'High' },
      { id: 4, name: 'Low' },
    ],
    name: 'Priority',
    showOnCard: true,
    type: 'List',
  },
  {
    color: COLORS.blue,
    icon: 'Tag',
    id: 5,
    isEnabled: true,
    listValues: [],
    name: 'Estimate',
    showOnCard: true,
    type: 'Integer',
  },
  {
    color: COLORS.green,
    icon: 'Tag',
    id: 6,
    isEnabled: true,
    listValues: [],
    name: 'Cost',
    showOnCard: true,
    type: 'Decimal',
  },
  {
    color: COLORS.red,
    icon: 'Tag',
    id: 7,
    isEnabled: true,
    listValues: [],
    name: 'Due',
    showOnCard: true,
    type: 'Date',
  },
  {
    color: COLORS.purple,
    icon: 'Tag',
    id: 8,
    isEnabled: true,
    listValues: [],
    name: 'Starts',
    showOnCard: true,
    type: 'DateTime',
  },
]

test('maps issue attributes, filters, and values to API models', () => {
  const utcDateTime = new Date('2026-08-22T12:30').toISOString()

  assert.deepEqual(mapIssueAttributes(attributeDtos), [
    { color: COLORS.gray, icon: 'Tag', id: '1', name: 'Reference', type: 'text' },
    {
      color: COLORS.amber,
      icon: 'Tag',
      id: '2',
      name: 'Priority',
      options: [
        { label: 'High', value: '3' },
        { label: 'Low', value: '4' },
      ],
      type: 'list',
    },
    { color: COLORS.blue, icon: 'Tag', id: '5', name: 'Estimate', type: 'integer' },
    { color: COLORS.green, icon: 'Tag', id: '6', name: 'Cost', type: 'decimal' },
    { color: COLORS.red, icon: 'Tag', id: '7', name: 'Due', type: 'date' },
    { color: COLORS.purple, icon: 'Tag', id: '8', name: 'Starts', type: 'dateTime' },
  ])
  assert.deepEqual(
    mapIssueFilters([
      { attributeId: '1', searchString: 'ABC', type: 'text' },
      { attributeId: '2', type: 'list', valueIds: ['3', '4'] },
      { attributeId: '5', from: '1', to: '10', type: 'integer' },
      { attributeId: '6', from: '1.5', to: '9.5', type: 'decimal' },
      { attributeId: '7', from: '2026-08-01', to: '2026-08-31', type: 'date' },
      { attributeId: '8', from: '2026-08-22T12:30', type: 'dateTime' },
    ]),
    {
      1: { $type: 'string', searchString: 'ABC' },
      2: { $type: 'enum', ids: ['3', '4'] },
      5: { $type: 'integer', max: '10', min: '1' },
      6: { $type: 'decimal', max: '9.5', min: '1.5' },
      7: { $type: 'date', from: '2026-08-01', to: '2026-08-31' },
      8: { $type: 'datetime', from: utcDateTime, to: undefined },
    },
  )
  assert.deepEqual(
    mapRawIssueFilters({ 1: ['ABC'], 2: ['3', '4', '99'] }, mapIssueAttributes(attributeDtos)),
    {
      1: { $type: 'string', searchString: 'ABC' },
      2: { $type: 'enum', ids: ['3', '4'] },
    },
  )
  assert.deepEqual(
    mapIssueAttributeValues([
      { attributeId: '1', type: 'text', value: 'ABC' },
      { attributeId: '2', type: 'list', valueId: '3' },
      { attributeId: '6', type: 'decimal', value: '12.5' },
      { attributeId: '5', type: 'integer', value: '42' },
      { attributeId: '7', type: 'date', value: '2026-08-23' },
      { attributeId: '8', type: 'dateTime', value: '2026-08-22T12:30' },
    ]),
    [
      { $type: 'string', attributeId: 1, value: 'ABC' },
      { $type: 'enum', attributeId: 2, valueId: 3 },
      { $type: 'decimal', attributeId: 6, value: 12.5 },
      { $type: 'integer', attributeId: 5, value: 42 },
      { $type: 'date', attributeId: 7, value: '2026-08-23' },
      { $type: 'datetime', attributeId: 8, value: utcDateTime },
    ],
  )
})

test('converts issue date-times between client time and UTC', () => {
  const utc = '2026-01-22T12:30:00.000Z'
  const local = toLocalIssueDateTime(utc)

  assert.match(local, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
  assert.equal(toUtcIssueDateTime(`${local}:42`), utc)
})
