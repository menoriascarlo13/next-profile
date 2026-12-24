import '@/styles/globals.css';

import type { AppProps } from 'next/app';

import { anicons, body, heading } from '@/services/fonts';

const App = ({ Component, pageProps }: AppProps) => {
  return (
    <div className={`${anicons.variable} ${body.variable} ${heading.variable} font-body`}>
      {/* <div className='font-anicons icon'>A</div> */}
      <Component {...pageProps} />
    </div>
  );
};

export default App;
