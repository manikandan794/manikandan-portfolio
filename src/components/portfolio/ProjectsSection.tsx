import { ScrollableHeroPortfolio } from '@/components/ui/scrollable-hero-portfolio'
import { BOOK_PROJECTS, PORTFOLIO_OWNER } from '@/data/projectsBook'

export function ProjectsSection() {
  return (
    <section
      id="projects"
      tabIndex={-1}
      aria-label="03 — Projects"
      className="scroll-mt-[-16px] border-t border-[rgb(23_20_18/0.12)]"
    >
      <ScrollableHeroPortfolio
        brand={PORTFOLIO_OWNER.name}
        edition={PORTFOLIO_OWNER.edition}
        eyebrow="03 — Projects"
        headline="Selected"
        headlineAccent="projects."
        intro="Five full-stack web applications and AI systems—from campus operations and Tamil agri-tech to career roadmaps."
        scrollHint="Scroll or click Open to explore"
        year={PORTFOLIO_OWNER.year}
        projects={BOOK_PROJECTS}
        theme="system"
      />
    </section>
  )
}
