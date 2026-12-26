import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom has no modal dialogs or scrolling.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true
}
HTMLDialogElement.prototype.close = function close() {
  this.open = false
}
window.scrollTo = vi.fn()

// Lazy pages can take over the default second to load on a busy machine.
configure({ asyncUtilTimeout: 8_000 })
afterEach(cleanup)
