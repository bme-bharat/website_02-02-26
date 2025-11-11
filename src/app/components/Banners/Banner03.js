

import { Suspense } from 'react';
import apiClient from '../../utils/apiClient';
import Loader from '../Loader';
import ClientBanner01 from './ClientBanner01';

const fetchHomeBannerImages = async () => {
  try {
    const response = await apiClient.post('/getBannerImages', {
      command: 'getBannerImages',
      banners_id: '12345'
    });
    const urlsObject = {};
    let bannerHomeData = []
    if (response.data.status === 'success') {
      bannerHomeData = response.data.response;
      await Promise.all(
        bannerHomeData.map(async (banner) => {
          
          if (banner.files && banner.files?.length > 0) {
            const files = banner?.files;

            await Promise.all(
              files.map(async (file) => {
                const fileKey = file?.fileKey
                try {
                  const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                    bucket_name: "bme-app-admin-data",
                    key: fileKey,
                  });
                  const img_url = await res.data;
                  if (img_url) {
                    urlsObject[fileKey] = img_url;
                  }
                } catch (error) {

                }
              })
            );
          }
        })
      );

    }
    return {
      bannerData: bannerHomeData[0],
      bannerHomeImages: Object.values(urlsObject)
    }
  } catch (error) {
    console.error(error)
    return {
      bannerData: [],
      bannerHomeImages: {}
    }
  }
};

const Banner03 = async () => {
  const { bannerHomeImages, bannerData } = await fetchHomeBannerImages();
  return (
    <Suspense fallback={<div><Loader /></div>}>
      <ClientBanner01 images={bannerHomeImages} bannerData={bannerData} />
    </Suspense>
  );
};

export default Banner03;
