import { screen } from '@testing-library/react'

export class ToastModel {
  get status() {
    return screen.getByRole('status')
  }
}
