import { FiArrowLeft, FiArrowRight, FiCompass, FiLoader } from 'react-icons/fi'
import { REVIEW_STEP } from './utils'

export default function StepNav({ step, loading, limitReached, ready, setStep, goNext }) {
  return (
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-gray-100 pt-5">
      {step > 0 ? (
        <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary" disabled={loading}>
          <FiArrowLeft size={16} aria-hidden="true" /> Back
        </button>
      ) : (
        <span />
      )}
      {step < REVIEW_STEP ? (
        <button type="button" onClick={goNext} className="btn-primary">
          {step === REVIEW_STEP - 1 ? 'Review trip' : 'Continue'} <FiArrowRight size={16} aria-hidden="true" />
        </button>
      ) : (
        <button
          type="submit"
          className="btn-primary justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading || limitReached || !ready}
        >
          {loading ? (
            <>
              <FiLoader size={16} className="animate-spin" aria-hidden="true" /> Generating Itinerary...
            </>
          ) : (
            <>
              <FiCompass size={16} aria-hidden="true" /> Generate My Itinerary
            </>
          )}
        </button>
      )}
    </div>
  )
}
