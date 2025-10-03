import { useState, useEffect } from 'react'
import { getCookie } from '@/lib/cookies'

const SIDEBAR_COOKIE_NAME = 'sidebar_state'

export function useSidebarPersistence() {
  const [defaultOpen, setDefaultOpen] = useState(true)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Read the cookie value on client-side
    const cookieValue = getCookie(SIDEBAR_COOKIE_NAME)
    const savedState = cookieValue === 'true'
    
    setDefaultOpen(savedState)
    setIsLoaded(true)
  }, [])

  return { defaultOpen, isLoaded }
}
