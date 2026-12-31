'use client'

import { usePathname } from 'next/navigation'
import { inquiries } from '@/lib/inquiries'
import Link from 'next/link'
import Icon from './Icon'
import './site-footer.css'

const listingUrl = '/list-your-practice'
const cities = ['Houston', 'Dallas', 'Austin', 'San Antonio', 'Fort Worth', 'El Paso', 'Arlington', 'Corpus Christi']

export default function SiteFooter() {
  const pathname = usePathname()
  const hideInvite = Object.hasOwn(inquiries, pathname)
  const isClinic = /^\/dentists\/[^/]+\/[^/]+\/?$/.test(pathname)
  const searchPath = pathname.match(/^\/dentists\/[^/]+/)?.[0] ?? '/'
  return (
    <footer className="hub-footer">
      {isClinic ? (
        <section className="clinic-invite" aria-labelledby="invite-title">
          <h2 id="invite-title">For dental professionals</h2>
          <div>
            <Link href="/claim-listing">Claim this listing <Icon name="arrow" /></Link>
            <Link href={listingUrl}>Add a practice <Icon name="arrow" /></Link>
          </div>
        </section>
      ) : !hideInvite && (
        <section className="hub-invite" aria-labelledby="invite-title">
          <div className="hub-invite-inner">
            <div>
              <h2 id="invite-title">Grow your dental practice in Texas</h2>
              <p>Connect with local patients searching for dental care in your community.</p>
            </div>
            <Link href={listingUrl}>List your practice <Icon name="arrow" /></Link>
          </div>
        </section>
      )}
      <div className="hub-footer-content">
        <nav className="hub-footer-cities" aria-labelledby="footer-cities-title">
          <h2 id="footer-cities-title">Popular Cities</h2>
          <ul>
            {cities.map(city => (
              <li key={city}><Link href={`/dentists/${city.toLowerCase().replaceAll(' ', '-')}`}>{city}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-explore-title">
          <h2 id="footer-explore-title">Explore</h2>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link data-find href={searchPath}>Find a dentist</Link></li>
            <li><Link href="/contact">Contact us</Link></li>
            <li><Link href="/about">About us</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-dentists-title">
          <h2 id="footer-dentists-title">For Dentists</h2>
          <ul>
            <li><Link href={listingUrl}>List your practice</Link></li>
            <li><Link href="/claim-listing">Claim your listing</Link></li>
            <li><Link href="/advertising">Advertising</Link></li>
          </ul>
        </nav>
      </div>
      <div className="hub-footer-bottom">
        <p>© {new Date().getFullYear()} TexasDentalHub. All rights reserved.</p>
        <nav aria-label="Legal">
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-of-service">Terms of Service</Link>
          <Link href="/disclaimer">Disclaimer</Link>
        </nav>
        <a className="hub-top" href="#top" aria-label="Back to top" title="Back to top">
          <Icon name="arrow" />
        </a>
      </div>
    </footer>
  )
}
