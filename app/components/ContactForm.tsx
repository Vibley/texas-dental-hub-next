'use client'

import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import type { inquiries } from '@/lib/inquiries'
import Icon from './Icon'
import './inquiry.css'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

type Inquiry = (typeof inquiries)[keyof typeof inquiries]

export default function ContactForm({ inquiry }: { inquiry: Inquiry }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const sending = status === 'sending'

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key) ?? '').trim()
    setStatus('sending')
    try {
      const { error } = await supabase.from('contact_messages').insert([{
        full_name: field('name'),
        email: field('email'),
        phone: field('phone') || null,
        message: field('message'),
        user_type: field('user_type'),
        inquiry_type: inquiry.type,
      }])
      setStatus(error ? 'failed' : 'sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <main className="inquiry">
      <header>
        <Icon name={inquiry.icon} />
        <div>
          <h1>{inquiry.title}</h1>
          <p>{inquiry.description}</p>
        </div>
      </header>
      {status === 'sent' ? (
        <section role="status">
          <h2><Icon name="check" /> Message received</h2>
          <p>Thank you. The TexasDentalHub team will follow up by email.</p>
          <button type="button" onClick={() => setStatus('idle')}>Send another message</button>
        </section>
      ) : (
        <form onSubmit={handleSubmit} aria-busy={sending}>
          <label>
            I am a
            <select name="user_type" required defaultValue={inquiry.type === 'General Inquiry' ? '' : 'clinic'}>
              <option value="">Select a role</option>
              <option value="patient">Patient</option>
              <option value="clinic">Dental clinic</option>
            </select>
          </label>
          <label>
            <span><Icon name="person" /> Full name</span>
            <input name="name" autoComplete="name" placeholder="First and last name" required pattern=".*\S.*" />
          </label>
          <label>
            <span><Icon name="mail" /> Email address</span>
            <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          </label>
          <label>
            <span><Icon name="phone" /> Phone (optional)</span>
            <input name="phone" type="tel" autoComplete="tel" placeholder="(713) 555-0123"
              pattern="(?:[^0-9]*[0-9]){7,15}[^0-9]*" title="Enter a phone number with 7 to 15 digits." />
          </label>
          <label className="inquiry-wide">
            Message
            <textarea name="message" rows={4} placeholder={inquiry.placeholder} required
              onChange={e => e.target.setCustomValidity(e.target.value.trim() ? '' : 'Please enter a message.')} />
          </label>
          {status === 'failed' && <div className="inquiry-wide" role="alert">Your message could not be sent. Please try again.</div>}
          <button className="inquiry-wide" type="submit" disabled={sending}>
            {sending ? 'Sending...' : inquiry.button} <Icon name="arrow" />
          </button>
        </form>
      )}
    </main>
  )
}
