import { parsePracticeHours } from '@/lib/practiceHours'

export default function PracticeHours({ value }: { value: unknown }) {
  const { text, rows } = parsePracticeHours(value)
  if (!text) return <p>Contact the practice for current hours.</p>
  if (!rows.length) return <p style={{ whiteSpace: 'pre-line', margin: 0 }}>{text}</p>
  return <dl className="practice-hours">{rows.map(row => <div key={row.day}><dt>{row.day}</dt><dd>{row.hours}</dd></div>)}</dl>
}
