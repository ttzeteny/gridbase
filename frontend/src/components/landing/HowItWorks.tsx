import { useEffect, useRef, useState } from 'react'

const steps = [
  {
    title: 'Create or join',
    body: 'Stand up a league in minutes, or apply to an open grid.',
  },
  {
    title: 'Fill the roster',
    body: 'Approve applicants, invite drivers, or add guests for a single session.',
  },
  {
    title: 'Run the weekend',
    body: 'Schedule practice, quali, and races then upload results to the board.',
  },
]

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={ref} className="py-16 sm:py-20">
      <p className="section-label">How it works</p>
      <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-wide text-gb-text sm:text-4xl">
        From paddock to podium
      </h2>
      <div
        className={`mt-10 grid gap-0 border border-gb-border sm:grid-cols-3 ${
          visible ? 'opacity-100' : 'opacity-0'
        } transition-opacity duration-700`}
      >
        {steps.map((step, i) => (
          <div
            key={step.title}
            className="border-gb-border px-6 py-8 sm:border-r sm:last:border-r-0"
            style={{
              transitionDelay: visible ? `${i * 120}ms` : '0ms',
              transform: visible ? 'translateY(0)' : 'translateY(12px)',
              transition: 'opacity 0.5s ease, transform 0.5s ease',
              opacity: visible ? 1 : 0,
            }}
          >
            <span className="font-display text-4xl font-bold text-gb-accent/40">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold uppercase tracking-wide text-gb-text">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gb-muted">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
