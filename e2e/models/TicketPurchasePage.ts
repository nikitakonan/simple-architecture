import type { Page } from '@playwright/test'

export class TicketPurchasePage {
  private readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  async signIn(email: string) {
    await this.page
      .getByRole('button', { name: 'Sign in', exact: true })
      .click()
    await this.page.getByRole('textbox', { name: 'Email' }).fill(email)
    await this.page
      .getByRole('button', { name: 'Sign in', exact: true })
      .click()
  }

  async openCheckout(show: string) {
    await this.page
      .getByRole('searchbox', { name: 'Search TV shows by title' })
      .fill(show)
    await this.page
      .getByRole('button', { name: `Buy a ticket for ${show}`, exact: true })
      .click()
  }

  async chooseTheater(name: string) {
    await this.page
      .getByRole('list', { name: 'Theaters' })
      .getByRole('button', { name })
      .click()
  }

  async chooseSecondShowtime() {
    const showtime = this.page
      .getByRole('list', { name: 'Showtimes' })
      .getByRole('button')
      .nth(1)
    const label = (await showtime.textContent())?.trim()
    if (!label) throw new Error('The second showtime has no label.')
    await showtime.click()
    return label
  }

  async chooseSeat(row: string, number: number) {
    await this.page
      .getByRole('button', { name: `Row ${row}, seat ${number}`, exact: true })
      .click()
  }

  async confirmPurchase() {
    await this.page
      .getByRole('button', { name: 'Buy ticket', exact: true })
      .click()
  }

  get ticketsTab() {
    return this.page.getByRole('link', { name: 'Tickets', exact: true })
  }

  ticketFor(show: string) {
    return this.page.getByRole('listitem').filter({
      has: this.page.getByRole('heading', { name: show, exact: true }),
    })
  }
}
