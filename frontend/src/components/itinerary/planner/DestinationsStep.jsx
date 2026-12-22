import { FiCheck, FiMapPin, FiSearch, FiX } from 'react-icons/fi'
import { optionClass } from './utils'

export default function DestinationsStep({ formData, municipalities, townsLoaded, search, setSearch, toggleMunicipality }) {
  const townCount = formData.municipality_ids.length
  const query = search.trim().toLowerCase()
  const shownTowns = query ? municipalities.filter((m) => m.name.toLowerCase().includes(query)) : municipalities
  const selectedTowns = formData.municipality_ids.map((id) => municipalities.find((m) => m.id === id)).filter(Boolean)

  return (
    <div className="space-y-5">
      <div className="relative">
        <FiSearch size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
        <input
          type="search"
          className="input-field pl-10"
          placeholder="Search municipalities…"
          aria-label="Search municipalities"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-xl bg-gray-50 border border-gray-100 px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-gray-600">Your destinations</p>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${townCount ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
            {townCount ? `${townCount} selected` : 'SOSOGON chooses'}
          </span>
        </div>
        {selectedTowns.length > 0 ? (
          <ul className="flex flex-wrap gap-2 mt-2.5">
            {selectedTowns.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => toggleMunicipality(m.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-primary-200 pl-3 pr-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50 transition-colors"
                >
                  {m.name} <FiX size={13} aria-hidden="true" />
                  <span className="sr-only">Remove {m.name}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-500 mt-1.5">
            Tap a municipality below to add it, or leave this empty and SOSOGON will plan around Sorsogon's best-known destinations, such as Subic Beach, Bulusan Lake and Paguriran Lagoon.
          </p>
        )}
      </div>

      {!townsLoaded ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      ) : shownTowns.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 py-8 text-center text-sm text-gray-500">
          {municipalities.length === 0 ? "We couldn't load the municipalities. Please refresh the page." : `No municipality matches "${search}".`}
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {shownTowns.map((m) => {
            const isSelected = formData.municipality_ids.includes(m.id)
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleMunicipality(m.id)}
                className={`${optionClass(isSelected)} flex flex-col items-start gap-2 p-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:gap-3 min-[420px]:px-3.5 min-[420px]:py-3.5`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isSelected ? 'bg-primary-500 text-white' : 'bg-secondary-50 text-secondary-600'
                  }`}
                >
                  {isSelected ? <FiCheck size={16} aria-hidden="true" /> : <FiMapPin size={16} aria-hidden="true" />}
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold leading-tight ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>{m.name}</span>
                  <span className="block text-xs text-gray-500 mt-0.5">{isSelected ? 'Selected' : 'Sorsogon'}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
      </div>
  )
}
