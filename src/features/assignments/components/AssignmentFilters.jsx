import { useEffect, useState } from 'react'
import { Field } from '../../../components/ui/Field.jsx'
import { useSubjects } from '../hooks/useAssignments.js'

const SEARCH_DELAY_MS = 300

function SearchField({ value, onSearch }) {
  const [text, setText] = useState(value)
  const [appliedValue, setAppliedValue] = useState(value)
  // Follow outside changes, such as "Clear filters" or the back button.
  if (value !== appliedValue) {
    setAppliedValue(value)
    if (value !== text.trim()) setText(value)
  }

  useEffect(() => {
    if (text.trim() === value) return undefined
    const timer = setTimeout(() => onSearch(text.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [text, value, onSearch])

  return (
    <Field
      label="Search"
      type="search"
      placeholder="Title or subject"
      maxLength={100}
      value={text}
      onChange={(event) => setText(event.target.value)}
    />
  )
}

export function AssignmentFilters({ filters, showOwner = false }) {
  const { values, change } = filters
  const { data: subjects = [] } = useSubjects()
  // Keep a subject from the URL selectable even when it no longer exists.
  const options = values.subject && !subjects.includes(values.subject) ? [values.subject, ...subjects] : subjects

  return (
    <div role="search" className={`mb-4 grid gap-3 sm:grid-cols-2 ${showOwner ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      <SearchField value={values.search} onSearch={(search) => change({ search })} />
      <Field as="select" label="Subject" value={values.subject} onChange={(e) => change({ subject: e.target.value })}>
        <option value="">All subjects</option>
        {options.map((subject) => (
          <option key={subject}>{subject}</option>
        ))}
      </Field>
      <Field as="select" label="Deadline" value={values.status} onChange={(e) => change({ status: e.target.value })}>
        <option value="">Any deadline</option>
        <option value="upcoming">Upcoming</option>
        <option value="overdue">Overdue</option>
      </Field>
      {showOwner && (
        <Field as="select" label="Created by" value={values.mine} onChange={(e) => change({ mine: e.target.value })}>
          <option value="">Any teacher</option>
          <option value="true">Me</option>
        </Field>
      )}
    </div>
  )
}
