import DownloadModal from "./components/Modals/DownloadModal";
import UserHomeLoginPage from "./components/UserHomeLoginPage/page";

export const metadata = {
  title: "BME Bharat | Biomedical Engineering App in India  ",
  description: "An innovative platform fostering knowledge sharing and collaboration in biomedical engineering. Empowering the next generation of engineers to drive advancements in healthcare technology.",
  keywords: [
    "BME Bharat",
    "biomedical engineering India",
    "biomedical engineering in india",
    "biomedical app India",
    "medical technology platform",
    "biomedical professionals",
    "healthcare innovation",
    "biomedical job portal",
    "biomedical research India",
    "buy medical devices online India",
    "biomedical equipment vendors",
    "biomedical community app",
    "biomedical students India",
    "best biomedical engineering app"
  ],
  metadataBase: new URL("https://bmebharat.com"),
  alternates: {
    canonical: "https://bmebharat.com/",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
  },
  openGraph: {
    type: 'website',
    title: 'BME Bharat | Home',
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
  other: {
    "publisher": "BME Bharat",
    "theme-color": "#ffffff",
    "language": "en",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};


export default function Home() {
  return (
    <>
          <h1 className="sr-only">BME Bharat</h1>
      <UserHomeLoginPage />
      <DownloadModal />
    </>
  );
}

export const dynamic = "force-dynamic";