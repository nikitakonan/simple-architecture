import { render } from '@testing-library/react'

import { ToastModel } from './models/ToastModel'

import { Toast } from '..'

describe('Toast', () => {
  it('shows the message in a live region', () => {
    render(<Toast message="Added “Lost” to favorites" messageId={1} />)

    const toast = new ToastModel()
    expect(toast.status).toHaveTextContent('Added “Lost” to favorites')
  })

  it('keeps an empty live region without a message', () => {
    render(<Toast message={null} />)

    const toast = new ToastModel()
    expect(toast.status).toBeEmptyDOMElement()
  })
})
