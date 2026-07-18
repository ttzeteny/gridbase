import type { ReactNode } from 'react'
import { Footer } from '../layout/Footer'
import { Navbar } from '../layout/Navbar'

interface PageShellProps {
  children: ReactNode
  wide?: boolean
  bare?: boolean
}

export function PageShell({ children, wide = false, bare = false }: PageShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className={`flex-1 px-5 py-10 sm:py-16 ${bare ? '' : ''}`}>
        <div className={`mx-auto w-full ${wide ? 'max-w-[1200px]' : 'max-w-[960px]'}`}>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}
