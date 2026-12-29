import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { findRequestedClinic, isClinicId } from '@/lib/requestedClinic'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const { clinic_id, patient_name, email, phone, message, source_page } = await req.json() ?? {}

    if (!isClinicId(clinic_id)) {
      return NextResponse.json({ error: 'Invalid clinic ID' }, { status: 400 })
    }

    const clinic = await findRequestedClinic(supabase, clinic_id)
    if (!clinic) {
      return NextResponse.json({ error: 'Clinic not found' }, { status: 404 })
    }

    const { error } = await supabase.from('leads').insert({
      ...clinic,
      patient_name,
      email,
      phone,
      message,
      source_page: typeof source_page === 'string' && /^\/(?!\/)[^?#]*$/.test(source_page)
        ? source_page
        : null,
    })

    if (error) {
      console.error('Lead insert error:', error.code)
      return NextResponse.json({ error: 'Unable to save appointment request' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
