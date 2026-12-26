/** A student's answer. Rendered as text; the API accepts only http(s) links. */
export function WorkContent({ work }) {
  return (
    <div className="space-y-2">
      {work.text && <p className="whitespace-pre-wrap break-words">{work.text}</p>}
      {work.link && (
        <a href={work.link} target="_blank" rel="noopener noreferrer" className="block break-all text-primary underline">
          {work.link}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  )
}
