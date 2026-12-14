import { describe, expect, it } from 'vitest'

import { MAX_EVENTS, MAX_TEXT, parseEvents } from './parseEvents'
import { fakeEvent } from './testing/fakeEvent'

describe('parseEvents', () => {
  it('reads every event of the batch', () => {
    const events = [fakeEvent({ id: 'a' }), fakeEvent({ id: 'b', props: {} })]

    expect(parseEvents({ events })).toEqual({ ok: true, value: events })
  })

  it.each([null, 'text', [], {}, { events: 'none' }])(
    'refuses the body %j',
    (body) => {
      expect(parseEvents(body)).toEqual({
        ok: false,
        error: 'Send { "events": [...] }.',
      })
    },
  )

  it('refuses too many events at once', () => {
    const events = Array.from({ length: MAX_EVENTS + 1 }, () => fakeEvent())

    expect(parseEvents({ events }).ok).toBe(false)
  })

  it.each([
    ['not an object', null],
    ['a bad name', { ...fakeEvent(), name: 'Favorite Added' }],
    ['no id', { ...fakeEvent(), id: undefined }],
    ['a text time', { ...fakeEvent(), time: 'now' }],
    ['no visitor', { ...fakeEvent(), visitorId: '' }],
    ['nested props', { ...fakeEvent(), props: { show: { id: 1 } } }],
    ['a bad prop name', { ...fakeEvent(), props: { 'a b': 1 } }],
    ['no context', { ...fakeEvent(), context: undefined }],
  ])('drops an event with %s and keeps the others', (_, bad) => {
    expect(parseEvents({ events: [bad, fakeEvent()] })).toEqual({
      ok: true,
      value: [fakeEvent()],
    })
  })

  it('cuts long texts and leaves out unknown fields', () => {
    const event = {
      ...fakeEvent({ props: { stack: 'x'.repeat(MAX_TEXT + 1) } }),
      email: 'ann@mail.com',
    }

    expect(parseEvents({ events: [event] })).toEqual({
      ok: true,
      value: [fakeEvent({ props: { stack: 'x'.repeat(MAX_TEXT) } })],
    })
  })
})
