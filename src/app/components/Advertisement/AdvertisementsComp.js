'use client';

import apiClient from '@/app/utils/apiClient';
import React, { useState, useEffect } from 'react';
import { FaVolumeUp, FaVolumeMute } from 'react-icons/fa';

const AdvertisementsComp = ({ id, setUnMuteAd, unMuteAd }) => {
  const [files, setFiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  // Sync mute status with global context
  useEffect(() => {
    setIsMuted(unMuteAd !== id);
  }, [unMuteAd, id]);

  const toggleMute = () => {
    if (isMuted) setUnMuteAd(id);
    else setUnMuteAd(null);
  };

  // NORMALIZE FILE KEYS
  const extractFileKey = (fileObj) => {
    if (!fileObj) return null;

    if (typeof fileObj === "string") return fileObj;
    if (fileObj.fileKey) return fileObj.fileKey;
    if (fileObj.key) return fileObj.key;
    if (fileObj.file_key) return fileObj.file_key;

    return null;
  };

  // Fetch banner images + Signed URL
  const fetchHomeBannerFiles = async () => {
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
            const normalizedKeys = (banner.files || [])
              .map(extractFileKey)
              .filter(Boolean);

            await Promise.all(
              normalizedKeys.map(async (fileKey) => {
                try {
                  const res = await apiClient.post(
                    process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                    {
                      command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                      bucket_name: 'bme-app-admin-data',
                      key: fileKey,
                    }
                  );

                  // SAFELY EXTRACT SIGNED URL
                  let img_url = null;
                  const d = res.data;

                  if (typeof d === "string") img_url = d;
                  else if (d?.url) img_url = d.url;
                  else if (d?.signedUrl) img_url = d.signedUrl;
                  else if (d?.presignedUrl) img_url = d.presignedUrl;
                  else if (d?.data?.url) img_url = d.data.url;

                  if (img_url) urlsObject[fileKey] = img_url;
                } catch (error) {
                  console.error("Signed URL error:", error);
                }
              })
            );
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
      const bannerFiles = await fetchHomeBannerFiles();
      setFiles(bannerFiles || []);
    };
    fetchData();
  }, []);

  const currentFile = files[currentIndex] || "";
  const isVideo = currentFile?.includes('.mp4');

  return (
    <div className="relative mt-2 p-0 md:mt-0">

      <div className="flex justify-center items-center">
        {currentFile && (
          <div className="relative w-full">

            {isVideo ? (
              <>
                <video
                  className="object-contain w-full h-[150px]"
                  autoPlay
                  loop
                  muted={isMuted}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <source src={currentFile} type="video/mp4" />
                </video>

                {/* Mute Button */}
                <button
                  onClick={toggleMute}
                  className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full "
                >
                  {isMuted ? (
                    <FaVolumeMute size={15} />
                  ) : (
                    <FaVolumeUp size={15} />
                  )}
                </button>
              </>
            ) : (
              <img
                src={currentFile}
                className="object-cover w-full h-[150px]"
                alt="Slide"
                onContextMenu={(e) => e.preventDefault()}
              />
            )}

          </div>
        )}
      </div>

      {/* Slide Indicators */}
      {files.length > 1 && (
        <div className="absolute z-30 flex -translate-x-1/2 bottom-5 left-1/2 space-x-3">
          {files.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full ${index === currentIndex
                ? 'bg-bme_white'
                : 'bg-gray-400'
                }`}
              onClick={() => {
                setCurrentIndex(index);
                if (files[index].includes('.mp4')) setIsMuted(true);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdvertisementsComp;
