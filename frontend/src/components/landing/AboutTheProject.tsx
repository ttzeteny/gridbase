const GITHUB_REPO_URL = 'https://github.com/ttzeteny/gridbase'

export function AboutTheProject() {
  return (
    <section className="border-t border-gb-border py-16 sm:py-20">
      <p className="section-label">About</p>
      <h2 className="mt-4 max-w-2xl text-[28px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper sm:text-[36px]">
        Built to learn.
      </h2>
      <p className="mt-6 max-w-2xl text-lg leading-[1.38] text-gb-pearl">
        I created GridBase to learn and develop my skills from backend APIs and
        databases to frontend design and product thinking. It&apos;s a personal project,
        but I hope it&apos;s useful for leagues that need a simpler way to run their
        grids.
      </p>
      <a
        href={GITHUB_REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center gap-2 text-link"
      >
        View the source on GitHub
        <span aria-hidden="true">↗</span>
      </a>
    </section>
  )
}
