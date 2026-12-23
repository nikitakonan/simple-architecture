import { screen } from '@testing-library/react'

export class StarButtonModel {
  private readonly name: string

  constructor(name: string) {
    this.name = name
  }

  get button() {
    return screen.getByRole('button', { name: this.name })
  }
}
