'use client'

import { useEffect, useState } from 'react'
import BambinApp from '@/components/BambinApp'

export default function Home() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  // Server and client both render this placeholder initially → no hydration mismatch
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🧒</div>
          <h1 className="text-2xl font-black">BambinApp</h1>
          <p className="text-muted-foreground mt-2">Chargement...</p>
        </div>
      </div>
    )
  }

  return <BambinApp />
}
