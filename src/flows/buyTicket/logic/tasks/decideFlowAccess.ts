export type FlowAccess = 'waiting' | 'open' | 'closed'

type FlowAccessInput = {
  /** The flags have loaded once: until then an off flag means nothing. */
  flagsReady: boolean
  /** The `buyTicket` flag, which hides the flow while it is being built. */
  enabled: boolean
}

/** Whether the flow opens, waits for the flags, or sends the user away. */
export function decideFlowAccess({
  flagsReady,
  enabled,
}: FlowAccessInput): FlowAccess {
  if (enabled) return 'open'
  return flagsReady ? 'closed' : 'waiting'
}
