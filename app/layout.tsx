export const dynamic = "force-dynamic"
import Script from "next/script";
import "@fontsource-variable/inter";
import "./globals.css";
import Header from "./components/Header";
import SiteFooter from "./components/SiteFooter";
import PageViewTracker from "./components/PageViewTracker";
import { supabaseAdmin } from "@/lib/supabase/admin";
import ScrollToTop from "./components/ScrollToTop"

export const metadata = {
 metadataBase: new URL('https://texasdentalhub.com'),
  title: "TexasDentalHub",
  description: "Find verified dentists across Texas",
  icons: {
    icon: [
      { url: '/favicon-96.png?v=2', sizes: '96x96', type: 'image/png' },
      { url: '/icon.svg?v=2', sizes: 'any', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-icon.png?v=2', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon.ico?v=2',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {


  
const { data } = await supabaseAdmin
  .from("city_seo_content")
  .select("city_name, city_slug, latitude, longitude")
  .order("city_name");

const cities = data ?? [];




  return (
    <html lang="en">
      {/* Google Analytics */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-T4C8X1JRLZ"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', 'G-T4C8X1JRLZ');
        `}
      </Script>

      <body>

        <PageViewTracker />
  <ScrollToTop />

        <Header cities={cities} />

        <div className="container site-content">{children}</div>

<SiteFooter />
      </body>
    </html>
  );
}
