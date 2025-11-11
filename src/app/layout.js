import "./globals.css";
import { TrialProvider } from "./context/TrialContext";
import { AuthProvider } from "./context/AuthContext";
import RootHelper from "./RootHelper";
import { RouteHistoryProvider } from "./context/RouteHistoryContext";
import { FetchMoreProvider } from "./context/FetchMoreContext";
import { DarkModeProvider } from "./context/DarkModeContext";
import NetworkStatusProvider from "./context/NetworkStatusProvider";
import NetworkStatusBanner from "./components/Modals/NetworkStatusBanner";
import Script from "next/script";

export const metadata = {
  title: "BME Bharat",
  description: "An innovative platform fostering knowledge sharing and collaboration in biomedical engineering. Empowering the next generation of engineers to drive advancements in healthcare technology.",
  openGraph: {
    type: 'website',
    title: 'BME Bharat',
    description: 'An innovative platform fostering knowledge sharing and collaboration in biomedical engineering.',
    images: [
      {
        url: 'https://bmebharat.com/logo_og(1200_630).png',
        width: 1200,
        height: 630,
      },
      {
        url: 'https://bmebharat.com/logo_og(600_315).png',
        width: 600,
        height: 315,
      },
      {
        url: 'https://bmebharat.com/logo_og(300_157).png',
        width: 300,
        height: 157,
      },
    ],
    url: 'https://bmebharat.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BME Bharat',
    description: 'An innovative platform fostering knowledge sharing and collaboration in biomedical engineering.',
    images: [
      {
        url: 'https://bmebharat.com/logo_og(1200_630).png',
        width: 1200,
        height: 630,
      },
      {
        url: 'https://bmebharat.com/logo_og(600_315).png',
        width: 600,
        height: 315,
      },
      {
        url: 'https://bmebharat.com/logo_og(300_157).png',
        width: 300,
        height: 157,
      },
    ],
  },
  links: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { href: 'https://fonts.googleapis.com/css2?family=Mulish:ital,wght@0,200..1000;1,200..1000&display=swap', rel: 'stylesheet' },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Google Ads Script */}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8759356093673281"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      </head>
      <AuthProvider>
        <RouteHistoryProvider>
          <TrialProvider>
            <DarkModeProvider>
              <FetchMoreProvider>
                <body className="bg-bme_grey">
                  <RootHelper />
                  <NetworkStatusBanner />
                  {children}
                </body>
              </FetchMoreProvider>
            </DarkModeProvider>
          </TrialProvider>
        </RouteHistoryProvider>
      </AuthProvider>
    </html>
  );
}