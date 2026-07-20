import { PageShell } from '../components/ui/PageShell'
import { PRIVACY_OPERATOR, PRIVACY_SECTIONS } from '../content/privacyPolicyContent'

export function PrivacyPolicyPage() {
  return (
    <PageShell>
      <div className="max-w-3xl">
        <p className="section-label">Legal</p>
        <h1 className="mt-3 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-gb-muted">
          Last updated: {PRIVACY_OPERATOR.lastUpdated}
        </p>

        <div className="mt-12 space-y-10">
          {PRIVACY_SECTIONS.map((section) => (
            <section key={section.id} id={section.id}>
              <h2 className="text-lg font-medium text-gb-paper">{section.title}</h2>
              <div className="mt-3 space-y-3">
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="text-base leading-relaxed text-gb-pearl">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
