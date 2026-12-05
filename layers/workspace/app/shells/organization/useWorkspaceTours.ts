import type { Ref } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import type { TourStep } from '#layers/workspace/app/shared/composables/useTour'
import { useTour } from '#layers/workspace/app/shared/composables/useTour'

import type { AdminSection, AppLayoutData, WorkspaceTourStates } from './AppLayout.deps'

/**
 * The user's workspace tours (BRD-398). Each runs the first time the user can do what it shows, in
 * whichever organization that is: the basics once they see a space (a member who just joined sees
 * none until an admin gives access), creating spaces once they may, the admin section once they have
 * any admin right in a team organization (a personal one's settings can wait; creating a team
 * organization lands on its members). Due at once, they run as one sequence in that order. The basics
 * start with the Getting started board when there is one: its cards teach the rest by being done.
 */
export const useWorkspaceTours = (
  data: Readonly<Ref<AppLayoutData | undefined>>,
  states: WorkspaceTourStates,
): void => {
  const { t } = useI18n({
    en: {
      adminAttributes: 'Set up the fields issues have.',
      adminBilling: 'See the plan and payments.',
      adminDescription: 'Here you manage {organization}.',
      adminMembers:
        'Invite people and choose which spaces each of them sees: someone who joins sees nothing until you give them access.',
      adminMove: 'Move issues between spaces in bulk.',
      adminSettings: 'Rename the organization and change its settings.',
      adminTitle: 'Organization admin',
      boardDescription:
        'Your personal organization has a board of hint cards, one for each first step. Do what a card says, then drag it to Done.',
      boardTitle: 'Start with the hint cards',
      createSpaceDescription: 'Add a space for each new project.',
      createSpaceTitle: 'Spaces for your projects',
      organizationDescription:
        'Switch between organizations here. {organization} has its own spaces and issues, and your personal organization stays just for you.',
      organizationTitle: 'Your organizations',
      personalOrganizationDescription:
        'Switch between organizations here. {organization} is just for you; to work with others, create a team organization.',
      spacesDescription:
        'A space is a project or an area of work. Its backlog keeps issues you haven’t planned yet, and its boards show what stage each issue is at.',
      spacesTitle: 'Spaces, backlog, and boards',
    },
    ru: {
      adminAttributes: 'Настраивайте поля задач.',
      adminBilling: 'Смотрите тариф и платежи.',
      adminDescription: 'Здесь вы управляете организацией {organization}.',
      adminMembers:
        'Приглашайте людей и выбирайте, какие пространства видит каждый: присоединившийся не видит ничего, пока вы не дадите доступ.',
      adminMove: 'Переносите задачи между пространствами пачкой.',
      adminSettings: 'Меняйте название и настройки организации.',
      adminTitle: 'Администрирование',
      boardDescription:
        'В личной организации есть доска с карточками-подсказками, по одной на каждый первый шаг. Сделайте, что написано в карточке, и перетащите её в «Готово».',
      boardTitle: 'Начните с карточек-подсказок',
      createSpaceDescription: 'Добавляйте пространство для каждого нового проекта.',
      createSpaceTitle: 'Пространства для проектов',
      organizationDescription:
        'Здесь можно переключаться между организациями. У {organization} свои пространства и задачи, а личная организация остаётся только вашей.',
      organizationTitle: 'Ваши организации',
      personalOrganizationDescription:
        'Здесь можно переключаться между организациями. {organization} — только для вас; чтобы работать с другими, создайте командную организацию.',
      spacesDescription:
        'Пространство — это проект или направление работы. В его бэклоге лежат задачи, которые ещё не запланированы, а на досках видно, на каком этапе каждая задача.',
      spacesTitle: 'Пространства, бэклог и доски',
    },
  })

  const basicsSteps = ({ organization }: AppLayoutData): TourStep[] => [
    // Not pinned to the board: the tour can start on any page.
    ...(organization.hasGettingStartedBoard
      ? [{ description: t('boardDescription'), title: t('boardTitle') }]
      : []),
    {
      description: t(
        organization.isPersonal ? 'personalOrganizationDescription' : 'organizationDescription',
        { organization: organization.name },
      ),
      placement: 'right',
      target: '[data-tour="organization-switcher"]',
      title: t('organizationTitle'),
    },
    {
      description: t('spacesDescription'),
      placement: 'right',
      target: '[data-tour="spaces"]',
      title: t('spacesTitle'),
    },
  ]

  // Only what this user can reach in the admin section: a sentence per section, and a new section
  // won't compile without one.
  const adminSteps = ({ organization }: AppLayoutData): TourStep[] => {
    const sectionTexts: Record<AdminSection, string> = {
      attributes: t('adminAttributes'),
      dataMovement: t('adminMove'),
      general: t('adminSettings'),
      permissions: t('adminMembers'),
      transactions: t('adminBilling'),
    }
    return [
      {
        description: [
          t('adminDescription', { organization: organization.name }),
          ...organization.adminSections.map((section) => sectionTexts[section]),
        ].join(' '),
        placement: 'right',
        target: '[data-tour="organization-settings"]',
        title: t('adminTitle'),
      },
    ]
  }

  const when = (condition: (current: AppLayoutData) => boolean) => (): boolean =>
    data.value !== undefined && condition(data.value)
  const stepsOf = (build: (current: AppLayoutData) => TourStep[]) => (): TourStep[] =>
    data.value ? build(data.value) : []

  useTour({
    // The sidebar is a drawer on a phone, so the tours are for wider screens.
    ready: () => import.meta.client && data.value !== undefined && innerWidth > 760,
    tours: [
      {
        due: when((current) => current.spaces.length > 0),
        state: states.basics,
        steps: stepsOf(basicsSteps),
      },
      {
        due: when((current) => current.organization.canCreateSpaces),
        state: states.createSpaces,
        steps: () => [
          {
            description: t('createSpaceDescription'),
            placement: 'right',
            target: '[data-tour="create-space"]',
            title: t('createSpaceTitle'),
          },
        ],
      },
      {
        due: when(
          ({ organization }) => !organization.isPersonal && organization.adminSections.length > 0,
        ),
        state: states.admin,
        steps: stepsOf(adminSteps),
      },
    ],
  })
}
