import { Suspense } from 'react';
import apiClient from '../../utils/apiClient';
import Loader from '../Loader';
import ClientBannerDummy from './ClientBannerDummy';
const fetchHomeBannerImages = async () => {
  try {
    const response = await apiClient.post('/getBannerImages', {
      command: 'getBannerImages',
      banners_id: '12345'
    });

    if (response.data.status !== 'success') {
      return { bannerData: [], bannerHomeImages: [] };
    }

    const bannerHomeData = response.data.response;
    const banner = bannerHomeData[0]; // using first banner for now

    if (!banner || !banner.files?.length) {
      return { bannerData: banner, bannerHomeImages: [] };
    }

    // preserve file order
    const signedUrls = await Promise.all(
      banner.files.map(async (file) => {
        try {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
            {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              bucket_name: "bme-app-admin-data",
              key: file.fileKey,
            }
          );
          
          return res.data || null;
         
        } catch (err) {
          console.error("Error fetching signed URL for", file.fileKey, err);
          return null;
        }
      })
    );

    return {
      bannerData: banner,
      bannerHomeImages: signedUrls.filter(Boolean), // same index order
    };
  } catch (error) {
    console.error(error);
    return { bannerData: [], bannerHomeImages: [] };
  }
};


const BannerDummy02 = async () => {
  const { bannerHomeImages, bannerData } = await fetchHomeBannerImages();
  return (
    <Suspense fallback={<div ><Loader /></div>}>
      <ClientBannerDummy images={bannerHomeImages} bannerData={bannerData} />
    </Suspense>
  );
};

export default BannerDummy02;
