"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { CheckCircle2, Loader2, Send } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type FormValues = {
  name: string
  email: string
  subject: string
  message: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY_FORM: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const fieldClassName =
  "h-11 w-full rounded-xl border-[#dfe4ef] bg-[#fbfcff] px-3.5 text-[14px] text-[#101828] shadow-none placeholder:text-[#9aa3b5] hover:border-[#cfd6e5] focus-visible:border-[#b9aef8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#5b3df2]/10 aria-invalid:border-red-300 aria-invalid:bg-red-50/30 aria-invalid:ring-red-100"

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const subject = values.subject.trim()
  const message = values.message.trim()

  if (!name) {
    errors.name = "Please enter your name."
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters."
  }

  if (!email) {
    errors.email = "Please enter your email address."
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as you@example.com."
  }

  if (!subject) {
    errors.subject = "Please add a subject."
  } else if (subject.length < 3) {
    errors.subject = "Subject must be at least 3 characters."
  }

  if (!message) {
    errors.message = "Please write your message."
  } else if (message.length < 10) {
    errors.message = "Message must be at least 10 characters."
  } else if (message.length > 1000) {
    errors.message = "Message must be 1000 characters or fewer."
  }

  return errors
}

export function ContactForm() {
  const formId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedName, setSubmittedName] = useState("")

  const ids = {
    name: `${formId}-name`,
    email: `${formId}-email`,
    subject: `${formId}-subject`,
    message: `${formId}-message`,
  }

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setSubmittedName("")
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedValues: FormValues = {
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    }
    const nextErrors = validateForm(trimmedValues)

    if (Object.keys(nextErrors).length > 0) {
      setValues(trimmedValues)
      setErrors(nextErrors)
      const firstInvalidField = (
        Object.keys(nextErrors) as Array<keyof FormValues>
      )[0]

      window.requestAnimationFrame(() => {
        formRef.current
          ?.querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)
          ?.focus()
      })
      return
    }

    setErrors({})
    setIsSubmitting(true)

    // Simulated submission: this contact form is front-end only.
    await new Promise((resolve) => window.setTimeout(resolve, 650))

    setIsSubmitting(false)
    setValues(EMPTY_FORM)
    setSubmittedName(trimmedValues.name)
    toast.success("Message sent successfully", {
      description: `Thanks, ${trimmedValues.name}. This is a simulated submission — no data was sent or stored.`,
    })
  }

  return (
    <Card className="rounded-[24px] border border-[#e8ebf5] bg-white py-0 shadow-[0_22px_50px_-36px_rgba(15,23,42,0.4)] ring-0">
      <div className="p-5 sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f1eeff] text-[#5b3df2]">
            <Send
              aria-hidden="true"
              className="size-[19px]"
              strokeWidth={1.9}
            />
          </span>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-[#5b3df2] uppercase">
              Send a message
            </p>
            <h2 className="mt-1 text-[22px] leading-tight font-extrabold tracking-[-0.025em] text-[#0f172a]">
              How can we help?
            </h2>
          </div>
        </div>

        <p className="mt-4 text-[13.5px] leading-6 text-[#667187]">
          Share a few details and we&apos;ll point you in the right direction.
          This demo form validates your entries and simulates a successful
          submission — it is not connected to a backend yet.
        </p>

        {submittedName ? (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-[13px] leading-6 text-emerald-800"
          >
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-emerald-600"
              strokeWidth={2}
            />
            <p>
              Thanks, <span className="font-semibold">{submittedName}</span>.
              Your message was recorded for this demo only — no data was sent or
              stored.
            </p>
          </div>
        ) : null}

        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit}
          aria-busy={isSubmitting}
          className="mt-6 space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label
                htmlFor={ids.name}
                className="mb-1.5 text-[13px] font-semibold text-[#1c2638]"
              >
                Full name
              </Label>
              <Input
                id={ids.name}
                name="name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Ayesha Rahman"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${ids.name}-error` : undefined}
                className={fieldClassName}
              />
              {errors.name ? (
                <p
                  id={`${ids.name}-error`}
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-red-600"
                >
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div>
              <Label
                htmlFor={ids.email}
                className="mb-1.5 text-[13px] font-semibold text-[#1c2638]"
              >
                Email address
              </Label>
              <Input
                id={ids.email}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? `${ids.email}-error` : undefined
                }
                className={fieldClassName}
              />
              {errors.email ? (
                <p
                  id={`${ids.email}-error`}
                  role="alert"
                  className="mt-1.5 text-[12px] font-medium text-red-600"
                >
                  {errors.email}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <Label
              htmlFor={ids.subject}
              className="mb-1.5 text-[13px] font-semibold text-[#1c2638]"
            >
              Subject
            </Label>
            <Input
              id={ids.subject}
              name="subject"
              type="text"
              placeholder="e.g. Question about a recent order"
              value={values.subject}
              onChange={(event) => updateField("subject", event.target.value)}
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={
                errors.subject ? `${ids.subject}-error` : undefined
              }
              className={fieldClassName}
            />
            {errors.subject ? (
              <p
                id={`${ids.subject}-error`}
                role="alert"
                className="mt-1.5 text-[12px] font-medium text-red-600"
              >
                {errors.subject}
              </p>
            ) : null}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <Label
                htmlFor={ids.message}
                className="text-[13px] font-semibold text-[#1c2638]"
              >
                Message
              </Label>
              <span
                aria-hidden="true"
                className={cn(
                  "text-[11.5px] font-medium",
                  values.message.length > 1000
                    ? "text-red-600"
                    : "text-[#8a94a8]"
                )}
              >
                {values.message.length}/1000
              </span>
            </div>
            <Textarea
              id={ids.message}
              name="message"
              rows={6}
              maxLength={1000}
              placeholder="Tell us what you need help with, including any order or product details."
              value={values.message}
              onChange={(event) => updateField("message", event.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? `${ids.message}-error` : undefined
              }
              className={cn(fieldClassName, "min-h-[150px] resize-y py-3")}
            />
            {errors.message ? (
              <p
                id={`${ids.message}-error`}
                role="alert"
                className="mt-1.5 text-[12px] font-medium text-red-600"
              >
                {errors.message}
              </p>
            ) : (
              <p className="mt-1.5 text-[12px] leading-5 text-[#8a94a8]">
                Please include at least 10 characters so we can understand your
                question.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] leading-5 text-[#8a94a8]">
              All fields are required. Submissions are simulated.
            </p>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full gap-2 rounded-xl bg-[#5b3df2] px-5 text-[14px] font-bold text-white shadow-[0_10px_22px_-14px_rgba(91,61,242,0.95)] hover:bg-[#4f32e9] focus-visible:ring-3 focus-visible:ring-[#5b3df2]/30 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send aria-hidden="true" className="size-4" />
                  Send message
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  )
}
