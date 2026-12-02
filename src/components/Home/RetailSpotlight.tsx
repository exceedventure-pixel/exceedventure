import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  LayoutDashboard,
  MousePointerClick,
  Printer,
} from 'lucide-react'

import { POS_IMAGE, getCaseStudy } from '@/config/catalog'
import { Reveal } from '@/components/Reveal'
import { PlaceholderMedia } from '@/components/Catalog/Placeholder'
import { cardSurface } from '@/components/Catalog/styles'
import { cn } from '@/utilities/ui'

const POINTS = [
  {
    icon: LayoutDashboard,
    title: 'Full management panel',
    body: 'Products, orders, customers and reports in one place.',
  },
  {
    icon: Printer,
    title: 'Hardware integration',
    body: 'POS receipt printers and barcode scanners, set up and tested.',
  },
  {
    icon: MousePointerClick,
    title: 'One-click setup',
    body: 'Ready to sell on day one, with your team trained.',
  },
  {
    icon: Boxes,
    title: 'Automated stock and orders',
    body: 'Shop-floor and online sales update the same stock.',
  },
]

/** The ecommerce & retail systems spotlight: split panel, POS image, four points. */
export const RetailSpotlight: React.FC = () => {
  const example = getCaseStudy('buno-home-decor')

  return (
    <section className="py-16 sm:py-20" aria-labelledby="retail-heading">
      <div className="container">
        <div className={cn('mx-auto grid max-w-6xl overflow-hidden lg:grid-cols-2', cardSurface)}>
          <div className="relative min-h-72 lg:min-h-full">
            {POS_IMAGE ? (
              <Image
                src={POS_IMAGE}
                alt="POS counter setup"
                fill
                sizes="(min-width: 1024px) 36rem, 100vw"
                className="object-cover"
              />
            ) : (
              // TODO(content): photo of a real POS counter setup (POS_IMAGE in catalog.ts).
              <PlaceholderMedia
                label="POS counter photo — placeholder"
                className="absolute inset-0 h-full w-full"
              />
            )}
          </div>

          <div className="p-6 sm:p-10">
            <Reveal>
              <span className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
                Ecommerce &amp; retail systems
              </span>
              <h2
                id="retail-heading"
                className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
              >
                The shop floor and the store, <span className="text-primary">in one system.</span>
              </h2>
            </Reveal>

            <ul className="mt-8 grid gap-5 sm:grid-cols-2">
              {POINTS.map(({ icon: Icon, title, body }, i) => (
                <Reveal key={title} delay={Math.min(i * 60, 240)}>
                  <li>
                    <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
                  </li>
                </Reveal>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/services/ecommerce-retail-systems"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background"
              >
                How it works <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {example?.url && (
                <a
                  href={example.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary"
                >
                  Live example: {example.client}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
