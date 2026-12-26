const DATE = { year: 'numeric', month: 'short', day: 'numeric' }

/** Deadlines are calendar days stored as UTC midnight, so they are shown in UTC. */
export const formatDeadline = (value) =>
  value ? new Date(value).toLocaleDateString('en-GB', { ...DATE, timeZone: 'UTC' }) : 'No deadline'

export const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString('en-GB', { ...DATE, hour: '2-digit', minute: '2-digit' }) : 'Unknown'

export const toDateInput = (value) => value?.split('T')[0] ?? ''
