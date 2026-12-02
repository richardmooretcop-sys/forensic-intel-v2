import type { Tab } from '../types'

interface Props {
  tab: Tab
  setTab: (t: Tab) => void
  count: number
}

const items: { id: Tab; label: string; icon: string }[] = [
  { id: 'upload', label: 'Upload', icon: '↑' },
  { id: 'evidence', label: 'Evidence', icon: '☰' },
  { id: 'analyze', label: 'Analyze', icon: '◈' },
  { id: 'hex', label: 'Hex', icon: '▤' },
  { id: 'case', label: 'Case', icon: '◉' },
]

export default function BottomNav({ tab, setTab, count }: Props) {
  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-30 max-w-lg mx-auto bg-slate-900/95 backdrop-blur border-t border-slate-800">
      <div className="flex justify-around items-center h-16">
        {items.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full gap-0.5 transition-colors ${
                active ? 'text-cyan-400' : 'text-slate-500 active:text-slate-300'
              }`}
            >
              <span className="text-xl leading-none relative">
                {item.icon}
                {item.id === 'evidence' && count > 0 && (
                  <span className="absolute -top-1 -right-3 min-w-[1.1rem] h-[1.1rem] px-1 text-[10px] font-bold bg-cyan-500 text-slate-950 rounded-full flex items-center justify-center">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
