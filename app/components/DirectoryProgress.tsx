import { useTransition } from 'react'
import { PAGE_SIZE } from '@/lib/directorySearch'
import Icon from './Icon'

export default function DirectoryProgress({ shown, total, onMore }: {
  shown: number
  total: number
  onMore: () => void
}) {
  const [pending, startTransition] = useTransition()
  const next = Math.min(PAGE_SIZE, total - shown)
  if (total <= PAGE_SIZE) return null

  return (
    <div className="directory-progress">
      <span>Showing {shown} of {total} dentists</span>
      <progress value={shown} max={total} aria-label="Dentists displayed" />
      {next > 0 && (
        <button type="button" disabled={pending} onClick={() => startTransition(onMore)}>
          {pending ? 'Loading...' : `Show ${next} more ${next === 1 ? 'dentist' : 'dentists'}`}
          <Icon name="down" />
        </button>
      )}
    </div>
  )
}
