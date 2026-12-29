import ContactForm from '../components/ContactForm'
import { inquiries } from '@/lib/inquiries'

const inquiry = inquiries['/claim-listing']
export const metadata = { title: inquiry.title + ' | TexasDentalHub', description: inquiry.description }

export default function Page() {
  return <ContactForm inquiry={inquiry} />
}
