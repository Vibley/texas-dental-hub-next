const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const aliases: Record<string, number> = {
  m: 0, mon: 0, monday: 0, t: 1, tu: 1, tue: 1, tues: 1, tuesday: 1,
  w: 2, wed: 2, weds: 2, wednesday: 2, th: 3, thu: 3, thur: 3, thurs: 3, thursday: 3,
  f: 4, fri: 4, friday: 4, sa: 5, sat: 5, saturday: 5, su: 6, sun: 6, sunday: 6,
}

export function hoursText(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value) && value.every(item => typeof item === 'string')) return value.join('\n')
  if (!value || typeof value !== 'object') return ''
  const record = value as Record<string, unknown>
  if (Array.isArray(record.weekday_text)) return hoursText(record.weekday_text)
  if (typeof record.text === 'string') return record.text.trim()
  if (typeof record.raw === 'string') {
    try { return hoursText(JSON.parse(record.raw)) || record.raw.trim() } catch { return record.raw.trim() }
  }
  return ''
}

export function parsePracticeHours(value: unknown): { text: string; rows: { day: string; hours: string }[] } {
  const text = hoursText(value)
  const dayGroup = '[A-Za-z]+(?:\\s*[-–,]\\s*[A-Za-z]+)*'
  const pattern = new RegExp(`(?:^|[,;\\n]\\s*)(${dayGroup})\\s*:\\s*([\\s\\S]*?)(?=(?:[,;\\n]\\s*${dayGroup}\\s*:)|$)`, 'g')
  const rows = new Map<number, string>()
  const matches = [...text.matchAll(pattern)]
  // Preserve unfamiliar schedules verbatim instead of guessing days or hours.
  if (!matches.length || text.replace(pattern, '').trim()) return { text, rows: [] }
  for (const match of matches) {
    const hours = match[2].trim()
    if (!hours) return { text, rows: [] }
    for (const group of match[1].split(',')) {
      const range = group.trim().toLowerCase().split(/\s*[-–]\s*/)
      const start = aliases[range[0]]
      const end = range.length === 1 ? start : aliases[range[1]]
      if (start === undefined || end === undefined || range.length > 2 || end < start) return { text, rows: [] }
      for (let day = start; day <= end; day++) {
        if (rows.has(day)) return { text, rows: [] }
        rows.set(day, hours)
      }
    }
  }
  return { text, rows: [...rows].sort(([a], [b]) => a - b).map(([day, hours]) => ({ day: days[day], hours })) }
}
