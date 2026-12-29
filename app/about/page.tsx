import Link from "next/link"
import Icon from "../components/Icon"
import "./about.css"

export const metadata = {
  title: "About TexasDentalHub",
  description:
    "Learn how TexasDentalHub helps Texans compare local dentists, contact practices and understand featured listings.",
}

export default function AboutPage() {
  return (
    <main className="about-hub">
      <header className="about-intro">
        <div>
          <h1>About TexasDental<span>Hub</span></h1>
          <p>
            We built TexasDentalHub to help Texans find a dentist close to home.
            Our directory brings the details that shape your choice together in
            one place, from weekend hours to insurance plans.
          </p>
        </div>
      </header>

      <div className="about-audiences">
        <section>
          <h2><Icon name="pin" /> For patients</h2>
          <p>
            Start with your city or ZIP code. Compare services, Google ratings
            and office hours, then call the practice or request an appointment.
            The office confirms your appointment and can check your coverage.
          </p>
          <Link data-find href="/">Find a dentist <Icon name="arrow" /></Link>
        </section>
        <section>
          <h2><Icon name="tooth" /> For dental practices</h2>
          <p>
            Help local patients decide whether your office fits their needs.
            Add your practice or claim an existing listing to share your
            services, contact details and availability.
          </p>
          <div>
            <Link href="/list-your-practice">List your practice <Icon name="arrow" /></Link>
            <Link href="/claim-listing">Claim a listing <Icon name="arrow" /></Link>
          </div>
        </section>
      </div>

      <section className="about-listings">
        <h2>How listings are ordered</h2>
        <p>
          Featured practices appear first by default. The Featured label
          describes placement, not a clinical rating. You can also sort by
          Google rating, review count or practice name.
        </p>
        <p>Spotted an outdated address or phone number? <Link href="/contact">Contact us</Link> with the practice name and city.</p>
      </section>
    </main>
  )
}
