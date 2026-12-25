import Head from 'next/head';
import Link from 'next/link';

import { BRAND_NAME } from '@/configs/const';
import type { TextsType } from '@/configs/texts';
import useTexts from '@/hooks/useTexts';

type ErrorMessagePropsType = {
  error: Exclude<keyof TextsType['errors'], 'back'>;
};

const ErrorMessage = ({ error }: ErrorMessagePropsType) => {
  const { errors } = useTexts();
  const title = errors[error];

  return (
    <main className='min-h-screen flex flex-col items-center justify-center text-center p-10'>
      <Head>
        <title>{`${title} | ${BRAND_NAME}`}</title>
      </Head>
      <h1>{title}</h1>
      <Link className='button primary' href='/'>
        {errors.back}
      </Link>
    </main>
  );
};

export default ErrorMessage;
