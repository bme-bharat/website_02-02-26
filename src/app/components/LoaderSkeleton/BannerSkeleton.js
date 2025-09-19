'use client';

import React from 'react';
import Skeleton from '@mui/material/Skeleton';

const BannerSkeleton = () => {
    return (
        <div className='w-full bg-bme_grey '>
            <div className='max-w-[1155px] mx-auto h-[649px] bg-bme_grey '>
                <Skeleton variant="rectangular" width={1155} height={649} />
            </div>
        </div>  
    );
};

export default BannerSkeleton;
