import { useRef, useState } from 'react'
import { AlertCircle, ArrowRight, Check, Copy, Loader2, Mail, MapPin } from 'lucide-react'
import { CONTACT_CONTENT, fullName } from '@/data/portfolio'
import { SocialLinks } from '@/components/portfolio/SocialLinks'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

interface FormValues {
  name: string
  email: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  message?: string
}

interface Web3FormsResponse {
  success?: boolean
  message?: string
}

const INITIAL_VALUES: FormValues = { name: '', email: '', message: '' }
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'
const NAME_MAX_LEN = 100
const EMAIL_MAX_LEN = 254
const MESSAGE_MAX_LEN = 3000

/** Strip unsafe ASCII control characters (keeping newline/tab for message readability). */
function sanitizeInputText(raw: string): string {
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
}

function validateField(field: keyof FormValues, value: string): string | undefined {
  const trimmed = sanitizeInputText(value).trim()
  if (field === 'name') {
    if (trimmed.length < 2) return 'Please enter your name (at least 2 characters).'
    if (trimmed.length > NAME_MAX_LEN) return `Name cannot exceed ${NAME_MAX_LEN} characters.`
  }
  if (field === 'email') {
    if (trimmed.length > EMAIL_MAX_LEN || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Please enter a valid email address.'
    }
  }
  if (field === 'message') {
    if (trimmed.length < 10) return 'Please include a short message (at least 10 characters).'
    if (trimmed.length > MESSAGE_MAX_LEN) return `Message cannot exceed ${MESSAGE_MAX_LEN} characters.`
  }
  return undefined
}

