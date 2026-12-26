import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ApiError } from '../src/lib/http.js'
import { page, renderApp, signedOut, student, teacher } from './renderApp.jsx'

const lists = { 'GET /assignments': page([]), 'GET /assignments/subjects': { data: [] } }

describe('access', () => {
  it('sends visitors to login and back to the page they wanted', async () => {
    const { user, router, inputs } = renderApp('/teacher?mine=true', {
      ...lists,
      'GET /auth/me': signedOut,
      'POST /auth/login': { data: teacher },
    })
    await user.type(await screen.findByLabelText(/email/i), 'tina@example.com')
    await user.type(screen.getByLabelText(/password/i), 'secret-password')
    await user.click(screen.getByRole('button', { name: 'Log In' }))
    expect(await screen.findByRole('heading', { name: 'Teacher Dashboard' })).toBeVisible()
    expect(router.state.location.search).toBe('?mine=true')
    expect(inputs('POST /auth/login')).toEqual([{ email: 'tina@example.com', password: 'secret-password' }])
  })

  it('keeps a session across reloads and sends users to their own dashboard', async () => {
    const { router } = renderApp('/teacher', { ...lists, 'GET /auth/me': { data: student } })
    expect(await screen.findByRole('heading', { name: 'Student Dashboard' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/student')
  })

  it('returns to login when the session expires', async () => {
    renderApp('/student', { ...lists, 'GET /auth/me': { data: student }, 'GET /assignments': signedOut })
    expect(await screen.findByRole('heading', { name: 'Log In' })).toBeVisible()
  })

  it('logs out', async () => {
    const { user, router } = renderApp('/student', {
      ...lists,
      'GET /auth/me': { data: student },
      'POST /auth/logout': {},
    })
    await user.click(await screen.findByRole('button', { name: 'Log out' }))
    expect(await screen.findByRole('link', { name: 'Create Account' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/')
  })

  it('shows a not-found page', async () => {
    renderApp('/nope', { 'GET /auth/me': signedOut })
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible()
  })
})

describe('login form', () => {
  it('shows missing fields, then a rejected login', async () => {
    const { user } = renderApp('/login', {
      'GET /auth/me': signedOut,
      'POST /auth/login': new ApiError('Email or password is incorrect', { status: 401 }),
    })
    await user.click(await screen.findByRole('button', { name: 'Log In' }))
    const email = screen.getByLabelText(/email/i)
    expect(email).toHaveAccessibleDescription('Email is required')
    expect(email).toHaveFocus()
    await user.type(email, 'a@b.co')
    await user.type(screen.getByLabelText(/password/i), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Log In' }))
    expect(await screen.findByText('Email or password is incorrect')).toBeVisible()
  })
})

describe('sign-up form', () => {
  const fill = async (user) => {
    await user.type(await screen.findByLabelText(/^name/i), 'Sam')
    await user.type(screen.getByLabelText(/email/i), 'sam@example.com')
    await user.type(screen.getByLabelText(/password/i), 'long-enough')
  }

  it('signs a student in without sending an empty teacher code', async () => {
    const { user, inputs } = renderApp('/signup', {
      ...lists,
      'GET /auth/me': signedOut,
      'POST /auth/signup': { data: student },
    })
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Sign Up' }))
    expect(await screen.findByRole('heading', { name: 'Student Dashboard' })).toBeVisible()
    expect(inputs('POST /auth/signup')).toEqual([
      { name: 'Sam', email: 'sam@example.com', password: 'long-enough' },
    ])
  })

  it('shows a rejected invite code next to its field', async () => {
    const { user } = renderApp('/signup', {
      'GET /auth/me': signedOut,
      'POST /auth/signup': new ApiError('Invalid', { status: 403, fieldErrors: { teacherCode: 'Code is not valid' } }),
    })
    await fill(user)
    const code = screen.getByLabelText(/invite code/i)
    await user.type(code, 'guess')
    await user.click(screen.getByRole('button', { name: 'Sign Up' }))
    await waitFor(() => expect(code).toBeInvalid())
    expect(code).toHaveAccessibleDescription(/Code is not valid/)
    expect(code).toHaveFocus()
  })
})
