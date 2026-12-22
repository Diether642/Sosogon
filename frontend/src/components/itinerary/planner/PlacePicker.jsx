import { FiCheck, FiLoader, FiSearch, FiStar, FiX } from 'react-icons/fi'
import { getImageUrl, IMAGE_FALLBACK_SVG } from '../../../utils/helpers'
import { MAX_PREFERRED } from './utils'
import { SectionLabel } from './ui'

export default function PlacePicker({ formData, setFormData, itineraryPlaces, placeSearch, setPlaceSearch }) {
  const {
    townKey, matchingPlaces, placesLoading, placesFailed, sightseeingPicked,
    morePlaces, unmatchedText, preferred, places, loadMorePlaces,
  } = itineraryPlaces
  const townCount = formData.municipality_ids.length
  const placeQuery = placeSearch.trim().toLowerCase()
  const shownPlaces = placeQuery
    ? matchingPlaces.filter((d) => `${d.name} ${d.category?.name || ''} ${d.municipality?.name || ''}`.toLowerCase().includes(placeQuery))
    : matchingPlaces
  const togglePreferred = (id) =>
    setFormData((prev) => ({
      ...prev,
      preferred_destinations: prev.preferred_destinations.includes(id)
        ? prev.preferred_destinations.filter((p) => p !== id)
        : [...prev.preferred_destinations, id],
    }))


  return (
    <div>
      <SectionLabel
        icon={FiStar}
        htmlFor="place_search"
        aside={<span className="text-xs text-gray-400">Optional · {preferred.length} of {MAX_PREFERRED}</span>}
      >
        Places you'd love to visit
      </SectionLabel>
      <p className="text-xs text-gray-500 -mt-1.5 mb-3">
        Verified places in your towns that match your interests. We'll include them where they fit your days, opening hours and route.
      </p>
      {unmatchedText && (
        <p role="status" className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Your chosen {townCount === 1 ? 'municipality has' : 'municipalities have'} no {unmatchedText} places. The planner may add one from a nearby municipality if it fits your day.
        </p>
      )}

      {preferred.length > 0 && (
        <ul className="flex flex-wrap gap-2 mb-3">
          {preferred.map((d) => (
            <li key={d.id}>
              <button
                type="button"
                onClick={() => togglePreferred(d.id)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary-500 pl-3 pr-2 py-1 text-xs font-medium text-white hover:bg-primary-600 transition-colors"
              >
                {d.name} <FiX size={13} aria-hidden="true" />
                <span className="sr-only">Remove {d.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {placesLoading ? (
        <div className="space-y-2" aria-hidden="true">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
        </div>
      ) : matchingPlaces.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 px-4 py-5 text-center text-sm text-gray-500">
          {placesFailed
            ? "We couldn't load the places in your towns. You can still continue without picking any."
            : !sightseeingPicked
              ? 'Food and Shopping are planned around restaurants and souvenir shops. Add a sightseeing interest to pick places.'
              : townKey === ''
                ? 'Pick municipalities in the first step to choose places here. Otherwise SOSOGON chooses them for you.'
                : 'No verified places in your towns match the interests you picked.'}
        </p>
      ) : (
        <>
          <div className="relative mb-2">
            <FiSearch size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              id="place_search"
              type="search"
              className="input-field pl-10"
              placeholder={`Search ${matchingPlaces.length} places…`}
              value={placeSearch}
              onChange={(e) => setPlaceSearch(e.target.value)}
            />
          </div>
          <ul className="max-h-72 overflow-y-auto rounded-xl border border-gray-200 divide-y divide-gray-100" aria-label="Places to pick">
            {shownPlaces.length === 0 && <li className="px-4 py-5 text-center text-sm text-gray-500">No place matches "{placeSearch}".</li>}
            {shownPlaces.map((d) => {
              const isSelected = formData.preferred_destinations.includes(d.id)
              const full = !isSelected && preferred.length >= MAX_PREFERRED
              const image = d.images?.find((img) => img.is_primary) || d.images?.[0]
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    disabled={full}
                    onClick={() => togglePreferred(d.id)}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      isSelected ? 'bg-primary-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <img src={getImageUrl(image, { thumbnail: true })} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover bg-gray-100"
                      loading="lazy"
                      onError={(e) => { e.target.onerror = null; e.target.src = IMAGE_FALLBACK_SVG }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-sm font-semibold ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>{d.name}</span>
                      <span className="block truncate text-xs text-gray-500">
                        {[d.category?.name, d.municipality?.name].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        isSelected ? 'border-primary-500 bg-primary-500 text-white' : 'border-gray-300 text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <FiCheck size={13} />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          {morePlaces && (
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={loadMorePlaces}
                disabled={places.loadingMore}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-primary-600 hover:bg-primary-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {places.loadingMore && <FiLoader size={12} className="animate-spin" aria-hidden="true" />}
                Load more places
              </button>
              {places.moreFailed && <span role="alert" className="text-xs text-red-600">We couldn't load more places. Please try again.</span>}
            </div>
          )}
          {preferred.length >= MAX_PREFERRED && <p className="text-xs text-gray-500 mt-2">You've picked {MAX_PREFERRED} places, the most we can plan around.</p>}
        </>
      )}
    </div>
  )
}
