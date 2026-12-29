import { getNearbyCities } from "@/lib/nearbyCities"
export const revalidate = 86400

import { supabase } from "@/lib/supabase"
import { requireCity } from "@/lib/city"
import CityClient from "./CityClient"

/* -------------------------------- */
/* Generate Static Routes */
/* -------------------------------- */

export async function generateStaticParams() {
  const { data, error } = await supabase
    .from("city_seo_content")
    .select("city_slug")

  if (error) throw new Error("Unable to load directory cities", { cause: error })

  return (
    data?.map((row) => ({
      city: row.city_slug,
    })) || []
  )
}

/* -------------------------------- */
/* Dynamic Metadata */
/* -------------------------------- */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>
}) {
  const { city } = await params

  const citySeo = await requireCity(city)
  const citySlug = citySeo.city_slug
  const formattedCity = citySeo.city_name

  const canonicalUrl =
    `https://texasdentalhub.com/dentists/${citySlug}`

  return {
    title:
      citySeo?.meta_title ||
      `Dentists in ${formattedCity}, TX – Compare Local Dental Practices | TexasDentalHub`,

    description:
      citySeo?.meta_description ||
      `Find dentists in ${formattedCity}, TX. Compare dental practices, services, Google ratings, new-patient availability, emergency care, weekend availability, and insurance information.`,

    alternates: {
      canonical: canonicalUrl,
    },
  }
}

/* -------------------------------- */
/* City Page */
/* -------------------------------- */

export default async function CityPage({
  params,
}: {
  params: Promise<{ city: string }>
}) {
  const { city } = await params

  const citySeo = await requireCity(city)
  const citySlug = citySeo.city_slug
  const formattedCity = citySeo.city_name

  /* -------------------------------- */
  /* Clinics */
  /* -------------------------------- */

  const { data: clinics, error: clinicsError } = await supabase
    .from("clinics")
    .select(
      `
        id,
        name,
        address,
        phone,
        city,
        services,
        insurances,
        weekend_open,
        zip,
        featured,
        google_rating,
        google_review_count,
        google_photo_reference,
        google_maps_url,
        google_formatted_address,
        accepts_new_patients,
        emergency_available
      `
    )
    .eq("city", formattedCity)
    .order("featured", { ascending: false })
    .order("name", { ascending: true })

  if (clinicsError) throw new Error("Unable to load dental practices", { cause: clinicsError })

  const clinicList = clinics || []

  /* -------------------------------- */
  /* Nearby Cities */
  /* -------------------------------- */


  const { data: cities, error: citiesError } = await supabase
    .from("city_seo_content")
    .select("city_name, city_slug, latitude, longitude")
    .order("city_name", { ascending: true })

  if (citiesError) throw new Error("Unable to load directory cities", { cause: citiesError })
  const nearbyCities = getNearbyCities(cities || [], citySlug)

  /* -------------------------------- */
  /* Structured Data */
  /* -------------------------------- */

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",

    name: `Dentists in ${formattedCity}, TX`,

    itemListElement: clinicList.map(
      (clinic, index: number) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Dentist",

          name: clinic.name,

          telephone: clinic.phone || undefined,

          address: {
            "@type": "PostalAddress",

            streetAddress:
              clinic.address?.split(",")[0] || undefined,

            addressLocality: formattedCity,

            addressRegion: "TX",

            postalCode:
              clinic.zip || undefined,

            addressCountry: "US",
          },
        },
      })
    ),
  }

  /* -------------------------------- */
  /* Render */
  /* -------------------------------- */

  return (
    <>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <CityClient
        key={citySlug}
        cities={cities || []}
        city={citySlug}
        cityName={formattedCity}
        clinics={clinicList}
        citySeo={citySeo}
        nearbyCities={nearbyCities || []}
      />
    </>
  )
}
