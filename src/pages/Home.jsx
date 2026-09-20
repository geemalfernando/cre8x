import { useNavigate } from 'react-router-dom'
import { Mic, Bus, Plane, Car, ArrowRightLeft, ShieldCheck, Clock } from 'lucide-react'
import { savedTrips } from '../data/mockData'

const MODES = [
  { id: 'bus', label: 'Bus', Icon: Bus },
  { id: 'train', label: 'Train', Icon: ArrowRightLeft },
  { id: 'air', label: 'Air-Pod', Icon: Plane },
  { id: 'road', label: 'Smart Road', Icon: Car },
]

export default function Home() {
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    // Prototype: any search resolves to the same demo route.
    navigate('/journey/route-fast')
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-10 pt-8">
      <header className="mb-8">
        <p className="text-sm font-medium uppercase tracking-wide text-brand-400">Nomi</p>
        <h1 className="mt-1 text-3xl font-semibold text-mist-100">
          Just tell Nomi where you're going.
        </h1>
      </header>

      <form onSubmit={handleSearch} className="mb-6">
        <label htmlFor="destination" className="sr-only">
          Where do you want to go?
        </label>
        <div className="flex items-center gap-3 rounded-2xl border border-ink-600 bg-ink-800 px-4 py-4 focus-within:border-brand-400">
          <input
            id="destination"
            type="text"
            placeholder="Where do you want to go?"
            className="min-w-0 flex-1 bg-transparent text-lg text-mist-100 placeholder:text-mist-300 outline-none"
          />
          <button
            type="button"
            aria-label="Search by voice"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 active:scale-95"
          >
            <Mic size={22} />
          </button>
        </div>
        <button
          type="submit"
          className="mt-3 w-full rounded-2xl bg-brand-500 py-4 text-lg font-semibold text-white active:scale-[0.98]"
        >
          Find my route
        </button>
      </form>

      <div className="mb-8 grid grid-cols-4 gap-3" role="group" aria-label="Transit modes covered by this search">
        {MODES.map(({ id, label, Icon }) => (
          <div
            key={id}
            className="flex flex-col items-center gap-2 rounded-2xl border border-ink-700 bg-ink-800/60 py-4"
          >
            <Icon size={24} className="text-mist-200" aria-hidden="true" />
            <span className="text-xs font-medium text-mist-300">{label}</span>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => navigate('/journey/route-safe')}
        className="mb-8 flex min-h-[64px] w-full items-center gap-3 rounded-2xl border-2 border-signal-500/50 bg-signal-500/10 px-5 py-4 text-left active:scale-[0.98]"
      >
        <ShieldCheck size={28} className="shrink-0 text-signal-500" aria-hidden="true" />
        <span>
          <span className="block text-lg font-semibold text-mist-100">Just get me somewhere safe</span>
          <span className="block text-sm text-mist-300">Nearest staffed hub, step-free the whole way</span>
        </span>
      </button>

      <section aria-labelledby="saved-trips-heading">
        <h2 id="saved-trips-heading" className="mb-3 text-base font-semibold text-mist-200">
          Frequent trips
        </h2>
        <ul className="flex flex-col gap-3">
          {savedTrips.map((trip) => (
            <li key={trip.id}>
              <button
                type="button"
                onClick={() => navigate('/journey/route-fast')}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border border-ink-700 bg-ink-800/60 px-4 py-3 text-left active:scale-[0.98]"
              >
                <span>
                  <span className="block font-medium text-mist-100">{trip.label}</span>
                  <span className="block text-sm text-mist-300">{trip.sub}</span>
                </span>
                <Clock size={20} className="shrink-0 text-mist-300" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
