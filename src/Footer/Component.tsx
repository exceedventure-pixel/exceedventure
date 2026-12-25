import Link from 'next/link'
import React from 'react'

import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { Logo } from '@/components/Logo/Logo'
import siteConfig from '@/config/site'
import { getSiteSettings } from '@/utilities/getSiteSettings'

import { socialIcons } from '@/components/SocialIcons'

export async function Footer() {
  const currentYear = new Date().getFullYear()
  const { contact, social } = siteConfig
  const { email } = await getSiteSettings()

  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="container py-12 sm:py-16">
        {/* Top: brand column + link groups */}
        <div className="grid grid-cols-1 gap-10 mb-10 sm:gap-12 sm:mb-14 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-3 space-y-5 sm:space-y-6">
            <Link href="/" aria-label={siteConfig.name} className="inline-block">
              <Logo />
            </Link>

            <div className="flex flex-col gap-3">
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="-my-1.5 inline-flex items-center gap-2 py-1.5 text-sm sm:text-base text-muted-foreground hover:text-primary transition-colors break-all"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                    />
                  </svg>
                  {email}
                </a>
              )}
              {contact.address && (
                <p className="flex items-start gap-2 text-muted-foreground whitespace-pre-line">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5 mt-1 shrink-0"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                  {contact.address}
                </p>
              )}
            </div>

            {social.length > 0 && (
              <div className="-mx-2 flex gap-1 items-center pt-2">
                {social.map((item) => {
                  const Icon = socialIcons[item.icon]
                  if (!Icon) return null
                  return (
                    <a
                      key={item.platform}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.platform}
                      className="p-2 hover:opacity-80 transition-opacity"
                    >
                      <Icon size={30} />
                    </a>
                  )
                })}
              </div>
            )}
          </div>

          {/* Link groups */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 lg:col-span-9">
            {siteConfig.footerLinks.map((group) => (
              <div key={group.heading}>
                <h3 className="font-bold text-base sm:text-lg mb-3 sm:mb-6 text-foreground">
                  {group.heading}
                </h3>
                <ul className="space-y-0.5 sm:space-y-1.5">
                  {group.links.map(({ label, href }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="-mx-1 inline-block px-1 py-1 text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {currentYear} {siteConfig.org.legalName || siteConfig.name}. All rights reserved.
          </p>
          <ThemeSelector />
        </div>
      </div>
    </footer>
  )
}
