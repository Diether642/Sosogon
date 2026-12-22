import { useState, useEffect, useRef } from 'react'
import { getAccommodations } from '../../../api/accommodations'

export default function useTownStays(municipalityIds) {
  // Approved stays of each selected town, with their rooms (town id => list, or 'error').
  const [staysByTown, setStaysByTown] = useState({})
  const requestedStayTowns = useRef(new Set())

  useEffect(() => {
    municipalityIds
      .filter((id) => !requestedStayTowns.current.has(id))
      .forEach((id) => {
        requestedStayTowns.current.add(id)
        getAccommodations({ municipality_id: id, per_page: 50, with_rooms: 1 })
          .then((data) => setStaysByTown((prev) => ({ ...prev, [id]: data.data || [] })))
          .catch(() => setStaysByTown((prev) => ({ ...prev, [id]: 'error' })))
      })
  }, [municipalityIds])

  return staysByTown
}
