import { storyblokEditable } from '@storyblok/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import Button from '@/components/Button/Button';
import Card from '@/components/Card/Card';
import useDesktop from '@/hooks/useDesktop';

const Certificates = ({ blok }: any) => {
  const isDesktop = useDesktop();
  const certificates = blok.certificate ?? [];
  const increment = isDesktop ? 4 : 2;
  const [limit, setLimit] = useState<number>(0);

  useEffect(() => {
    setLimit(isDesktop ? 4 : 2);
  }, [isDesktop]);

  const loadMoreHandler = () => {
    setLimit((prev) => prev + increment);
  };

  return (
    <section {...storyblokEditable(blok)} className='px-5 lg:px-20 mt-10'>
      <div className='grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-[16px]'>
        {certificates.slice(0, limit).map(({ _uid, description, image, logo, title, url }: any) =>
          url?.cached_url ? (
            <Link key={_uid} className='h-full' href={url.cached_url} target='_blank'>
              <Card className='h-full' description={description} image={image} logo={logo} title={title} />
            </Link>
          ) : (
            <Card key={_uid} className='h-full' description={description} image={image} logo={logo} title={title} />
          )
        )}
      </div>
      {limit < certificates.length && (
        <Button
          className='button tertiary my-0 mx-auto mt-10'
          label={`${limit}/${certificates.length} Certificates`}
          onClick={loadMoreHandler}
        />
      )}
    </section>
  );
};

export default Certificates;