export function ContactSection() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [submitFeedback, setSubmitFeedback] = useState('')
  const [copied, setCopied] = useState(false)

  // Atomic ref guard blocks rapid double-click / multi-Enter duplicate requests
  const submittingRef = useRef(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const botcheckRef = useRef<HTMLInputElement>(null)

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (submitStatus !== 'idle') {
      setSubmitStatus('idle')
      setSubmitFeedback('')
    }
    if (errors[field]) {
      const nextErr = validateField(field, value)
      if (!nextErr) {
        setErrors((prev) => ({ ...prev, [field]: undefined }))
      }
    }
  }

  const handleBlur = (field: keyof FormValues) => {
    if (!touched[field] && values[field].length === 0) return
    setTouched((prev) => ({ ...prev, [field]: true }))
    const err = validateField(field, values[field])
    setErrors((prev) => ({ ...prev, [field]: err }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (submittingRef.current) return
    if (botcheckRef.current?.checked) return

    const nextErrors: FormErrors = {
      name: validateField('name', values.name),
      email: validateField('email', values.email),
      message: validateField('message', values.message),
    }

    setTouched({ name: true, email: true, message: true })
    setErrors(nextErrors)

    if (nextErrors.name) {
      nameRef.current?.focus()
      return
    }
    if (nextErrors.email) {
      emailRef.current?.focus()
      return
    }
    if (nextErrors.message) {
      messageRef.current?.focus()
      return
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim() ?? ''
    if (!accessKey) {
      setSubmitStatus('error')
      setSubmitFeedback(
        `Contact messaging is temporarily unavailable. Please reach out directly at ${CONTACT_CONTENT.email}.`
      )
      return
    }

    const trimmedName = sanitizeInputText(values.name).trim().slice(0, NAME_MAX_LEN)
    const trimmedEmail = sanitizeInputText(values.email).trim().slice(0, EMAIL_MAX_LEN)
    const trimmedMessage = sanitizeInputText(values.message).trim().slice(0, MESSAGE_MAX_LEN)

    submittingRef.current = true
    setIsSubmitting(true)
    setSubmitStatus('idle')
    setSubmitFeedback('')

    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 15000)

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: accessKey,
          name: trimmedName,
          email: trimmedEmail,
          replyto: trimmedEmail,
          subject: `New Portfolio Inquiry from ${trimmedName}`,
          from_name: `${trimmedName} — ${fullName} Portfolio`,
          message: trimmedMessage,
          botcheck: false,
        }),
      })

      const data = (await response.json().catch(() => null)) as Web3FormsResponse | null

      if (!response.ok || !data?.success) {
        throw new Error(
          `Unable to deliver your message right now. Please try again shortly or email ${CONTACT_CONTENT.email} directly.`
        )
      }

      setSubmitStatus('success')
      setSubmitFeedback(
        'Message sent successfully! Thank you for reaching out — I will respond to your email soon.'
      )
      setValues(INITIAL_VALUES)
      setTouched({})
      setErrors({})
    } catch (error) {
      const isAbort = error instanceof Error && error.name === 'AbortError'
      setSubmitStatus('error')
      setSubmitFeedback(
        isAbort
          ? `Request timed out while sending. Please check your connection or email ${CONTACT_CONTENT.email} directly.`
          : `Unable to deliver your message right now. Please try again shortly or email ${CONTACT_CONTENT.email} directly.`
      )
    } finally {
      window.clearTimeout(timeoutId)
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_CONTENT.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="contact"
      tabIndex={-1}
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-t border-[rgb(23_20_18/0.12)] bg-ea-paper/55 py-20 sm:py-28"
    >
      <div className="portfolio-section-wrap">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-ea-mono text-xs font-medium tracking-[0.2em] text-ea-accent uppercase">
              {CONTACT_CONTENT.eyebrow}
            </p>
            <h2
              id="contact-heading"
              className="mt-4 font-ea-display text-3xl leading-[1.02] font-black tracking-[-0.03em] text-ea-ink uppercase sm:text-5xl"
            >
              {CONTACT_CONTENT.heading}
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed font-light text-ea-muted">
              {CONTACT_CONTENT.description}
            </p>

            <div className="mt-8 space-y-4 border-t border-[rgb(23_20_18/0.12)] pt-6 text-sm">
              <div className="flex flex-wrap items-center gap-3">
                <Mail className="h-4 w-4 text-ea-accent" aria-hidden />
                <a
                  href={`mailto:${CONTACT_CONTENT.email}`}
                  className="font-medium text-ea-ink underline decoration-ea-accent/50 underline-offset-4 hover:text-ea-accent"
                >
                  {CONTACT_CONTENT.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[rgb(23_20_18/0.2)] px-3 text-[11px] font-medium tracking-[0.08em] text-ea-ink uppercase transition-colors hover:border-ea-ink"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-ea-accent" aria-hidden />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3 text-ea-muted">
                <MapPin className="h-4 w-4 text-ea-accent" aria-hidden />
                <span>{CONTACT_CONTENT.location}</span>
              </div>

              <p className="font-ea-mono text-xs tracking-[0.12em] text-ea-ink uppercase">
                {CONTACT_CONTENT.availability}
              </p>
            </div>

            <div className="mt-8 border-t border-[rgb(23_20_18/0.12)] pt-6">
              <p className="mb-3 font-ea-mono text-[10px] font-medium tracking-[0.18em] text-[#55565B] uppercase">
                Official Profiles
              </p>
              <SocialLinks variant="contact" />
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              noValidate
              aria-labelledby="contact-heading"
              onSubmit={handleSubmit}
              className="rounded-lg border border-[rgb(23_20_18/0.14)] bg-[#fbf9f5] p-6 shadow-[0_18px_40px_-24px_rgb(23_20_18/0.3)] sm:p-8"
            >
              {/* Web3Forms honeypot spam trap */}
              <input
                ref={botcheckRef}
                type="checkbox"
                name="botcheck"
                tabIndex={-1}
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid gap-6">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-ea-ink uppercase">
                    Full Name <span aria-hidden="true" className="text-ea-accent">*</span>
                  </label>
                  <Input
                    ref={nameRef}
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    maxLength={NAME_MAX_LEN}
                    required
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    placeholder="Your name"
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="mt-1.5 text-xs font-medium text-ea-accent">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-ea-ink uppercase">
                    Email Address <span aria-hidden="true" className="text-ea-accent">*</span>
                  </label>
                  <Input
                    ref={emailRef}
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={EMAIL_MAX_LEN}
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    placeholder="you@company.com"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="mt-1.5 text-xs font-medium text-ea-accent">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-ea-ink uppercase">
                    Message <span aria-hidden="true" className="text-ea-accent">*</span>
                  </label>
                  <Textarea
                    ref={messageRef}
                    id="contact-message"
                    name="message"
                    maxLength={MESSAGE_MAX_LEN}
                    required
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-help'}
                    value={values.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    onBlur={() => handleBlur('message')}
                    placeholder="Share a role, project idea, or question..."
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-ea-muted">
                    <p id="contact-message-help">Minimum 10 characters.</p>
                    <span className="font-ea-mono text-[11px] tabular-nums">
                      {values.message.length} / {MESSAGE_MAX_LEN}
                    </span>
                  </div>
                  {errors.message && (
                    <p id="contact-message-error" className="mt-1 text-xs font-medium text-ea-accent">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="group relative isolate inline-flex min-h-12 items-center gap-3 overflow-hidden rounded-full border border-[rgb(23_20_18/0.4)] bg-transparent pr-1.5 pl-5 text-xs font-semibold tracking-[0.1em] text-ea-ink uppercase transition-colors hover:border-ea-ink hover:bg-ea-ink hover:text-ea-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ea-accent disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-ea-accent text-ea-page transition-transform group-hover:scale-105">
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                      ) : (
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      )}
                    </span>
                  </button>

                  <div role="status" aria-live="polite" className="max-w-sm text-xs font-medium text-ea-ink">
                    {submitStatus === 'success' && (
                      <span className="inline-flex items-start gap-1.5 text-[#141416]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-ea-accent" aria-hidden />
                        <span>{submitFeedback}</span>
                      </span>
                    )}
                    {submitStatus === 'error' && (
                      <span className="inline-flex items-start gap-1.5 text-ea-accent">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                        <span>{submitFeedback}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
