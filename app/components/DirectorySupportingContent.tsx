import Link from 'next/link'
import Icon from './Icon'
import './directory-support.css'

type NearbyCity = { city_name: string; city_slug: string; distance: number }

export default function DirectorySupportingContent({ cityName, nearbyCities }: { cityName: string; nearbyCities: NearbyCity[] }) {
  const questions = [
    { question: `Which dentists in ${cityName} accept new patients?`, answer: 'Select “Accepting New Patients” under Availability to find practices listed as welcoming new patients. Contact the office to confirm availability.' },
    { question: `How do I find emergency dental appointments in ${cityName}?`, answer: 'Select “Emergency Appointments” under Availability. Call the practice to confirm it can see you and provide the care you need; a listing does not guarantee a same-day appointment.' },
    { question: `Which dentists in ${cityName} offer weekend hours?`, answer: 'Select “Open Weekends” under Availability, then check the practice’s listed hours. Confirm the schedule with the office before visiting.' },
    { question: 'How can I check whether a practice takes my insurance?', answer: 'Choose your insurer in the Insurance filter. Confirm your specific plan, network, and benefits with the practice or insurer before treatment.' },
    { question: `Can I search for a specific dental service in ${cityName}?`, answer: 'Choose a treatment in the Service filter to find practices that list it. Contact the office to confirm it provides the treatment you need.' },
    { question: 'Does an appointment request confirm my booking?', answer: 'No. “Request appointment” sends a request to the practice. Your appointment is confirmed only after the dental office contacts you and agrees on a date and time.' },
  ]
  const nearby = [...nearbyCities].filter(city => Number.isFinite(city.distance) && city.distance >= 0)
    .sort((a, b) => a.distance - b.distance).slice(0, 6)

  return (
    <div className={`section directory-support ${nearby.length ? '' : 'directory-support-faq-only'}`}>
      <section className="directory-faq" aria-label={`Frequently asked questions about dentists in ${cityName}`}>
        <h2>Dentist FAQs in {cityName}</h2>
        <div className="directory-faq-list">
          {questions.map(item => <details key={item.question}>
            <summary>{item.question}<span className="directory-faq-toggle" aria-hidden="true">+</span></summary>
            <p>{item.answer}</p>
          </details>)}
        </div>
      </section>
      {nearby.length > 0 && <section className="directory-nearby" aria-label={`Dentists near ${cityName}`}>
        <h2>Dentists near {cityName}</h2>
        <p className="directory-distance-note">Approximate distances between city centers, measured in a straight line. Driving distances vary.</p>
        <ul>{nearby.map(city => {
          const miles = city.distance / 1.609344
          const rounded = Math.round(miles)
          const distance = miles < 1 ? 'Less than 1 mile' : `About ${rounded} ${rounded === 1 ? 'mile' : 'miles'}`
          return <li key={city.city_slug}><Link href={`/dentists/${city.city_slug}`}>
            <span><strong>Dentists in {city.city_name}</strong><small>{distance}</small></span><Icon name="arrow" />
          </Link></li>
        })}</ul>
      </section>}
    </div>
  )
}
