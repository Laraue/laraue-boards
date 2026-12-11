import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import type { AttributeIconName } from '#layers/workspace/app/shared/constants/attributeIcons'

import AppIconPicker from './AppIconPicker.vue'

let currentWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

afterEach(async () => {
  await currentWrapper?.unmount()
  currentWrapper = undefined
})

it('returns the icon picked by the user and closes the list', async () => {
  const onUpdate = vi.fn<(icon: AttributeIconName) => void>()
  currentWrapper = await mountSuspended(AppIconPicker, {
    attachTo: document.body,
    props: { modelValue: 'Tag', 'onUpdate:modelValue': onUpdate },
  })

  await page.getByRole('button', { name: 'Tag' }).click()
  await page.getByRole('option', { name: 'Calendar' }).click()

  expect(onUpdate).toHaveBeenCalledWith('Calendar')
  await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
})
