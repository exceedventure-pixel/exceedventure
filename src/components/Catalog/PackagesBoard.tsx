'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { PACKAGES, getService, type Package, type PackageId, type Price } from '@/config/catalog'
import { cardSurface } from './styles'

export type Currency = 'bdt' | 'gbp'

const formatPrice = (price: Price, currency: Currency): string | null => {
  const value = price[currency]
  if (value == null) return null
  return currency === 'bdt'
    ? `৳${value.toLocaleString('en-IN')}`
    : `£${value.toLocaleString('en-GB')}`
}

/** BDT / GBP switch. */
export const CurrencyToggle: React.FC<{
  value: Currency
  onChange: (c: Currency) => void
}> = ({ value, onChange }) => (
  <div
    role="radiogroup"
    aria-label="Currency"
    className="inline-flex rounded-full border border-border p-1 text-xs font-semibold"
  >
    {(
      [
        ['bdt', 'BDT ৳'],
        ['gbp', 'GBP £'],
      ] as const
    ).map(([key, label]) => (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={value === key}
        onClick={() => onChange(key)}
        className={cn(
          'rounded-full px-3.5 py-1.5 transition-colors',
          value === key
            ? 'bg-foreground text-background'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {label}
      </button>
    ))}
  </div>
)

const PriceLine: React.FC<{ price: Price; unit: string; currency: Currency; label?: string }> = ({
  price,
  unit,
  currency,
  label,
}) => {
  const formatted = formatPrice(price, currency)
  return (
    <div className="flex items-baseline gap-1.5">
      {label && <span className="mr-1 text-xs text-muted-foreground">{label}</span>}
      {formatted ? (
        <>
          <span className="text-2xl font-bold tracking-tight">{formatted}</span>
          {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
        </>
      ) : (
        // TODO(content): prices live in src/config/catalog.ts (PACKAGES).
        <span className="rounded border border-dashed border-amber-500/50 px-2 py-0.5 text-sm font-semibold text-amber-700 dark:text-amber-300">
          Price TBC
        </span>
      )}
    </div>
  )
}

const PackageCard: React.FC<{ pkg: Package; currency: Currency }> = ({ pkg, currency }) => {
  const service = getService(pkg.service)
  return (
    <div className={cn('flex h-full flex-col p-5 sm:p-6', cardSurface)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {pkg.kind === 'monthly' ? 'Monthly' : 'Fixed'}
      </p>
      <h3 className="mt-2 text-xl font-bold">{pkg.name}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{pkg.summary}</p>

      <div className="mt-5 space-y-2">
        {pkg.variants ? (
          pkg.variants.map((v) => (
            <PriceLine
              key={v.label}
              label={v.label}
              price={v.price}
              unit={pkg.unit}
              currency={currency}
            />
          ))
        ) : (
          <PriceLine price={pkg.price} unit={pkg.unit} currency={currency} />
        )}
      </div>

      <ul className="mt-5 space-y-2">
        {pkg.includes.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6">
        <Link
          href={`/start-a-project?service=${pkg.service}`}
          className="inline-flex min-h-10 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
        >
          Get started
        </Link>
        {service && (
          <Link
            href={service.href}
            className="text-sm font-medium text-muted-foreground hover:text-primary"
          >
            About {service.name}
          </Link>
        )}
      </div>
    </div>
  )
}

/**
 * Package cards with a currency switch. Pass `ids` to show a subset (a service
 * page), or nothing for the full board split into monthly and fixed.
 */
export const PackagesBoard: React.FC<{ ids?: PackageId[]; defaultCurrency?: Currency }> = ({
  ids,
  defaultCurrency = 'bdt',
}) => {
  const [currency, setCurrency] = useState<Currency>(defaultCurrency)
  const list = ids ? PACKAGES.filter((p) => ids.includes(p.id)) : PACKAGES
  const groups: { title: string; items: Package[] }[] = ids
    ? [{ title: '', items: list }]
    : [
        { title: 'Monthly packages', items: list.filter((p) => p.kind === 'monthly') },
        { title: 'Fixed packages', items: list.filter((p) => p.kind === 'fixed') },
      ]

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <CurrencyToggle value={currency} onChange={setCurrency} />
      </div>
      <div className="space-y-12">
        {groups.map((group) => (
          <div key={group.title || 'all'}>
            {group.title && (
              <div className="mb-5 flex items-center gap-4">
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:text-sm">
                  {group.title}
                </h2>
                <div className="h-px flex-1 bg-border" />
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} currency={currency} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
