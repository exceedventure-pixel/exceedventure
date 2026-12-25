import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { largeButton } from '@/utilities/ctaStyles'
import { OPEN_COMMERCE } from '@/config/divisions'

/**
 * Open Commerce, sold on the problem it was built for. Wears the product's own
 * colours in both themes, so it reads as a product rather than another service.
 */
export const OpenCommerceSection: React.FC = () => (
  <section className="section-y bg-[#1d1d1f] text-white" aria-labelledby="oc-heading">
    <div className="container">
      <div className="flex flex-col items-center text-center">
        <Image
          src={OPEN_COMMERCE.logo.dark}
          alt={OPEN_COMMERCE.name}
          width={220}
          height={57}
          className="h-12 w-auto sm:h-14"
        />
        <h2 id="oc-heading" className="type-hero mt-10 max-w-[18ch] sm:mt-12">
          Selling on Facebook got messy.{' '}
          <span className="text-[#9CD802]">So we built the fix.</span>
        </h2>
        <p className="type-lede mt-7 max-w-3xl text-white/75">
          Open Commerce is our own software: one panel for messages, orders, stock and couriers, in
          Bangla and English.
        </p>
        <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:mt-11 sm:w-auto sm:flex-row sm:gap-4">
          <Link
            href={OPEN_COMMERCE.href}
            className={cn(
              largeButton,
              'inline-flex items-center justify-center rounded-full bg-[#9CD802] font-medium text-black transition-colors hover:bg-[#b0ea1f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CD802]',
            )}
          >
            See how it works
          </Link>
          <a
            href={OPEN_COMMERCE.site}
            target="_blank"
            rel="noopener"
            className={cn(
              largeButton,
              'inline-flex items-center justify-center gap-2 rounded-full border border-white/30 font-medium transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
            )}
          >
            opencommerce.studio <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Each problem, then what the product does about it. */}
      <ul className="mt-16 grid gap-3 sm:mt-24 sm:gap-5 md:grid-cols-2">
        {OPEN_COMMERCE.problems.map(({ before, after }) => (
          <li key={before} className="rounded-3xl bg-white/[0.07] p-7 sm:p-10 lg:p-12">
            <p className="text-lg text-white/65">{before}.</p>
            <p className="type-title mt-3 max-w-[24ch]">{after}.</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
)
