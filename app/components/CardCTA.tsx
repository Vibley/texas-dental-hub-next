'use client'

import { useState, useEffect, useRef, useId } from 'react'
import { createPortal } from 'react-dom'
import AppointmentForm from '@/app/components/AppointmentForm'
import Icon from './Icon'
import './practice-ui.css'
import { getTrackingIdentity } from '@/lib/trackingIdentity'

export default function CardCTA({
  phone,
  city,
  clinicId,
  clinicName,
}: {
  phone?: string
  city: string
  clinicId: string | number
  clinicName: string
}) {
  const [showModal, setShowModal] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const titleId = useId()
  useEffect(() => {
    if (!showModal) return
    const previousFocus = triggerRef.current || document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [showModal])

  /*
   * ----------------------------------------
   * Track Call Now click
   * ----------------------------------------
   */
  const trackCall = () => {
    const { visitorId, sessionId } = getTrackingIdentity()

    fetch('/api/track-call', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        clinic_id: clinicId,
        source_page: window.location.pathname,
        source_position: 'card_call_button',
        visitor_id: visitorId,
        session_id: sessionId,
      }),
    }).catch((error) => {
      console.error('Call tracking failed:', error)
    })
  }

  /*
   * ----------------------------------------
   * Track appointment modal opening
   * ----------------------------------------
   */
  const handleAppointmentClick = (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation()

    const { visitorId, sessionId } = getTrackingIdentity()

    fetch('/api/track-call', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        clinic_id: clinicId,
        source_page: window.location.pathname,
        source_position: 'appointment_modal_open',
        visitor_id: visitorId,
        session_id: sessionId,
      }),
    }).catch((error) => {
      console.error('Appointment modal tracking failed:', error)
    })

    /*
     * Do not wait for analytics.
     * Open the appointment form immediately.
     */
    triggerRef.current = e.currentTarget
    setShowModal(true)
  }

  return (
    <>
      <div className="practice-contact">
        <div className="card-actions card-cta practice-contact-actions">
          <button type="button" className="contact-primary" aria-label="Request appointment" onClick={handleAppointmentClick}>
            <Icon name="calendar" /> <span><span className="contact-label-extra">Request </span>appointment</span>
          </button>
          {phone && <a className="contact-secondary" href={`tel:${phone.replace(/[^0-9+]/g, '')}`} onClick={event => { event.stopPropagation(); trackCall() }}>
            <Icon name="phone" /> <span>Call<span className="contact-label-extra"> office</span></span>
          </a>}

        </div>
      </div>

      {/* --------------------------------
          APPOINTMENT MODAL
      --------------------------------- */}
      {showModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <dialog
              ref={dialogRef}
              aria-labelledby={titleId}
              onCancel={() => setShowModal(false)}
              onClick={(e) => {
                e.stopPropagation()
                const bounds = e.currentTarget.getBoundingClientRect()
                if (e.target === e.currentTarget &&
                    (e.clientX < bounds.left || e.clientX > bounds.right ||
                     e.clientY < bounds.top || e.clientY > bounds.bottom)) {
                  setShowModal(false)
                }
              }}
              className="request-dialog"
            >
              <button
                type="button"
                aria-label="Close appointment form"
                onClick={(e) => {
                  e.stopPropagation()
                  setShowModal(false)
                }}
                className="request-close"
              >
                <Icon name="close" />
              </button>

              <AppointmentForm
                titleId={titleId}
                clinicId={clinicId}
                clinicName={clinicName}
                city={city}
                onClose={() => setShowModal(false)}
              />
          </dialog>,
          document.body
        )}
    </>
  )
}
