'use client';

import apiClient from '@/app/utils/apiClient';
import React, { useState, useEffect } from 'react';
import { FaVolumeUp, FaVolumeMute } from 'react-icons/fa';

const AdvertisementsComp = ({ id, setUnMuteAd, unMuteAd }) => {
  const [files, setFiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true); // Start with muted videos

  useEffect(() => {
    setIsMuted(unMuteAd !== id);
  }, [unMuteAd, id]);

  const toggleMute = () => {
    if (isMuted) {
      setUnMuteAd(id);
    } else {
      setUnMuteAd(null);
    }
  };


  const fetchHomeBannerfiles = async () => {
    try {
      const response = await apiClient.post('/getBannerImages', {
        command: 'getBannerImages',
        banners_id: id,
      });

      const urlsObject = {};

      if (response.data.status === 'success') {
        const bannerHomeData = response.data.response;

        await Promise.all(
          bannerHomeData.map(async (banner) => {
            if (banner.files && banner.files?.length > 0) {
              await Promise.all(
                banner.files.map(async (fileKey) => {
                  try {
                    const res = await apiClient.post(
                      process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                      {
                        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                        bucket_name: 'bme-app-admin-data',
                        key: fileKey,
                      }
                    );
                    const img_url = res.data;
                    if (img_url) {
                      urlsObject[fileKey] = img_url;
                    }
                  } catch (error) {
                    console.error('Error fetching signed URL:', error);
                  }
                })
              );
            }
          })
        );
      }

      return Object.values(urlsObject);
    } catch (error) {
      console.error('Error fetching banner files:', error);
      return [];
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const bannerHomefile = await fetchHomeBannerfiles();
      setFiles(bannerHomefile || []);
    };
    fetchData();
  }, []);


  const currentFile = files[currentIndex] || '';
  const isVideo = currentFile.endsWith('.mp4');

  return (
    <div id="default-carousel" className="relative mt-2 p-0 md:mt-0">
      <div className="flex justify-center items-center">
        {currentFile && (
          <div className="relative w-full">
            {isVideo ? (
              <>
                <video
                  className="object-contain w-full"
                  autoPlay
                  loop
                  muted={isMuted}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <source src={currentFile} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                <button
                  onClick={toggleMute}
                  className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full"
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                >
                  {isMuted ? <FaVolumeMute className='fill-white' size={15} /> : <FaVolumeUp className='fill-white' size={15} />}
                </button>
              </>
            ) : (
              <img
                src={currentFile}
                className="object-contain w-full"
                alt={`Slide ${currentIndex + 1}`}
                onContextMenu={(e) => e.preventDefault()}
              />
            )}
          </div>
        )}
      </div>

      {/* Indicators */}
      {files?.length > 1 && (
        <div className="absolute z-30 flex -translate-x-1/2 bottom-5 left-1/2 space-x-3">
          {files.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full ${index === currentIndex ? 'bg-bme_white' : 'bg-gray-400'}`}
              aria-current={index === currentIndex}
              aria-label={`Slide ${index + 1}`}
              onClick={() => {
                setCurrentIndex(index);
                // Reset mute state when changing slides
                if (files[index].endsWith('.mp4')) {
                  setIsMuted(true);
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdvertisementsComp;