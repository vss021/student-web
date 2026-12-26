export const Card = ({ as: Tag = 'section', className = '', ...props }) => (
  <Tag className={`rounded-lg border border-border bg-surface p-4 shadow-lg sm:p-6 ${className}`} {...props} />
)
