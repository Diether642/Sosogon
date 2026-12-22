import { useState, useEffect, useRef } from 'react'
import useMunicipalities from './planner/useMunicipalities'
import useTownStays from './planner/useTownStays'
import useItineraryPlaces from './planner/useItineraryPlaces'
import getTripFacts from './planner/getTripFacts'
import DestinationsStep from './planner/DestinationsStep'
import DetailsStep from './planner/DetailsStep'
import PreferencesStep from './planner/PreferencesStep'
import ReviewStep from './planner/ReviewStep'
import StepNav from './planner/StepNav'
import { ProgressSteps } from './planner/ui'
import { MAX_TRAVELERS, STEPS, REVIEW_STEP } from './planner/utils'

/**
 * The trip planner as guided steps: destinations, trip details, preferences, then a review.
 * Answers persist across steps, and the review submits exactly the payload the single-page form
 * used to (same fields, same validation). onSubmit also gets the answers themselves, and
 * `initialForm` (answers saved before a login) restores them and opens on the review.
 */
export default function ItineraryPreferenceForm({ onSubmit, loading, limitReached = false, initialForm = null }) {
  const [search, setSearch] = useState('')
  const [placeSearch, setPlaceSearch] = useState('')
  const [step, setStep] = useState(initialForm ? REVIEW_STEP : 0)
  // Steps where Continue was pressed, so their problems are shown (not before the tourist tries).
  const [attempted, setAttempted] = useState({})
  const headingRef = useRef(null)
  const firstRender = useRef(true)
  const [formData, setFormData] = useState({
    municipality_ids: [],
    start_date: '',
    end_date: '',
    // "HH:mm" when the tourist arrives on Day 1; empty lets the planner assume 10:00 AM.
    arrival_time: '',
    // "HH:mm" when the tourist leaves on the last day; empty keeps the last day running through dinner.
    departure_time: '',
    // None picked until the tourist chooses; none at all plans a balanced trip.
    interests: [],
    // Pace, budget, food and transport start unanswered too: the tourist picks each one.
    travel_pace: '',
    budget: '',
    travelers: 1,
    food_preference: '',
    accommodation_type: 'no_preference',
    // Whether the planner suggests a stay (null until the tourist answers), and the stay and room
    // they picked themselves (optional; the planner picks when left empty).
    accommodation_needed: null,
    // How the tourist plans to get around; sent with the request for later transportation guidance.
    transport_preference: '',
    accommodation_id: null,
    room_id: null,
    additional_preferences: '',
    preferred_destinations: [],
    ...initialForm,
  })
  const set = (fields) => setFormData((prev) => ({ ...prev, ...fields }))

  const { municipalities, townsLoaded } = useMunicipalities()
  const staysByTown = useTownStays(formData.municipality_ids)
  const itineraryPlaces = useItineraryPlaces(formData)
  const { preferred } = itineraryPlaces
  const facts = getTripFacts(formData, staysByTown)
  const { numDays, chosenStay, chosenRoom, problems } = facts
  const firstProblemStep = problems.findIndex(Boolean)
  const ready = firstProblemStep === -1

  // On a step change, bring its heading into view and focus it for keyboard and screen-reader users.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const heading = headingRef.current
    if (!heading) return
    if (heading.getBoundingClientRect().top < 80) heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
    heading.focus({ preventScroll: true })
  }, [step])

  const toggleMunicipality = (id) => {
    setFormData((prev) => ({
      ...prev,
      municipality_ids: prev.municipality_ids.includes(id)
        ? prev.municipality_ids.filter((m) => m !== id)
        : [...prev.municipality_ids, id],
    }))
  }

  // A step can be opened when every step before it is complete (earlier steps always).
  const canOpen = (i) => i <= step || problems.slice(0, i).every((p) => !p)
  const goTo = (i) => {
    if (canOpen(i)) setStep(i)
  }
  const goNext = () => {
    setAttempted((prev) => ({ ...prev, [step]: true }))
    if (!problems[step]) {
      setStep((s) => Math.min(s + 1, REVIEW_STEP))
      return
    }
    // Long steps: bring the first unanswered question into view once its message shows.
    requestAnimationFrame(() => {
      document.querySelector('form [role="alert"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Enter in a field on an earlier step moves on instead of generating.
    if (step < REVIEW_STEP) {
      goNext()
      return
    }
    if (!ready) {
      setAttempted({ 0: true, 1: true, 2: true })
      setStep(firstProblemStep)
      return
    }
    const { arrival_time: arrivalTime, departure_time: departureTime, ...rest } = formData
    onSubmit({
      ...rest,
      ...(arrivalTime ? { arrival_time: arrivalTime.slice(0, 5) } : {}),
      ...(departureTime ? { departure_time: departureTime.slice(0, 5) } : {}),
      preferred_destinations: preferred.map((d) => d.id),
      accommodation_needed: Boolean(formData.accommodation_needed),
      accommodation_id: chosenStay?.id ?? null,
      room_id: chosenStay && chosenRoom ? chosenRoom.id : null,
      municipality_ids: formData.municipality_ids.map(Number),
      num_days: numDays,
      travelers: Math.min(Math.max(Number(formData.travelers) || 1, 1), MAX_TRAVELERS),
    }, formData)
  }

  const selectedTowns = formData.municipality_ids.map((id) => municipalities.find((m) => m.id === id)).filter(Boolean)
  const current = STEPS[step]

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ProgressSteps current={step} canOpen={canOpen} onOpen={goTo} />

      <div key={step} className="animate-[fadeSlideUp_0.3s_ease-out_both]">
        <header className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary-600 mb-1.5">
            Step {step + 1} of {STEPS.length} · {current.title}
          </p>
          <h3 ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl font-heading font-bold text-gray-900 focus:outline-none scroll-mt-28">
            {current.heading}
          </h3>
          <p className="text-sm text-gray-500 mt-1.5">{current.description}</p>
        </header>

        {step === 0 && (
          <DestinationsStep
            formData={formData}
            municipalities={municipalities}
            townsLoaded={townsLoaded}
            search={search}
            setSearch={setSearch}
            toggleMunicipality={toggleMunicipality}
          />
        )}
        {step === 1 && <DetailsStep formData={formData} set={set} facts={facts} attempted={attempted} setStep={setStep} />}
        {step === 2 && (
          <PreferencesStep
            formData={formData}
            set={set}
            setFormData={setFormData}
            facts={facts}
            attempted={attempted}
            placePickerProps={{ setFormData, itineraryPlaces, placeSearch, setPlaceSearch }}
          />
        )}
        {step === REVIEW_STEP && (
          <ReviewStep
            formData={formData}
            facts={facts}
            selectedTowns={selectedTowns}
            preferred={preferred}
            limitReached={limitReached}
            setStep={setStep}
          />
        )}
      </div>

      <StepNav step={step} loading={loading} limitReached={limitReached} ready={ready} setStep={setStep} goNext={goNext} />
    </form>
  )
}
