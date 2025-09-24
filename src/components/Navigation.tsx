"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="border-b bg-white shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-bold text-gray-900">
              AI Calls Evaluation
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link
                href="/import"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  pathname === '/import' ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Import
              </Link>
              <Link
                href="/calls"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  pathname === '/calls' ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Calls
              </Link>
              <Link
                href="/dashboard"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  pathname === '/dashboard' ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
