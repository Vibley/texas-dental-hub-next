'use client'

import { useState } from 'react'
import Icon from './Icon'
import './practice-ui.css'

export default function PhoneNumber({ phone, clinicName }: { phone: string; clinicName: string }) {
  const [status, setStatus] = useState('')
  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(phone)
      setStatus('Copied')
    } catch { setStatus('Select the number to copy it.') }
  }
  return (
    <div className="practice-phone-contact">
      <a className="practice-phone-number" href={`tel:${phone.replace(/[^0-9+]/g, '')}`}>{phone}</a>
      <button type="button" onClick={copyPhone} aria-label={`Copy phone number for ${clinicName}`}><Icon name="copy" /></button>
      <span role="status">{status}</span>
    </div>
  )
}
