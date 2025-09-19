import LoginForm from './client_LoginFrom';

export const metadata = {
  title: 'BME Bharat | Login',
  openGraph: {
      title: 'BME Bharat | Login',
      url: `https://bmebharat.com/login/`,
  },
  twitter: {
      title: 'BME Bharat | Login',
      url: `https://bmebharat.com/login/`,
      card: 'summary_large_image',
  },
};


export default function Home() {
  return (
    <div>
      <LoginForm />
    </div>
  );
}
