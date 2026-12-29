import { supabase } from "@/lib/supabase"
import HomeClient from "./HomeClient"

export const metadata = {
  title:
    "TexasDentalHub – Find Top Dentists in Houston Metro & Across Texas",
  description:
    "Compare dentists in Houston and Texas cities for family, cosmetic, pediatric, and emergency dental care. Find clinics accepting new patients, weekend appointments, and major insurance plans.",
  alternates: {
    canonical: "https://texasdentalhub.com/",
  },
  openGraph: {
    title:
      "TexasDentalHub – Find Top Dentists in Houston Metro & Across Texas",
    description:
      "Compare dentists in Houston and Texas cities for family, cosmetic, pediatric, and emergency dental care. Find clinics accepting new patients, weekend appointments, and major insurance plans.",
    url: "https://texasdentalhub.com/",
    siteName: "TexasDentalHub",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "TexasDentalHub – Find Top Dentists in Houston Metro & Across Texas",
    description:
      "Compare dentists in Houston and Texas cities for family, cosmetic, pediatric, and emergency dental care. Find clinics accepting new patients, weekend appointments, and major insurance plans.",
  },
}

export const revalidate = 86400

export default async function Page() {

  const { data: cities, error: citiesError } = await supabase
    .from("city_seo_content")
    .select("city_name, city_slug, latitude, longitude")
    .order("city_name", { ascending: true })

  if (citiesError) throw new Error("Unable to load directory cities", { cause: citiesError })

  const { data: clinics, error: clinicsError } = await supabase
    .from("clinics")
    .select("id, name, address, city, phone, zip, services, insurances, featured, weekend_open, accepts_new_patients, emergency_available, google_rating, google_review_count, google_place_id, google_photo_reference, google_maps_url, google_formatted_address, website, hours")
    .ilike("city", "%houston%")

  if (clinicsError) throw new Error("Unable to load dental practices", { cause: clinicsError })

  return (
    <HomeClient
      cities={cities || []}
      initialClinics={clinics || []}
    />
  )
}
