'use client'

import { useEffect } from 'react'
import StatusScreen from '@/v3/StatusScreen'

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusScreen code="500" command="./render-page" lines={['segmentation fault (core dumped)', 'bir şeyler ters gitti']}>
      <button type="button" onClick={reset} className="border border-[var(--accent2)] px-4 py-1 text-[var(--accent2)] hover:bg-[var(--accent2)] hover:text-[#131A25]">
        retry · tekrar dene
      </button>
    </StatusScreen>
  )
}
