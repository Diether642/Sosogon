import { useState, useEffect } from 'react'
import { INTERESTS } from '../../../utils/constants'
import { getItineraryPlaces } from '../../../api/itineraries'
import { PLACES_PER_PAGE, PLACES_DEBOUNCE_MS, placesById, labelOf } from './utils'

// What the picker shows, worked out from the loaded list.
function derivePlaces(formData, places, seenPlaces, { placesWanted, placesKey, interestKey }) {
  const placesCurrent = placesWanted && places.key === placesKey
  const placesLoading = placesWanted && (!placesCurrent || places.status === 'loading')
  const placesFailed = placesCurrent && places.status === 'error'
  const matchingPlaces = placesCurrent && places.status === 'ready' ? places.items : []
  // With no interest picked, or only Food and Shopping, there are no places to pick.
  const sightseeingPicked = interestKey !== '' && (!placesCurrent || places.sightseeing)
  const morePlaces = placesCurrent && places.status === 'ready' && places.page < places.lastPage
  // Sightseeing interests no place in the chosen towns matches (e.g. "Culture or History").
  const unmatchedInterests = placesCurrent && places.status === 'ready' ? places.unmatched.map((value) => labelOf(INTERESTS, value)) : []
  const unmatchedText = unmatchedInterests.length > 1
    ? `${unmatchedInterests.slice(0, -1).join(', ')} or ${unmatchedInterests[unmatchedInterests.length - 1]}`
    : unmatchedInterests[0]
  // A picked place stays picked while it is in the list. Once the whole list is loaded, one that
  // isn't in it no longer matches and is dropped; until then (loading, more pages, an error) it is
  // kept, and generation checks it again.
  const placesComplete = !placesWanted || (placesCurrent && places.status === 'ready' && !morePlaces)
  const preferred = formData.preferred_destinations
    .map((id) => matchingPlaces.find((d) => d.id === id) || (placesComplete ? null : seenPlaces[id]))
    .filter(Boolean)
  return { matchingPlaces, placesLoading, placesFailed, sightseeingPicked, morePlaces, unmatchedText, preferred }
}

export default function useItineraryPlaces(formData) {
  // The picker's places: the published destinations in the selected towns that the selected
  // interests select, as the backend decides (the same rule generation uses). `key` says which
  // towns and interests they are for; pages load one at a time.
  const [places, setPlaces] = useState({ key: '', status: 'idle', sightseeing: true, unmatched: [], items: [], page: 0, lastPage: 0, loadingMore: false, moreFailed: false })
  // Every place a response has shown (id => place), so a picked place keeps its chip while a new list loads.
  const [seenPlaces, setSeenPlaces] = useState({})
  // One request for all selected towns and interests, a moment after the last change; a newer
  // selection cancels the request still running for an older one.
  const townKey = [...formData.municipality_ids].map(Number).sort((a, b) => a - b).join(',')
  const interestKey = [...formData.interests].sort().join(',')
  const placesKey = `${townKey}|${interestKey}`
  const placesWanted = townKey !== ''
  // No interests: the backend lists the places a balanced trip draws from.
  const interestList = (key) => (key ? key.split(',') : [])
  useEffect(() => {
    if (!placesWanted) return undefined
    const controller = new AbortController()
    const timer = setTimeout(() => {
      setPlaces((prev) => ({ ...prev, key: placesKey, status: 'loading' }))
      getItineraryPlaces({ municipalityIds: townKey.split(',').map(Number), interests: interestList(interestKey), perPage: PLACES_PER_PAGE }, { signal: controller.signal })
        .then((data) => {
          const list = data.data || []
          setSeenPlaces((prev) => ({ ...prev, ...placesById(list) }))
          setPlaces({ key: placesKey, status: 'ready', sightseeing: Boolean(data.sightseeing), unmatched: data.unmatched_interests || [], items: list, page: data.current_page || 1, lastPage: data.last_page || 1, loadingMore: false, moreFailed: false })
        })
        .catch(() => {
          if (!controller.signal.aborted) setPlaces((prev) => ({ ...prev, key: placesKey, status: 'error', items: [] }))
        })
    }, PLACES_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [placesWanted, placesKey, townKey, interestKey])

  // The next page of the same list; ignored if the towns or interests changed meanwhile.
  const loadMorePlaces = () => {
    const { key, page } = places
    setPlaces((prev) => ({ ...prev, loadingMore: true, moreFailed: false }))
    getItineraryPlaces({ municipalityIds: townKey.split(',').map(Number), interests: interestList(interestKey), page: page + 1, perPage: PLACES_PER_PAGE })
      .then((data) => {
        const list = data.data || []
        setSeenPlaces((prev) => ({ ...prev, ...placesById(list) }))
        setPlaces((prev) => {
          if (prev.key !== key || prev.page !== page) return prev
          const known = new Set(prev.items.map((d) => d.id))
          return { ...prev, items: [...prev.items, ...list.filter((d) => !known.has(d.id))], page: data.current_page || page + 1, lastPage: data.last_page || prev.lastPage, loadingMore: false }
        })
      })
      .catch(() => setPlaces((prev) => (prev.key !== key ? prev : { ...prev, loadingMore: false, moreFailed: true })))
  }

  const derived = derivePlaces(formData, places, seenPlaces, { placesWanted, placesKey, interestKey })

  return {
    places, townKey, ...derived, loadMorePlaces,
  }
}
