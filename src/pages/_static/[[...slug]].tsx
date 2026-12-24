/* eslint-disable no-unreachable */
/* eslint-disable no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-console */
import '@/services/storyblok';

import Pages from '@/page/Pages';
import pageSettings from '@/page/pageSettings';

export const getStaticPaths = async () => ({
  fallback: 'blocking',
  paths: []
});

export const getStaticProps = async ({ params }: any) => {
  const res = await fetch('https://api.github.com/repos/vercel/next.js');
  const repo = await res.json();

  const { header, key, story } = await pageSettings({
    query: params
  });

  console.log('static request');

  try {
    return {
      props: { header, key, repo, story, year: new Date().getFullYear() }
    };
  } catch (error) {
    console.log('Error at getStatic slug: ', error);

    return {
      notFound: true
    };
  }
};

export default Pages;
