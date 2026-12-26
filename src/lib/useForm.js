import { useState } from 'react'

/** Focuses the first field in document order that has an error. */
const focusFirstInvalid = (form, errors) =>
  [...form.elements].find((element) => element.name && errors[element.name])?.focus()

/**
 * Small controlled-form helper. `validate` returns `{ field: message }`; `submit` may reject
 * with an error carrying `fieldErrors`, which are shown next to their fields.
 */
export function useForm({ initial, validate, submit }) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => {
      const { value } = event.target
      setValues((current) => ({ ...current, [name]: value }))
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
  })

  const showErrors = (form, found) => {
    setErrors(found)
    focusFirstInvalid(form, found)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    setFormError('')
    const found = validate(values)
    if (Object.keys(found).length > 0) return showErrors(form, found)
    try {
      await submit(values)
    } catch (error) {
      const fieldErrors = error.fieldErrors ?? {}
      const hasVisibleField = Object.keys(fieldErrors).some((name) => name in values)
      if (hasVisibleField) showErrors(form, fieldErrors)
      else setFormError(error.message)
    }
  }

  return { values, field, formError, handleSubmit }
}

/** `{ title: 'Title' }` -> errors for every listed field left blank. */
export const requireFields = (values, labels) =>
  Object.fromEntries(
    Object.entries(labels)
      .filter(([name]) => !values[name].trim())
      .map(([name, label]) => [name, `${label} is required`]),
  )
