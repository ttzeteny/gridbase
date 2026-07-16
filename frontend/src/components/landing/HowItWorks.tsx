import { useEffect, useRef, useState } from 'react'

const steps = [
  {
    number: '01',
    title: 'Sign up',
    description: 'Create a free account as an organiser or participant',
  },
  {
    number: '02',
    title: 'Browse leagues',
    description: 'Explore public sim, karting, and track day groups open to new members.',
  },
  {
    number: '03',
    title: 'Apply to join',
    description: 'Send a join request and get on the roster once the organiser approves.',
  },
]

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className="border-t border-gb-border px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div
          className={`max-w-xl transition-all duration-700 ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-gb-accent">
            How it works
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-gb-text sm:text-3xl">
            From sign-up to starting grid
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-gb-muted sm:text-base">
            Three steps to find your group and get on track.
          </p>
        </div>

        <div className="relative mt-14 grid gap-6 sm:grid-cols-3 sm:gap-8">
          <div
            aria-hidden="true"
            className={`absolute top-12 hidden h-px bg-gradient-to-r from-transparent via-gb-accent/50 to-transparent transition-all duration-1000 sm:block sm:w-full ${
              visible ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
            }`}
            style={{ transformOrigin: 'left center' }}
          />

          {steps.map((step, index) => (
            <article
              key={step.number}
              className={`group relative card transition-all duration-700 hover:border-gb-accent/30 hover:bg-gb-surface/80 ${
                visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
              }`}
              style={{ transitionDelay: visible ? `${200 + index * 150}ms` : '0ms' }}
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gb-accent/30 bg-gb-accent/10 font-mono text-sm text-gb-accent transition-transform duration-300 group-hover:scale-110">
                  {step.number}
                </span>
                <span className="h-px flex-1 bg-gb-border transition-colors duration-300 group-hover:bg-gb-accent/40 sm:hidden" />
              </div>
              <h3 className="text-lg font-medium text-gb-text">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gb-muted">{step.description}</p>
              <div className="absolute -inset-px rounded-lg bg-gradient-to-b from-gb-accent/0 to-gb-accent/0 opacity-0 transition-opacity duration-300 group-hover:from-gb-accent/5 group-hover:to-transparent group-hover:opacity-100" />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
