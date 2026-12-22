import { FiCheck, FiEdit3 } from 'react-icons/fi'
import { STEPS } from './utils'

export function SectionLabel({ icon: Icon, children, aside, htmlFor }) {
  const Tag = htmlFor ? 'label' : 'p'
  return (
    <div className="flex items-center justify-between gap-2 mb-3">
      <Tag htmlFor={htmlFor} className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
        {Icon && <Icon size={15} className="text-primary-500" aria-hidden="true" />} {children}
      </Tag>
      {aside}
    </div>
  )
}

export function FieldError({ children }) {
  return (
    <p role="alert" className="mt-2 text-sm text-red-600">
      {children}
    </p>
  )
}

export function ProgressSteps({ current, canOpen, onOpen }) {
  return (
    <nav aria-label="Planning steps" className="mb-8">
      <ol className="flex items-center">
        {STEPS.map((step, i) => {
          const done = i < current
          const active = i === current
          const Icon = step.icon
          return (
            <li key={step.key} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1' : ''}`}>
              <button
                type="button"
                onClick={() => onOpen(i)}
                disabled={!canOpen(i)}
                aria-current={active ? 'step' : undefined}
                className="group flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 disabled:cursor-not-allowed"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    active
                      ? 'border-primary-500 bg-primary-500 text-white'
                      : done
                        ? 'border-primary-500 bg-primary-50 text-primary-600 group-hover:bg-primary-100'
                        : 'border-gray-200 bg-white text-gray-400'
                  }`}
                >
                  {done ? <FiCheck size={16} aria-hidden="true" /> : <Icon size={15} aria-hidden="true" />}
                </span>
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${active ? 'text-primary-700' : done ? 'text-gray-700' : 'text-gray-400'} ${
                    active ? '' : 'hidden sm:inline'
                  }`}
                >
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <span className={`mx-2 sm:mx-3 h-0.5 flex-1 rounded-full ${done ? 'bg-primary-400' : 'bg-gray-200'}`} aria-hidden="true" />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function ReviewSection({ title, icon: Icon, onEdit, children }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Icon size={14} aria-hidden="true" />
          </span>
          {title}
        </h4>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary-600 hover:bg-primary-50 transition-colors"
        >
          <FiEdit3 size={12} aria-hidden="true" /> Edit <span className="sr-only">{title}</span>
        </button>
      </div>
      {children}
    </section>
  )
}

export function ReviewRow({ label, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-4 py-1.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 sm:w-36 shrink-0">{label}</dt>
      <dd className="text-sm text-gray-900 min-w-0 break-words">{children}</dd>
    </div>
  )
}

export function Chip({ children }) {
  return <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700">{children}</span>
}
