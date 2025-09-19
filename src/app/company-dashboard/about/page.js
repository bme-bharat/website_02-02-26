import About from "@/app/about/About"

export const metadata = {
  title: 'BME Bharat | About',
  openGraph: {
    title: 'BME Bharat | About',
    url: `https://bmebharat.com/about/`,
  },
  twitter: {
    title: 'BME Bharat | About',
    url: `https://bmebharat.com/about/`,
    card: 'summary_large_image',
  },
};


const AboutUser = () => {
  return <><About /> </>
}
export default AboutUser