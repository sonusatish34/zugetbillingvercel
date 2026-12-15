'use client';
import React from 'react';
import Image from 'next/image';

interface StoreDisplayImagesModalProps {
  onClose: () => void;
}

export const StoreDisplayImagesModal: React.FC<StoreDisplayImagesModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-slate-950/90 z-[10000] flex items-center justify-center p-4 cursor-zoom-out" onClick={onClose}>
      <div className='bg-white p-10 rounded-lg flex justify-center gap-x-3' onClick={e => e.stopPropagation()}>
        <div>
          <Image src='/logo.webp' height={500} width={500} alt='Store Logo Main' className='w-[400px] rounded-md' />
        </div>
        <div className='flex flex-col gap-y-2'>
          {[1, 2, 3, 4].map((i) => (
            <Image key={i} src='/logo.webp' height={500} width={500} alt='Gallery Thumbnail' className='w-24 rounded-md' />
          ))}
        </div>
      </div>
    </div>
  );
};