import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { moreLink } from '@/utilities/ctaStyles'
import { FEATURED_PROJECTS, type FeaturedProject } from '@/config/work'
import { PlaceholderMedia } from '@/components/Catalog/Placeholder'
import { SectionHeading } from '@/components/Catalog/SectionHeading'

const PARTS: { key: 'problem' | 'work' | 'result'; label: string }[] = [
  { key: 'problem', label: 'The problem' },
  { key: 'work', label: 'What we did' },
  { key: 'result', label: 'The result' },
]

/** Three projects told properly. Content is in src/config/work.ts. */
export const FeaturedProjects: React.FC = () => (
  <section className="section-y" aria-labelledby="featured-heading">
    <div className="container">
      <SectionHeading
        id="featured-heading"
        title="Projects, start to finish"
        className="mb-12 sm:mb-20"
      />
      <div className="space-y-20 sm:space-y-28">
        {FEATURED_PROJECTS.map((project) => (
          <Project key={project.id} project={project} />
        ))}
      </div>
    </div>
  </section>
)

const Project: React.FC<{ project: FeaturedProject }> = ({ project }) => (
  <article className="grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:items-center lg:gap-16">
    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[16/10]">
      {project.image ? (
        <Image
          src={project.image}
          alt={project.client ? `Work for ${project.client}` : ''}
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover"
        />
      ) : (
        <PlaceholderMedia label="Project image to be added" className="h-full w-full" />
      )}
    </div>
    <div>
      <h3 className="type-title">
        {project.client ?? <span className="text-muted-foreground">Client name to be added</span>}
      </h3>
      <dl className="mt-7 space-y-6">
        {PARTS.map(({ key, label }) => (
          <div key={key}>
            <dt className="text-lg font-semibold">{label}</dt>
            <dd className="mt-1 text-lg leading-relaxed text-muted-foreground">
              {project[key] ?? 'To be added'}
            </dd>
          </div>
        ))}
      </dl>
      {project.href && (
        <Link href={project.href} className={cn(moreLink, 'mt-6')}>
          Read the case study <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      )}
    </div>
  </article>
)
