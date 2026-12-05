// How an issue was created. keyName names the API key it was created with (mcp);
// null for telegram, web and onboarding (the hint cards sign-up creates, BRD-398), or when the key was deleted.
export type IssueSource = {
  keyName: null | string
  kind: 'mcp' | 'onboarding' | 'telegram' | 'web'
}
