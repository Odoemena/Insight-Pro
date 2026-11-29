'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Building2,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  History,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Star,
  Tag,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { logout } from '../../server/actions/auth'
import { useScrollLock } from '../../lib/scrollLock'

type Counts = { pendingBookings: number; newMessages: number; pendingReviews: number }

type Item = { href: string; label: string; icon: LucideIcon; count?: keyof Counts }

const groups: { title: string; items: Item[] }[] = [
  {
    title: 'Overview',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/calendar', label: 'Calendar', icon: CalendarDays },
    ],
  },
  {
    title: 'Bookings',
    items: [
      { href: '/admin/bookings', label: 'Bookings', icon: ClipboardList, count: 'pendingBookings' },
      { href: '/admin/guests', label: 'Guests', icon: Users },
      { href: '/admin/promos', label: 'Promo codes', icon: Tag },
    ],
  },
  {
    title: 'Properties',
    items: [
      { href: '/admin/properties', label: 'Properties', icon: Building2 },
      { href: '/admin/reviews', label: 'Reviews', icon: Star, count: 'pendingReviews' },
    ],
  },
  {
    title: 'Inbox',
    items: [
      { href: '/admin/messages', label: 'Messages', icon: Inbox, count: 'newMessages' },
      { href: '/admin/subscribers', label: 'Subscribers', icon: Mail },
    ],
  },
  {
    title: 'System',
    items: [
      { href: '/admin/settings', label: 'Settings', icon: Settings },
      { href: '/admin/activity', label: 'Activity log', icon: History },
    ],
  },
]

const isActive = (pathname: string, href: string) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`))

/** The admin frame: navigation down the left (a slide-out drawer on phones) and the page beside it */
export function AdminShell({ children, counts, siteName }: { children: ReactNode; counts: Counts; siteName: string }) {
  const pathname = usePathname() ?? '/admin'
  const [open, setOpen] = useState(false)
  useScrollLock(open)

  useEffect(() => setOpen(false), [pathname])

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral font-display text-sm font-extrabold text-ink">{siteName.slice(0, 1)}</span>
          <span className="leading-tight">
            <span className="block font-display text-[15px] font-extrabold text-white">{siteName}</span>
            <span className="block text-[11px] font-semibold tracking-widest text-white/50 uppercase">Admin</span>
          </span>
        </Link>
        <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 text-white/70 hover:bg-white/10 lg:hidden" aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-1.5 text-[11px] font-bold tracking-widest text-white/40 uppercase">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const active = isActive(pathname, item.href)
                const count = item.count ? counts[item.count] : 0
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${
                        active ? 'bg-coral text-ink' : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <item.icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
                      <span className="flex-1">{item.label}</span>
                      {count > 0 && (
                        <span className={`min-w-6 rounded-full px-1.5 text-center text-xs font-bold ${active ? 'bg-ink text-white' : 'bg-coral text-ink'}`}>{count}</span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-0.5 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noreferrer" className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white">
          <ExternalLink className="h-[18px] w-[18px]" /> View website
        </a>
        <form action={logout}>
          <button type="submit" className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white">
            <LogOut className="h-[18px] w-[18px]" /> Sign out
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh bg-surface">
      {/* Desktop: fixed on the left */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink lg:block">{nav}</aside>

      {/* Phones and tablets: a top bar with a menu button, and the same nav as a drawer */}
      <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white px-4 lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="-ml-2 rounded-full p-2 text-ink hover:bg-surface" aria-label="Open menu" aria-expanded={open}>
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-display font-extrabold text-ink">{siteName} admin</span>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-ink shadow-2xl">{nav}</aside>
        </div>
      )}

      <main id="main" className="lg:pl-64">
        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  )
}
