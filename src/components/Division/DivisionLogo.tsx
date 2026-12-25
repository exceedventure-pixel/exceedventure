import React from 'react'
import Image from 'next/image'

import { cn } from '@/utilities/ui'

/** A logo with a light and a dark file. Size it with a height class. */
export const ThemedLogo: React.FC<{
  name: string
  logo: { light: string; dark: string }
  className?: string
}> = ({ name, logo, className }) => (
  <>
    <Image
      src={logo.light}
      alt={name}
      width={220}
      height={64}
      className={cn('w-auto object-contain object-left dark:hidden', className)}
    />
    <Image
      src={logo.dark}
      alt={name}
      width={220}
      height={64}
      className={cn('hidden w-auto object-contain object-left dark:block', className)}
    />
  </>
)
