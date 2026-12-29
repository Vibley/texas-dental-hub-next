'use client'

import { useState } from 'react'
import Icon from './Icon'
import './appointment.css'
import { trackEvent } from '@/lib/analytics'
import { getTrackingIdentity } from '@/lib/trackingIdentity'

export default function AppointmentForm({
  titleId,
  clinicId,
  clinicName,
  city,
  onClose,
}: {
  titleId: string
  clinicId: string | number
  clinicName: string
  city: string
  onClose: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const [error, setError] = useState('')

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()

    /*
     * Prevent accidental double submissions.
     */
    if (loading) return

    setError('')
    setLoading(true)

    /*
     * Store the form reference before any await.
     */
    const form = e.currentTarget
    const formData = new FormData(form)
    const sourcePage = window.location.pathname

    try {
      /*
       * ----------------------------------------
       * 1. Submit the actual appointment lead
       * ----------------------------------------
       */
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clinic_id: clinicId,
          source_page: sourcePage,
          patient_name: String(formData.get('name') ?? '').trim(),
          email: String(formData.get('email') ?? '').trim(),
          phone: String(formData.get('phone') ?? '').trim(),
          message: String(formData.get('message') ?? '').trim(),
        }),
      })

      /*
       * ----------------------------------------
       * Lead submission failed
       * ----------------------------------------
       */
      if (!response.ok) {
        setError('We could not send your request. Please try again or call the office.')
        return
      }

      setSuccess(true)
      form.reset()

      // Tracking failures must never prompt a second appointment request.
      try {
        const { visitorId, sessionId } = getTrackingIdentity()
        const trackingResponse = await fetch(
          '/api/track-call',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              clinic_id: clinicId,
              source_page: sourcePage,
              source_position: 'appointment_submit',
              visitor_id: visitorId,
              session_id: sessionId,
            }),
          }
        )

        if (!trackingResponse.ok) {
          console.error(
            'Appointment analytics tracking failed'
          )
        }
      } catch (trackingError) {
        console.error(
          'Appointment analytics request failed:',
          trackingError
        )
      }

      /*
       * ----------------------------------------
       * 4. GA4 conversion tracking
       * ----------------------------------------
       */
      try {
        trackEvent('appointment_submit', {
          clinic_name: clinicName,
          city,
        })
      } catch (analyticsError) {
        console.error(
          'GA appointment tracking failed:',
          analyticsError
        )
      }


    } catch (error) {
      console.error(
        'Appointment request error:',
        error
      )

      setError('We could not confirm delivery. Please check with the office before resending.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="request-success" role="status">
        <Icon name="check" />
        <h2 id={titleId}>Request submitted</h2>
        <p>Your request for <strong>{clinicName}</strong> has been received.
          Your appointment is only booked once the office confirms it.</p>
        <button className="request-submit" type="button" onClick={onClose} autoFocus>Done</button>
      </div>
    )
  }

  return (
    <>
      <header className="request-heading">
        <Icon name="calendar" />
        <div>
          <h2 id={titleId}>Request an appointment</h2>
          <p>{clinicName}</p>
        </div>
      </header>
      <form className="request-fields" onSubmit={handleSubmit} aria-busy={loading}>
        <p>All fields are required. The office will need to confirm your appointment.</p>
        <label>
          Full name
          <input name="name" placeholder="First and last name" autoComplete="name" required pattern=".*\S.*" />
        </label>
        <div className="request-contact">
          <label>
            Email address
            <input name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          </label>
          <label>
            Phone number
            <input name="phone" type="tel" placeholder="(713) 555-0123" autoComplete="tel" required
              pattern="(?:[^0-9]*[0-9]){7,15}[^0-9]*" title="Enter a phone number with 7 to 15 digits." />
          </label>
        </div>
        <label>
          Message
          <textarea name="message" required rows={3} aria-describedby={titleId + '-hint'}
            onChange={event => event.target.setCustomValidity(event.target.value.trim() ? '' : 'Please enter a message.')}
            placeholder="For example, I would like a cleaning on a weekday morning." />
        </label>
        <small id={titleId + '-hint'}>Include your preferred days or times. Leave out medical details and insurance ID numbers.</small>
        {error && <div role="alert">{error}</div>}
        <button type="submit" className="request-submit" disabled={loading}>
          {loading ? 'Sending request...' : 'Send appointment request'}
          {!loading && <Icon name="arrow" />}
        </button>
      </form>
    </>
  )
}
