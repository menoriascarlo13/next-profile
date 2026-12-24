import Head from 'next/head';
import Link from 'next/link';

import { BRAND_NAME } from '@/configs/const';

const ErrorMessage = ({ title }: { title: string }) => (
  <main className='min-h-screen flex flex-col items-center justify-center text-center p-10'>
    <Head>
      <title>{`${title} | ${BRAND_NAME}`}</title>
    </Head>
    <h1>{title}</h1>
    <Link className='button tertiary' href='/'>
      Back to homepage
    </Link>
  </main>
);

export default ErrorMessage;
