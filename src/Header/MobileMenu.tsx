'use client'

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight, ChevronRight, X } from 'lucide-react'
import clsx from 'clsx'
import siteConfig, { type NavLink, type NavMenuItem } from '@/config/site'
import { tealButton } from '@/utilities/ctaStyles'

// ─── Child row (level 2) ─────────────────────────────────────────────────────

function ChildRow({ item, onClose }: { item: NavMenuItem; onClose: () => void }) {
  const pathname = usePathname()
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      onClick={onClose}
      className={clsx(
        'flex h-10 items-center gap-2.5 rounded-lg pl-4 pr-3 text-sm transition-colors hover:bg-muted',
        pathname === item.href ? 'bg-primary/10 font-medium text-primary' : 'text-foreground/80',
      )}
    >
      {Icon && <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
      {item.label}
    </Link>
  )
}

// ─── Top-level row (level 1), expandable when it has a panel ─────────────────

function NavRow({ item, onClose }: { item: NavLink; onClose: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const pathname = usePathname()
  const Icon = item.icon
  const columns = item.columns ?? []

  const rowBase =
    'flex h-12 w-full items-center rounded-lg px-3 text-left text-sm font-medium transition-colors hover:bg-muted'
  const activeText =
    pathname === item.href || pathname.startsWith(item.href + '/')
      ? 'text-primary'
      : 'text-foreground'

  if (!columns.length) {
    return (
      <Link href={item.href} onClick={onClose} className={clsx(rowBase, activeText)}>
        {Icon && <Icon className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" />}
        {item.label}
      </Link>
    )
  }

  return (
    <>
      <button
        type="button"
        className={clsx(rowBase, activeText, 'justify-between')}
        aria-expanded={expanded}
        onClick={() => setExpanded((p) => !p)}
      >
        <span className="flex items-center">
          {Icon && <Icon className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" />}
          {item.label}
        </span>
        <ChevronRight
          className={clsx(
            'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
            expanded && 'rotate-90',
          )}
        />
      </button>

      {expanded && (
        <div className="my-1 ml-4 space-y-0.5 border-l-2 border-border/70 pb-1 pl-1">
          {item.panel === 'mega' && (
            <Link
              href={item.href}
              onClick={onClose}
              className="flex h-10 items-center rounded-lg pl-4 pr-3 text-sm text-foreground/70 transition-colors hover:bg-muted"
            >
              {item.allLabel ?? `All ${item.label}`}
            </Link>
          )}
          {columns.map((column) => (
            <div key={column.heading ?? column.items[0]?.href}>
              {column.heading &&
                (column.href ? (
                  <Link
                    href={column.href}
                    onClick={onClose}
                    className="mt-1 flex min-h-10 items-center rounded-lg pl-4 pr-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    {column.heading}
                  </Link>
                ) : (
                  <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
                    {column.heading}
                  </p>
                ))}
              {column.items.map((child) => (
                <ChildRow key={child.href} item={child} onClose={onClose} />
              ))}
            </div>
          ))}
          {item.panelLinks?.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className="flex h-10 items-center gap-1.5 rounded-lg pl-4 pr-3 text-sm font-medium text-primary transition-colors hover:bg-muted"
            >
              {link.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </>
  )
}

// ─── Mobile menu ─────────────────────────────────────────────────────────────

/** Slide-in drawer, below `lg` only. Desktop has the inline nav. */
export const MobileMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setMounted(true)
    return () => {
      document.documentElement.classList.remove('mobile-menu-open')
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const open = () => {
    setIsOpen(true)
    document.documentElement.classList.add('mobile-menu-open')
    document.body.style.overflow = 'hidden'
  }

  const close = () => {
    setIsOpen(false)
    document.documentElement.classList.remove('mobile-menu-open')
    document.body.style.overflow = ''
  }

  return (
    <>
      <button
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
        onClick={isOpen ? close : open}
        className="flex h-9 w-9 flex-col items-center justify-center gap-1.25 rounded-full border border-border bg-background transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:h-10 sm:w-10"
      >
        <span
          className={clsx(
            'block h-[2.5px] w-4.5 origin-center rounded-full bg-foreground transition-all duration-300',
            isOpen && 'translate-y-[7.5px] rotate-45',
          )}
        />
        <span
          className={clsx(
            'block h-[2.5px] w-4.5 rounded-full bg-foreground transition-all duration-300',
            isOpen && 'scale-x-0 opacity-0',
          )}
        />
        <span
          className={clsx(
            'block h-[2.5px] w-4.5 origin-center rounded-full bg-foreground transition-all duration-300',
            isOpen && 'translate-y-[-7.5px] -rotate-45',
          )}
        />
      </button>

      {mounted &&
        createPortal(
          <>
            <div className="mobile-drawer-backdrop" onClick={close} aria-hidden="true" />

            <div className="mobile-menu-drawer flex flex-col">
              <div className="flex shrink-0 items-center justify-between border-b border-border p-4">
                <span className="text-sm font-semibold">{siteConfig.name}</span>
                <button
                  onClick={close}
                  aria-label="Close menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-2">
                {siteConfig.nav.map((item) => (
                  <NavRow key={item.href} item={item} onClose={close} />
                ))}
              </nav>

              <div className="shrink-0 space-y-3 border-t border-border px-4 py-4">
                <Link
                  href="/start-a-project"
                  onClick={close}
                  className={clsx(tealButton, 'h-11 w-full text-sm')}
                >
                  Start a Project
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="-my-2 block truncate py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
            </div>
          </>,
          document.body,
        )}
    </>
  )
}
