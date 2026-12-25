import React from 'react'
import { redirect } from 'next/navigation'
import { Globe } from 'lucide-react'

import { crmQuery, isWideStaffUser } from '@/crm/data'
import { Badge, Card, Cell, EmptyState, PageHeader, Row, Section, Table } from '@/crm/ui/primitives'
import { DeleteTestimonial, SiteSettingsForm, TestimonialForm } from '@/crm/ui/WebsiteForms'
import { readSiteSettings } from '@/utilities/getSiteSettings'

/** The parts of the public website the team changes without a deploy. */
export default async function WebsitePage() {
  const { db, user } = await crmQuery()
  if (!isWideStaffUser(user)) redirect('/crm')

  const [settings, reviews] = await Promise.all([
    readSiteSettings(),
    db.find({ collection: 'testimonials', sort: ['sortOrder', '-createdAt'] }),
  ])

  return (
    <>
      <PageHeader
        icon={<Globe />}
        title="Website"
        description="Contact details and client reviews shown on the public site."
      />

      <Section title="Contact details">
        <Card className="p-5">
          <SiteSettingsForm values={settings} />
        </Card>
      </Section>

      <Section title="Client reviews" className="mt-8" action={<TestimonialForm />}>
        {reviews.docs.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="The home page shows empty slots for now."
          />
        ) : (
          <Table headers={['Review', 'Client', 'Rating', 'Status', 'Actions']}>
            {reviews.docs.map((r) => (
              <Row key={r.id}>
                <Cell className="min-w-64 max-w-md">{r.quote}</Cell>
                <Cell>
                  <p className="font-medium">{r.name}</p>
                  {r.role && <p className="text-xs text-muted-foreground">{r.role}</p>}
                </Cell>
                <Cell>{r.rating}/5</Cell>
                <Cell>
                  <Badge tone={r.published ? 'success' : 'neutral'}>
                    {r.published ? 'On the site' : 'Hidden'}
                  </Badge>
                </Cell>
                <Cell>
                  <div className="flex items-center gap-2">
                    <TestimonialForm
                      values={{
                        id: r.id,
                        quote: r.quote,
                        name: r.name,
                        role: r.role ?? '',
                        rating: r.rating,
                        published: Boolean(r.published),
                        sortOrder: r.sortOrder ?? null,
                      }}
                    />
                    <DeleteTestimonial id={r.id} />
                  </div>
                </Cell>
              </Row>
            ))}
          </Table>
        )}
      </Section>
    </>
  )
}
