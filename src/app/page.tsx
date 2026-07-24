'use client'

import dynamic from 'next/dynamic'

const BambinApp = dynamic(() => import('@/components/BambinApp'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-bounce">🧒</div>
        <h1 className="text-2xl font-black">BambinApp</h1>
        <p className="text-muted-foreground mt-2">Chargement...</p>
      </div>
    </div>
  ),
})

export default function Home() {
  return <BambinApp />
}
