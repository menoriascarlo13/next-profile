import '@/styles/globals.css';

import type { AppProps } from 'next/app';

import { body, heading } from '@/services/fonts';

const App = ({ Component, pageProps }: AppProps) => {
  return (
    <div className={`${body.variable} ${heading.variable} font-body`}>
      <Component {...pageProps} />
    </div>
  );
};

export default App;
