import { driver } from 'driver.js'
import { nextTick, onMounted, onScopeDispose, ref, watch } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'

export type TourStep = {
  description: string
  placement?: 'bottom' | 'left' | 'right' | 'top'
  target?: string
  title: string
}

export type TourStatus = 'completed' | 'dismissed'

/**
 * One tour of a user's set (BRD-398): shown the first time it is `due` for them, wherever that is, and
 * never again once finished or closed.
 */
export type Tour = {
  due: () => boolean
  state: TourStateDeps
  steps: () => TourStep[]
}

export type TourStateDeps = {
  loadStatus: () => Promise<TourStatus | undefined>
  saveStatus: (status: TourStatus) => Promise<void>
}

const animate = (): boolean => !matchMedia('(prefers-reduced-motion: reduce)').matches

/** Driver renders a bare &times; glyph; the app uses Tabler icons everywhere else. */
const renderCloseIcon = (popover: { closeButton: HTMLElement }): void => {
  popover.closeButton.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 2 8 8M8 2 2 8"/></svg>'
}

export const useTour = ({ ready, tours }: { ready: () => boolean; tours: Tour[] }): void => {
  const { t } = useI18n({
    en: {
      back: 'Back',
      next: 'Next',
      progress: '{{current}} of {{total}}',
      startWorking: 'Start working',
    },
    ru: {
      back: 'Назад',
      next: 'Далее',
      progress: '{{current}} из {{total}}',
      startWorking: 'Начать работу',
    },
  })
  let activeTour: ReturnType<typeof driver> | undefined
  let disposed = false
  let running = false
  // Tours already seen, or shown on this page: never asked about again.
  const settled = new Set<Tour>()
  const mounted = ref(false)

  const startTour = (steps: TourStep[]): Promise<TourStatus | undefined> =>
    new Promise((resolve) => {
      activeTour = driver({
        animate: animate(),
        disableActiveInteraction: true,
        doneBtnText: t('startWorking'),
        duration: 200,
        nextBtnText: t('next'),
        onDestroyed: () => resolve(disposed ? undefined : 'dismissed'),
        onDoneClick: () => {
          resolve('completed')
          activeTour?.destroy()
        },
        onPopoverRender: renderCloseIcon,
        popoverClass: 'product-tour',
        popoverOffset: 24,
        prevBtnText: t('back'),
        progressText: t('progress'),
        showProgress: true,
        skipMissingElement: true,
        smoothScroll: animate(),
        stagePadding: 8,
        stageRadius: 12,
        steps: steps.map(({ description, placement, target, title }) => ({
          element: target,
          popover: { description, side: placement, title },
        })),
      })
      activeTour.drive()
    })

  // The tours due now and not seen yet run as one sequence; each saves its own state.
  const startDueTours = async (): Promise<void> => {
    if (!import.meta.client || !mounted.value || !ready() || running || disposed) {
      return
    }
    const due = tours.filter((tour) => !settled.has(tour) && tour.due())
    if (due.length === 0) {
      return
    }

    running = true
    try {
      const statuses = await Promise.all(due.map((tour) => tour.state.loadStatus()))
      if (disposed) {
        return
      }
      due.forEach((tour) => settled.add(tour))
      const unseen = due.filter((_, index) => !statuses[index])
      if (unseen.length === 0) {
        return
      }

      await nextTick()
      if (disposed) {
        return
      }
      const status = await startTour(unseen.flatMap((tour) => tour.steps()))
      if (status) {
        await Promise.all(unseen.map((tour) => tour.state.saveStatus(status)))
      }
    } finally {
      running = false
    }
  }

  onMounted(() => (mounted.value = true))

  // Checked again whenever a tour becomes due: a member given a space, or admin rights, gets its
  // tour without reloading.
  watch(
    [ready, mounted, () => tours.map((tour) => tour.due()).join()],
    startDueTours,
    { immediate: true },
  )

  onScopeDispose(() => {
    disposed = true
    activeTour?.destroy()
  })
}
