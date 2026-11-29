import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';

interface MilestoneNode {
  id: string;
  year: string;
  title: string;
  org: string;
  summary: string;
  highlight?: boolean;
}

const MILESTONES: MilestoneNode[] = [
  {
    id: 'm-2019',
    year: '2019 – 2022',
    title: 'BSc Botany',
    org: 'Guruvayurappan College, Calicut',
    summary:
      'Built strong quantitative reasoning, scientific documentation, and analytical observation skills.',
  },
  {
    id: 'm-2023',
    year: '2023 – 2024',
    title: 'PG Program in Data Science & Business Analytics',
    org: 'University of Texas at Austin · Great Learning',
    summary:
      'Mastered Python predictive modeling, SQL analytics, statistical inference, and business visualization.',
  },
  {
    id: 'm-2024',
    year: 'Apr 2024 – Sep 2025',
    title: 'Counselling Coordinator',
    org: 'Fair Future Overseas Educational Consultancy',
    summary:
      'Managed CRM pipelines and MIS reporting, improving client response efficiency by 20%.',
  },
  {
    id: 'm-2026',
    year: 'Apr 2026 – Aug 2026 (Completed)',
    title: 'Trainee — AI Operations & Learning Enablement',
    org: 'KPIT Technologies',
    summary:
      'Completed traineeship building Power Automate attendance workflows, Office Scripts, and Copilot Studio concepts.',
  },
  {
    id: 'm-now',
    year: 'Present',
    title: 'Freelancer & Open to Work',
    org: 'Independent · Kozhikode / Remote',
    summary:
      'Available for Data Analyst, Power BI / Tableau, AI Operations, and Power Platform automation roles or freelance engagements.',
    highlight: true,
  },
];

export function AnimatedTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { navigate } = usePortfolio();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 65%'],
  });

  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="experience"
      ref={containerRef}
      className="bg-blueprint-grid border-y border-[#2B224A] bg-[#0B0814] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#A799F5]">
              Journey & Availability
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              EXPERIENCE TIMELINE
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('experience')}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 self-start text-sm font-medium text-[#A799F5] transition-colors hover:text-white sm:self-auto"
          >
            <span>Full experience & skills</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scroll-Drawn Curved Timeline */}
        <div className="relative mt-14">
          {/* Desktop Animated Vertical/Curved Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-4 w-8 md:left-1/2 md:-translate-x-1/2"
          >
            <svg
              className="h-full w-full overflow-visible"
              viewBox="0 0 40 800"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M 20 0 C 34 140, 6 260, 20 400 C 34 540, 6 660, 20 800"
                stroke="#2B224A"
                strokeWidth="2"
              />
              <motion.path
                d="M 20 0 C 34 140, 6 260, 20 400 C 34 540, 6 660, 20 800"
                stroke="#8B7CE8"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ pathLength }}
              />
            </svg>
          </div>

          <div className="space-y-10 md:space-y-12">
            {MILESTONES.map((item, idx) => {
              const isRight = idx % 2 === 1;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{
                    duration: 0.35,
                    delay: 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative grid grid-cols-1 items-center pl-12 md:grid-cols-2 md:gap-14 md:pl-0"
                >
                  {/* Node Marker */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-[18px] top-6 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 md:left-1/2 md:top-1/2 md:-translate-y-1/2 ${
                      item.highlight
                        ? 'border-white bg-[#8B7CE8] scale-125'
                        : 'border-[#8B7CE8] bg-[#140F24]'
                    }`}
                  />

                  <div
                    className={`${
                      isRight ? 'md:col-start-2' : 'md:col-start-1 md:text-right'
                    }`}
                  >
                    <div
                      className={`rounded-2xl border p-6 transition-colors duration-200 ${
                        item.highlight
                          ? 'border-[#8B7CE8] bg-[#1C1632]'
                          : 'border-[#2B224A] bg-[#140F24]/95 hover:border-[#8B7CE8]/60'
                      }`}
                    >
                      <p className="font-mono-num text-xs font-medium text-[#A799F5]">
                        {item.year}
                      </p>
                      <h3 className="font-display mt-1.5 text-lg font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#B9B0D0]">
                        {item.org}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#B9B0D0]">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
