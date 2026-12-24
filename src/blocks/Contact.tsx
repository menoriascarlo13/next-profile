import { storyblokEditable } from '@storyblok/react';
import Link from 'next/link';

import Image from '@/components/Image/Image';

const hasUrl = ({ url }: any) => Boolean(url?.cached_url);

const Contact = ({ blok }: any) => {
  const buttons = (blok.button ?? []).filter(hasUrl);
  const socials = (blok.socials ?? []).filter(hasUrl);

  return (
    <section {...storyblokEditable(blok)} className='px-5 lg:px-20'>
      <div
        className='max-w-[865px] w-full bg-[#121120] rounded-lg my-0 mx-auto p-9 grid lg:grid-cols-12 gap-[14px] lg:gap-[0]'
        style={{
          filter: 'drop-shadow(0px 0px 15px #702FD2)'
        }}
      >
        <div className='lg:col-span-7 gap-[14px] flex flex-col text-center lg:text-left'>
          {blok.title && <p className='font-semibold text-lg'>{blok.title}</p>}
          {blok.description && <p className='font-medium text-sm opacity-60 lg:max-w-[419px]'>{blok.description}</p>}
        </div>
        <div className='lg:col-span-5 gap-[32px] flex flex-col justify-center items-center lg:justify-start lg:items-start'>
          <div className='flex gap-[10px]'>
            {socials.map(({ _uid, icon, label, url }: any) => (
              <Link
                key={_uid}
                className='overflow-hidden w-[24px] h-[24px] block relative transition-opacity hover:opacity-50'
                href={url.cached_url}
                target='_blank'
              >
                <Image alt={label} height={24} sizes='24px' src={icon?.filename} width={24} />
              </Link>
            ))}
          </div>
          <div>
            {buttons.map(({ _uid, label, url }: any) => (
              <Link key={_uid} className='button tertiary' href={`mailto:${url.cached_url}`} target='_blank'>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
