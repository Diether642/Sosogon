import { useState, useEffect } from 'react'
import { getMunicipalities } from '../../../api/admin'

export default function useMunicipalities() {
  const [municipalities, setMunicipalities] = useState([])
  const [townsLoaded, setTownsLoaded] = useState(false)

  useEffect(() => {
    getMunicipalities()
      .then(setMunicipalities)
      .catch(() => {})
      .finally(() => setTownsLoaded(true))
  }, [])

  return { municipalities, townsLoaded }
}
