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
      <h2
        className={`mt-4 max-w-2xl text-[28px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper sm:text-[36px] ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        } transition-all duration-700`}
      >
        From paddock to podium without the spreadsheet chaos.
      </h2>

      <div className="mt-16 space-y-16 sm:space-y-20">
        {steps.map((step, i) => (
          <div
            key={step.title}
            className="max-w-2xl"
            style={{
              transitionDelay: visible ? `${i * 120}ms` : '0ms',
              transform: visible ? 'translateY(0)' : 'translateY(12px)',
              transition: 'opacity 0.5s ease, transform 0.5s ease',
              opacity: visible ? 1 : 0,
            }}
          >
            <p className="section-label">0{i + 1}</p>
            <h3 className="mt-3 text-[24px] font-medium leading-[1.29] tracking-[-0.01em] text-gb-paper">
              {step.title}
            </h3>
            <p className="mt-3 text-lg leading-[1.38] text-gb-pearl">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
