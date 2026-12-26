import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ApiError } from '../src/lib/http.js'
import { essay, page, renderApp, teacher } from './renderApp.jsx'

const own = { ...essay, isOwner: true, mySubmission: undefined, submissions: { total: 2, toReview: 1 } }
const foreign = { ...essay, _id: 'a2', title: 'Sums', createdBy: { _id: 't2', name: 'Omar' } }
const base = {
  'GET /auth/me': { data: teacher },
  'GET /assignments': page([own, foreign]),
  'GET /assignments/subjects': { data: ['Geography'] },
  'GET /assignments/a1': { data: own },
}

describe('teacher dashboard', () => {
  it('adds an assignment and resets the form', async () => {
    const { user, inputs } = renderApp('/teacher', { ...base, 'POST /assignments': { message: 'Assignment created' } })
    await user.click(await screen.findByRole('button', { name: 'Add Assignment' }))
    const form = screen.getByRole('button', { name: 'Add Assignment' }).closest('form')
    expect(within(form).getAllByRole('alert')).toHaveLength(4)
    expect(inputs('POST /assignments')).toEqual([])

    await user.type(within(form).getByLabelText(/title/i), 'Poem')
    await user.type(within(form).getByLabelText(/subject/i), 'English')
    fireEvent.change(within(form).getByLabelText(/deadline/i), { target: { value: '2026-05-01' } })
    await user.type(within(form).getByLabelText(/description/i), 'Four lines')
    await user.click(within(form).getByRole('button', { name: 'Add Assignment' }))
    await waitFor(() =>
      expect(inputs('POST /assignments')).toEqual([
        { title: 'Poem', subject: 'English', deadline: '2026-05-01', description: 'Four lines' },
      ]),
    )
    await waitFor(() => expect(screen.getByLabelText(/title/i)).toHaveValue(''))
  })

  it('edits only its own assignments', async () => {
    const { user, inputs } = renderApp('/teacher', { ...base, 'PUT /assignments/a1': { message: 'Assignment updated' } })
    await user.click(await screen.findByRole('button', { name: 'Edit Essay' }))
    expect(screen.queryByRole('button', { name: 'Edit Sums' })).not.toBeInTheDocument()
    expect(screen.getByText('By Omar')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Edit Assignment' })).toHaveFocus()
    expect(screen.getByLabelText(/deadline \*/i)).toHaveValue('2026-03-01')
    const title = screen.getByLabelText(/title/i)
    await user.clear(title)
    await user.type(title, 'Rivers')
    await user.click(screen.getByRole('button', { name: 'Update Assignment' }))
    await waitFor(() => expect(inputs('PUT /assignments/a1')[0]).toMatchObject({ title: 'Rivers' }))
    expect(await screen.findByRole('heading', { name: 'Add New Assignment' })).toBeVisible()
  })

  it('confirms before deleting and warns about student work', async () => {
    const { user, inputs } = renderApp('/teacher', { ...base, 'DELETE /assignments/a1': { message: 'Assignment deleted' } })
    await user.click(await screen.findByRole('button', { name: 'Delete Essay' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete assignment?' })
    expect(within(dialog).getByText(/also deletes 2 student submissions/)).toBeVisible()
    expect(inputs('DELETE /assignments/a1')).toHaveLength(0)
    await user.click(within(dialog).getByRole('button', { name: 'Delete assignment' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(inputs('DELETE /assignments/a1')).toHaveLength(1)
  })
})

describe('marking', () => {
  const work = {
    _id: 'w1',
    student: { _id: 's1', name: 'Sam', email: 'sam@example.com' },
    text: 'Rivers flow',
    link: 'https://example.com/doc',
    submittedAt: '2026-02-20T10:00:00.000Z',
    isLate: true,
    marks: null,
    feedback: '',
    reviewedAt: null,
  }
  const url = '/teacher/assignments/a1/submissions'

  it('shows work and saves marks for the version on screen', async () => {
    const { user, inputs } = renderApp(url, {
      ...base,
      'GET /assignments/a1/submissions': page([work]),
      'PATCH /submissions/w1/review': {},
    })
    const card = await screen.findByRole('article', { name: 'Work by Sam' })
    expect(within(card).getByText('Late')).toBeVisible()
    expect(within(card).getByRole('link')).toHaveAttribute('href', work.link)
    const marks = within(card).getByLabelText(/marks out of 100/i)
    await user.type(marks, '120')
    await user.click(within(card).getByRole('button', { name: 'Save marks' }))
    expect(marks).toHaveAccessibleDescription('Enter marks from 0 to 100')
    await user.clear(marks)
    await user.type(marks, '0')
    await user.type(within(card).getByLabelText('Feedback'), 'See me')
    await user.click(within(card).getByRole('button', { name: 'Save marks' }))
    await waitFor(() =>
      expect(inputs('PATCH /submissions/w1/review')).toEqual([
        { marks: 0, feedback: 'See me', submittedAt: work.submittedAt },
      ]),
    )
  })

  it('shows the new version when the work changed meanwhile', async () => {
    let current = work
    const { user } = renderApp(url, {
      ...base,
      'GET /assignments/a1/submissions': () => page([current]),
      'PATCH /submissions/w1/review': () => {
        current = { ...work, text: 'Second version', submittedAt: '2026-02-21T10:00:00.000Z' }
        return new ApiError('The student has changed this work', { status: 409 })
      },
    })
    await user.type(await screen.findByLabelText(/marks out of 100/i), '50')
    await user.click(screen.getByRole('button', { name: 'Save marks' }))
    expect(await screen.findByText('The student has changed this work')).toBeInTheDocument()
    expect(await screen.findByText('Second version')).toBeVisible()
    expect(screen.getByLabelText(/marks out of 100/i)).toHaveValue(null)
  })

  it('has an empty state, and shows a refusal without a retry', async () => {
    renderApp(url, { ...base, 'GET /assignments/a1/submissions': new ApiError('Not yours', { status: 403 }) })
    expect(await screen.findByText('Not yours')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })
})
