import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

import { TicketPurchasePage } from './models/TicketPurchasePage.ts'

test('buys a ticket for a TVmaze show and keeps it after reload', async ({
  page,
  request,
}) => {
  const flags = await request.get(
    'http://localhost:8788/flags/set?buyTicket=true',
  )
  await expect(flags).toBeOK()

  const show = 'Breaking Bad'
  const theater = 'Lumen Hall'
  const checkout = new TicketPurchasePage(page)

  await page.goto('/')
  await checkout.signIn(`e2e-${randomUUID()}@example.com`)
  await checkout.openCheckout(show)
  await checkout.chooseTheater(theater)
  const showtime = await checkout.chooseSecondShowtime()
  await checkout.chooseSeat('B', 2)
  await checkout.confirmPurchase()

  await expect(checkout.ticketsTab).toHaveAttribute('aria-current', 'page')
  const ticket = checkout.ticketFor(show)
  await expect(ticket).toBeVisible()
  await expect(ticket).toContainText(`${theater} · Seat B2`)
  await expect(ticket).toContainText(showtime)

  await page.reload()
  await expect(checkout.ticketsTab).toHaveAttribute('aria-current', 'page')
  await expect(ticket).toBeVisible()
  await expect(ticket).toContainText(`${theater} · Seat B2`)
  await expect(ticket).toContainText(showtime)
})
