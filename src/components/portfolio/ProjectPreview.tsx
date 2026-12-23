import type { ProjectItem } from '@/data/portfolio'

interface ProjectPreviewProps {
  id: ProjectItem['id']
  number: string
  category: ProjectItem['category']
}

export function ProjectPreview({ id, number, category }: ProjectPreviewProps) {
  return (
    <div
      aria-hidden="true"
      className="relative mb-5 aspect-[16/9] w-full overflow-hidden rounded-md border border-[rgb(23_20_18/0.1)] bg-ea-paper"
    >
      {id === 'project-01' && (
        <svg viewBox="0 0 320 180" className="h-full w-full">
          <rect width="320" height="180" fill="#efe9df" />
          <text x="20" y="72" fontSize="42" fontWeight="900" fill="#ff4829" fontFamily="Inter, sans-serif">
            MANI
          </text>
          <text x="208" y="114" fontSize="34" fontWeight="900" fill="#171412" fontFamily="Inter, sans-serif">
            S
          </text>
          <circle cx="155" cy="90" r="46" fill="none" stroke="#ff4829" strokeWidth="2" strokeDasharray="4 4" />
          <rect x="218" y="24" width="82" height="54" rx="6" fill="#fbf9f5" stroke="#171412" strokeOpacity="0.15" />
          <rect x="242" y="34" width="32" height="34" rx="2" fill="#171412" />
          <rect x="238" y="34" width="5" height="34" fill="#ff4829" />
          <rect x="196" y="116" width="104" height="52" rx="4" fill="#fbf9f5" />
          <line x1="210" y1="134" x2="278" y2="134" stroke="#171412" strokeWidth="2" strokeOpacity="0.6" />
          <line x1="210" y1="146" x2="258" y2="146" stroke="#77716e" strokeWidth="2" strokeOpacity="0.5" />
        </svg>
      )}

      {id === 'project-02' && (
        <svg viewBox="0 0 320 180" className="h-full w-full">
          <rect width="320" height="180" fill="#efe9df" />
          <rect x="20" y="22" width="280" height="136" rx="8" fill="#fbf9f5" stroke="#171412" strokeOpacity="0.15" />
          <rect x="34" y="38" width="76" height="104" rx="4" fill="#f6f4f0" />
          <rect x="122" y="38" width="76" height="104" rx="4" fill="#f6f4f0" />
          <rect x="210" y="38" width="76" height="104" rx="4" fill="#f6f4f0" />
          <rect x="42" y="48" width="60" height="22" rx="3" fill="#ff4829" fillOpacity="0.18" />
          <rect x="42" y="78" width="60" height="22" rx="3" fill="#171412" fillOpacity="0.1" />
          <rect x="130" y="48" width="60" height="28" rx="3" fill="#ff4829" />
          <rect x="218" y="48" width="60" height="22" rx="3" fill="#171412" fillOpacity="0.85" />
        </svg>
      )}

      {id === 'project-03' && (
        <svg viewBox="0 0 320 180" className="h-full w-full">
          <rect width="320" height="180" fill="#171412" />
          <circle cx="34" cy="30" r="4" fill="#ff4829" />
          <circle cx="48" cy="30" r="4" fill="#f6f4f0" fillOpacity="0.35" />
          <circle cx="62" cy="30" r="4" fill="#f6f4f0" fillOpacity="0.2" />
          <line x1="28" y1="62" x2="178" y2="62" stroke="#ff4829" strokeWidth="3" strokeLinecap="round" />
          <line x1="28" y1="84" x2="246" y2="84" stroke="#f6f4f0" strokeWidth="2.5" strokeOpacity="0.7" strokeLinecap="round" />
          <line x1="28" y1="106" x2="210" y2="106" stroke="#f6f4f0" strokeWidth="2.5" strokeOpacity="0.45" strokeLinecap="round" />
          <line x1="28" y1="128" x2="132" y2="128" stroke="#ff4829" strokeWidth="2.5" strokeOpacity="0.8" strokeLinecap="round" />
          <rect x="220" y="122" width="72" height="24" rx="12" fill="#ff4829" />
        </svg>
      )}

      {id !== 'project-01' && id !== 'project-02' && id !== 'project-03' && (
        <svg viewBox="0 0 320 180" className="h-full w-full">
          <rect width="320" height="180" fill="#efe9df" />
          <rect x="24" y="24" width="124" height="132" rx="6" fill="#fbf9f5" stroke="#171412" strokeOpacity="0.14" />
          <rect x="172" y="24" width="124" height="132" rx="6" fill="#fbf9f5" stroke="#171412" strokeOpacity="0.14" />
          <rect x="38" y="42" width="96" height="10" rx="2" fill="#171412" fillOpacity="0.75" />
          <rect x="38" y="62" width="84" height="8" rx="2" fill="#ff4829" fillOpacity="0.35" />
          <rect x="38" y="78" width="90" height="8" rx="2" fill="#77716e" fillOpacity="0.35" />
          <path d="M148 90 H172" stroke="#ff4829" strokeWidth="2.5" strokeDasharray="3 3" />
          <rect x="186" y="42" width="60" height="12" rx="6" fill="#ff4829" />
          <rect x="186" y="66" width="94" height="8" rx="2" fill="#171412" fillOpacity="0.25" />
          <rect x="186" y="84" width="82" height="8" rx="2" fill="#171412" fillOpacity="0.2" />
          <rect x="186" y="102" width="88" height="8" rx="2" fill="#171412" fillOpacity="0.2" />
        </svg>
      )}

      <span className="absolute right-3 bottom-2.5 rounded-full bg-[#fbf9f5]/90 px-2.5 py-0.5 font-ea-mono text-[10px] font-medium tracking-[0.14em] text-ea-ink uppercase">
        {number} · {category}
      </span>
    </div>
  )
}
