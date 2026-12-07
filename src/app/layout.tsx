import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { APP_URL } from '@/lib/app-url'

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
const CRISP_ID = process.env.CRISP_WEBSITE_ID
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'InvoProof — Invoice-Verified Social Proof for Professionals',
    template: '%s | InvoProof',
  },
  description:
    'Send professional invoices, collect payment-verified client reviews, and auto-build your public portfolio. Free forever for up to 3 projects.',
  keywords: [
    'invoicing tool',
    'freelancer portfolio',
    'invoice-verified reviews',
    'social proof',
    'client reviews',
    'case studies',
    'independent professionals',
    'verified testimonials',
    'invoice software',
    'freelance invoicing',
  ],
  authors: [{ name: 'InvoProof', url: APP_URL }],
  creator: 'InvoProof',
  publisher: 'InvoProof',
  category: 'business',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: APP_URL,
    siteName: 'InvoProof',
    title: 'InvoProof — Invoice-Verified Social Proof for Professionals',
    description:
      'Send professional invoices, collect payment-verified client reviews, and auto-build your public portfolio.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'InvoProof — Invoice-Verified Social Proof for Professionals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@invoproof',
    creator: '@invoproof',
    title: 'InvoProof — Invoice-Verified Social Proof for Professionals',
    description:
      'Send professional invoices, collect payment-verified client reviews, and auto-build your public portfolio.',
    images: ['/opengraph-image'],
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'InvoProof',
  url: APP_URL,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  description:
    'Send professional invoices, collect payment-verified client reviews, and auto-build your public portfolio.',
  offers: [
    { '@type': 'Offer', price: '0', priceCurrency: 'USD', name: 'Free Plan' },
    { '@type': 'Offer', price: '9', priceCurrency: 'USD', priceSpecification: { '@type': 'UnitPriceSpecification', price: '9', priceCurrency: 'USD', unitText: 'MONTH' }, name: 'Pro Monthly' },
    { '@type': 'Offer', price: '49', priceCurrency: 'USD', name: 'Pro Lifetime' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="theme-color" content="#0F6E56" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        {GA_ID && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${GA_ID}', {
                    page_path: window.location.pathname,
                  });
                `,
              }}
            />
          </>
        )}
        {CRISP_ID && (
          <Script id="crisp-chat" strategy="afterInteractive">
            {`
              window.$crisp=[];
              window.CRISP_WEBSITE_ID="${CRISP_ID}";
              (function(){
                var d=document;
                var s=d.createElement("script");
                s.src="https://client.crisp.chat/l.js";
                s.async=1;
                d.getElementsByTagName("head")[0].appendChild(s);
              })();
            `}
          </Script>
        )}
        {GOOGLE_ADS_ID && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
            />
            <Script
              id="google-ads"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${GOOGLE_ADS_ID}');
                `,
              }}
            />
          </>
        )}
      </body>
    </html>
  );
}
