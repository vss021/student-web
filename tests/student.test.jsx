import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ApiError } from '../src/lib/http.js'
import { essay, page, renderApp, student } from './renderApp.jsx'

const base = {
  'GET /auth/me': { data: student },
  'GET /assignments': page([essay]),
  'GET /assignments/subjects': { data: ['Geography', 'Maths'] },
  'GET /assignments/a1': { data: essay },
}
const open = async (user) => {
  await user.click(await screen.findByRole('button', { name: 'Essay' }))
  return screen.findByRole('dialog', { name: 'Assignment Details' })
}

describe('student dashboard', () => {
  it('opens details and submits work', async () => {
    const { user, inputs } = renderApp('/student', {
      ...base,
      'PUT /assignments/a1/submission': { message: 'Work submitted' },
    })
    const dialog = await open(user)
    expect(await within(dialog).findByText('Write 500 words')).toBeVisible()
    expect(within(dialog).getByText('1 Mar 2026')).toBeVisible()

    await user.click(within(dialog).getByRole('button', { name: 'Submit work' }))
    expect(within(dialog).getByLabelText('Your answer')).toHaveAccessibleDescription('Write an answer or add a link')
    await user.type(within(dialog).getByLabelText('Link to your work'), 'example.com')
    await user.click(within(dialog).getByRole('button', { name: 'Submit work' }))
    expect(await within(dialog).findByText(/full link starting with/)).toBeVisible()
    expect(inputs('PUT /assignments/a1/submission')).toEqual([])

    await user.clear(within(dialog).getByLabelText('Link to your work'))
    await user.type(within(dialog).getByLabelText('Your answer'), 'Rivers flow')
    await user.click(within(dialog).getByRole('button', { name: 'Submit work' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(inputs('PUT /assignments/a1/submission')).toEqual([{ text: 'Rivers flow', link: '' }])
    expect(inputs('GET /assignments').length).toBeGreaterThan(1)
  })

  it('shows marks and feedback, with no way to resubmit', async () => {
    const mySubmission = {
      text: 'Rivers flow',
      link: '',
      marks: 88,
      feedback: 'Nice',
      submittedAt: '2026-02-20T10:00:00Z',
      reviewedAt: '2026-02-21T10:00:00Z',
    }
    const { user } = renderApp('/student', { ...base, 'GET /assignments/a1': { data: { ...essay, mySubmission } } })
    const dialog = await open(user)
    expect(await within(dialog).findByText('Marks: 88/100')).toBeVisible()
    expect(within(dialog).getByText('Nice')).toBeVisible()
    expect(within(dialog).queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('explains when the teacher marked the work first', async () => {
    const { user } = renderApp('/student', {
      ...base,
      'PUT /assignments/a1/submission': new ApiError('Your teacher has already marked this work', { status: 409 }),
    })
    const dialog = await open(user)
    await user.type(await within(dialog).findByLabelText('Your answer'), 'Too late')
    await user.click(within(dialog).getByRole('button', { name: 'Submit work' }))
    expect(await screen.findByText('Your teacher has already marked this work')).toBeInTheDocument()
  })

  it('filters by search, subject and deadline, and clears', async () => {
    const { user, inputs, router } = renderApp('/student?page=3', {
      ...base,
      'GET /assignments': (params) => page(params.subject ? [] : [essay]),
    })
    await user.type(await screen.findByLabelText('Search'), 'riv')
    await waitFor(() => expect(inputs('GET /assignments').at(-1)).toEqual({ search: 'riv', page: 1, limit: 10 }))
    await user.selectOptions(screen.getByLabelText('Deadline'), 'Overdue')
    await user.selectOptions(screen.getByLabelText('Subject'), 'Maths')
    await waitFor(() =>
      expect(inputs('GET /assignments').at(-1)).toEqual({
        search: 'riv',
        subject: 'Maths',
        status: 'overdue',
        page: 1,
        limit: 10,
      }),
    )
    await user.click(await screen.findByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByRole('button', { name: 'Essay' })).toBeVisible()
    expect(router.state.location.search).toBe('')
    expect(screen.getByLabelText('Search')).toHaveValue('')
  })

  it('pages through results', async () => {
    const { user, inputs } = renderApp('/student', {
      ...base,
      'GET /assignments': ({ page: current }) => page([essay], { page: current, totalPages: 2 }),
    })
    await user.click(await screen.findByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Page 2 of 2')).toBeVisible()
    expect(inputs('GET /assignments').at(-1).page).toBe(2)
  })

  it('offers a retry when loading fails', async () => {
    let attempts = 0
    const { user } = renderApp('/student', {
      ...base,
      'GET /assignments': () => (++attempts === 1 ? new ApiError('Could not reach the server') : page([])),
    })
    await user.click(await screen.findByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('No assignments found.')).toBeVisible()
  })
})
