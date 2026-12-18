import type { EventProps, Sentence } from './describeEvent'

import type { AppEvents } from '~/libs/analytics/adapters'
import { listDetails } from '../utils/listDetails'
import { quoteShow } from '../utils/quote'
import { readText } from '../utils/readProp'

export type TicketEventName = Extract<keyof AppEvents, `ticket_${string}`>

const SENTENCES: Record<TicketEventName, (props: EventProps) => Sentence> = {
  ticket_purchase_started: (props) => ({
    text: `Started buying a ticket for ${quoteShow(props)}`,
    details: [],
  }),
  ticket_purchased: (props) => {
    const seat = readText(props, 'seatId')
    return {
      text: `Bought a ticket for ${quoteShow(props)}`,
      details: listDetails(
        readText(props, 'theaterName'),
        seat !== null && `seat ${seat}`,
      ),
    }
  },
  ticket_purchase_failed: (props) => ({
    text: `Couldn’t buy a ticket for ${quoteShow(props)}`,
    details: [],
  }),
}

/** Buying tickets, in words; `null` for other events. */
export function describeTicketEvent(
  name: string,
  props: EventProps,
): Sentence | null {
  return Object.hasOwn(SENTENCES, name)
    ? SENTENCES[name as TicketEventName](props)
    : null
}
