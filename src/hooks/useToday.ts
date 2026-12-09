import { useEffect, useState } from 'react'
import { toKey } from '../lib/dates.ts'

/** Today's local day key; updates when the day rolls over. */
export function useToday() {
  const [today, setToday] = useState(() => toKey(new Date()))

  useEffect(() => {
    const check = () => setToday(toKey(new Date()))
    const timer = window.setInterval(check, 60_000)
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  return today
}
