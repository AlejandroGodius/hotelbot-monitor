'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AGENT_CONFIG } from '@/lib/types'

const NAV_ITEMS = [
  { href: '/', label: 'Master', icon: '📊' },
  ...Object.entries(AGENT_CONFIG).map(([key, cfg]) => ({
    href: `/${key}`,
    label: cfg.label,
    icon: cfg.icon,
  })),
]

export default function Navbar() {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-56 bg-gray-900/80 backdrop-blur-xl border-r border-white/5 flex-col z-50">
        <div className="p-5 border-b border-white/5">
          <h1 className="text-lg font-bold text-white tracking-tight">HotelBot</h1>
          <p className="text-[11px] text-gray-500 mt-0.5">Operations Monitor</p>
        </div>
        <div className="flex-1 py-3 space-y-0.5 px-2">
          {NAV_ITEMS.map(item => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  active
                    ? 'bg-white/10 text-white font-medium'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span>{item.label}</span>
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />}
              </Link>
            )
          })}
        </div>
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-gray-500">En vivo</span>
          </div>
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-xl border-t border-white/10 z-50 safe-area-bottom">
        <div className="flex justify-around py-2 px-1">
          {NAV_ITEMS.map(item => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg min-w-[52px] transition-all ${
                  active ? 'text-white' : 'text-gray-500'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-[10px] font-medium">{item.label}</span>
                {active && <div className="w-4 h-0.5 rounded-full bg-emerald-400 mt-0.5" />}
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
