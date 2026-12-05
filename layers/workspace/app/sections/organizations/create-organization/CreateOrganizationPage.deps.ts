export type CreateOrganizationInput = {
  color: string
  name: string
  slug: string
  /** The first space's key; omitted, the backend takes it from the name. */
  spaceKey?: string
}

export type CreatedOrganization = {
  organizationKey: string
}

export type CreateOrganizationPageDeps = {
  create: (input: CreateOrganizationInput) => Promise<CreatedOrganization>
}
