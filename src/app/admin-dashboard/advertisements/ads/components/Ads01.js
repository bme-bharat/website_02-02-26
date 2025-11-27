'use client';

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import LoaderButton from '@/app/components/LoaderButton';
import apiClient from '@/app/utils/apiClient';
import React, { useState, useEffect, useContext } from 'react';
import { RiDeleteBin5Line } from "react-icons/ri";
import { toast } from 'react-toastify';
import { AuthContext } from '@/app/context/AuthContext';
import { FaPencilAlt } from 'react-icons/fa';
import compressImage from '@/app/components/ImageCompressor';
import axios from 'axios';
import { useRouter } from 'next/navigation';

const Ads01 = () => {
  // Use object for mapping fileKey -> signedUrl
  const [bannerImages, setBannerImages] = useState({});
  console.log('bannerImages', bannerImages);

  const [loadingbtn, setLoadingbtn] = useState(false);
  const [error, setError] = useState(null);
  const [imageUri, setImageUri] = useState(null);

  const [fetchAgain, setFetchAgain] = useState(false);
  const { user } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);

  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Fetch banners and convert files -> signed URLs
  const fetchBannerImages = async () => {
    setLoading(true);
    try {
      const response = await apiClient.post('getBannerImages', {
        command: 'getBannerImages',
        banners_id: '00001'
      });

      if (response.data.status === 'success') {
        const bannerData = response.data.response || [];
        const urlsObject = {};

        // banner.files might be an array of strings OR array of objects ({fileKey, ...})
        await Promise.all(
          bannerData.map(async (banner) => {
            const rawFiles = banner.files || [];

            // Normalize fileKeys to string array
            const fileKeys = (rawFiles || []).map((f) => {
              if (!f) return null;
              // if already a string, return it
              if (typeof f === 'string') return f;
              // if object, try to get common field names
              if (typeof f === 'object') {
                return f.fileKey || f.key || f.file_key || null;
              }
              return null;
            }).filter(Boolean);

            // debug
            console.log('fixed fileKeys for banner:', fileKeys);

            await Promise.all(
              fileKeys.map(async (fileKey) => {
                try {
                  const res = await apiClient.post(
                    process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                    {
                      command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                      bucket_name: 'bme-app-admin-data',
                      key: fileKey
                    }
                  );

                  // debug raw response
                  console.log('signed url raw response for', fileKey, res);

                  // Normalize possible response shapes to extract a string URL:
                  // - res.data (string)
                  // - res.data.url
                  // - res.data.signedUrl / res.data.presignedUrl
                  // - res.data.data.url
                  let img_url = null;
                  if (!res) {
                    img_url = null;
                  } else if (typeof res === 'string') {
                    img_url = res;
                  } else if (typeof res.data === 'string') {
                    img_url = res.data;
                  } else if (res.data && typeof res.data.url === 'string') {
                    img_url = res.data.url;
                  } else if (res.data && typeof res.data.signedUrl === 'string') {
                    img_url = res.data.signedUrl;
                  } else if (res.data && typeof res.data.presignedUrl === 'string') {
                    img_url = res.data.presignedUrl;
                  } else if (res.data && res.data.data && typeof res.data.data.url === 'string') {
                    img_url = res.data.data.url;
                  } else if (res.url && typeof res.url === 'string') {
                    // some responses might return top-level url
                    img_url = res.url;
                  } else {
                    console.warn('Unable to extract URL from signed-url response for key:', fileKey, res);
                    img_url = null;
                  }

                  if (img_url) {
                    urlsObject[fileKey] = img_url;
                  }
                } catch (error) {
                  console.error('Error getting signed URL for banner:', fileKey, error);
                }
              })
            );
          })
        );

        setBannerImages(urlsObject);
        console.log('bannerImages set =>', urlsObject);
      } else {
        console.error('API Error:', response.data.status_message);
        toast.error('Error fetching Advertisement: ' + (response.data.status_message || 'Unknown'));
      }
    } catch (error) {
      console.error('fetchBannerImages error:', error);
      toast.error('Error fetching Advertisement.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // fetch on mount and when fetchAgain toggles
    fetchBannerImages();
    // no need to setFetchAgain(false) — we toggle later
    // setFetchAgain(false);
  }, [fetchAgain]);

  // Delete file from S3 (actual object delete)
  const deleteFileFromS3 = async (key) => {
    setLoading(true);
    try {
      const response = await apiClient.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: key,
        bucket_name: 'bme-app-admin-data',
      });
      // If backend returns status etc, you can check here
      console.log('deleteFileFromS3 response', response?.data);
      return response?.data;
    } catch (error) {
      console.error('Error deleting file from S3:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete banner entry (DB) and S3 object
  const deleteBannerImage = async (key) => {
    setLoadingbtn(true);
    if (!window.confirm('Are you sure you want to delete this Advertisement?')) {
      setLoadingbtn(false);
      return;
    }

    try {
      const response = await apiClient.post('deleteBannerImageFromS3', {
        command: 'deleteBannerImageFromS3',
        banners_id: '00001',
        key: key,
      });

      console.log('deleteBannerImageFromS3 response', response?.data);

      if (response.data && response.data.statusCode === 200) {
        // await S3 deletion for safety
        try {
          await deleteFileFromS3(key);
        } catch (err) {
          console.warn('deleteFileFromS3 failed, but DB key removed:', err);
        }

        setBannerImages((prevImages) => {
          const newImages = { ...prevImages };
          delete newImages[key];
          return newImages;
        });

        toast.success('Advertisement deleted successfully!');
      } else {
        toast.error('Failed to delete Advertisement.');
        console.error('Failed deleteBannerImageFromS3', response?.data);
      }
    } catch (error) {
      console.error('Error deleting Advertisement:', error);
      toast.error('An error occurred while deleting the Advertisement.');
    } finally {
      setLoadingbtn(false);
    }
  };

  // File select
  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    const fileType = selectedFile.type || '';
    setFile(selectedFile);
    setFileType(fileType);
  };

  // Compress image if needed
  const compressFile = async (originalFile, type) => {
    if (type.startsWith("image/")) {
      setCompressing(true);
      try {
        const compressedFile = await compressImage(originalFile);
        return compressedFile;
      } catch (error) {
        console.error("Image compression failed:", error);
        toast.error("Failed to compress image.");
        return null;
      } finally {
        setCompressing(false);
      }
    }
    return originalFile;
  };

  // Upload to S3 - request presigned PUT url from backend then PUT
  const handleUploadFile = async (uploadFile, uploadFileType) => {
    if (!uploadFile) return null;

    const isImage = uploadFileType.startsWith("image");
    const isVideo = uploadFileType.startsWith("video");

    const sizeLimit = isImage ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;
    if (uploadFile.size > sizeLimit) {
      toast.error(
        isImage ? "Image size limit exceeds 5 MB" : isVideo ? "Video size limit exceeds 25 MB" : "File size limit exceeds 5 MB"
      );
      setFile(null);
      return null;
    }

    setUploading(true);
    try {
      const res = await apiClient.post("/uploadFileToS3", {
        command: "uploadFileToS3",
        bucket_name: 'bme-app-admin-data',
        headers: {
          "Content-Type": uploadFileType,
          "Content-Length": uploadFile.size,
        },
      });

      // DEBUG
      console.log('uploadFileToS3 response:', res?.data);

      if (res.data && res.data.status === "success") {
        const url = res.data.url || res.data.signedUrl || res.data.presignedUrl || res.data.uploadUrl;
        if (!url) {
          toast.error("Upload URL missing from server response.");
          console.error('Missing upload url in response', res.data);
          return null;
        }

        // PUT file to signed URL
        const putResponse = await axios.put(url, uploadFile, {
          headers: { "Content-Type": uploadFileType },
        });

        if (putResponse.status === 200 || putResponse.status === 204) {
          // backend might return fileKey under different names
          const returnedKey = res.data.fileKey || res.data.file_key || res.data.key || res.data.objectKey || res.data.file;
          if (!returnedKey) {
            toast.error("Upload succeeded but server didn't return file key.");
            console.error('No fileKey in upload response', res.data);
            return null;
          }
          return returnedKey;
        } else {
          toast.error("PUT to storage failed.");
          console.error('putResponse', putResponse);
        }
      } else {
        toast.error(res.data?.errorMessage || 'Upload API error');
        console.error('uploadFileToS3 api error', res?.data);
      }
    } catch (error) {
      console.error('handleUploadFile error', error);
      toast.error("An error occurred during file upload.");
    } finally {
      setUploading(false);
    }
    return null;
  };

  const clearImage = () => {
    setFile(null);
    setFileKey(null);
    const el = document.getElementById("file-upload");
    if (el) el.value = '';
  };

  // Submit flow: compress -> upload -> store key -> refresh
  const handleSubmit = async () => {

  if (!file) {
    toast.error("Please select a file before uploading.");
    return;
  }

  setLoading(true);

  let finalFile = file;
  let finalFileType = fileType;

  try {
    finalFile = await compressFile(file, fileType);
    if (!finalFile) {
      setLoading(false);
      return;
    }

    finalFileType = finalFile.type;

    const uploadedFileKey = await handleUploadFile(finalFile, finalFileType);

    if (!uploadedFileKey) {
      toast.error("Upload failed.");
      setLoading(false);
      return;
    }

    const res = await apiClient.post("/storeBannerFileKey", {
      command: "storeBannerFileKey",
      banners_id: "00001",
      fileKey: uploadedFileKey,
    });

    if (res.data.statusCode === 200) {
      toast.success("Upload successful!");
      clearImage();
      setFetchAgain(prev => !prev);
    } else {
      toast.error(res.data.message || res.data.errorMessage);
    }

  } catch (err) {
    console.error(err);
    toast.error("An error occurred while submitting.");
  } finally {
    setLoading(false);
  }
};


  // Rendering
  return (
    <div className="p-6 bg-bme_white shadow-lg rounded-md min-h-screen">
      <h2 className="custom-h1 mb-6">Preview : Advertisement video</h2>
      <hr className=' mb-6' />

      <div className="grid grid-cols-1 gap-6 mb-8">
        {Object.keys(bannerImages).length === 0 && !loading && (
          <div className="text-sm text-gray-500">No banners found.</div>
        )}

        {Object.keys(bannerImages).map((item) => {
          const url = bannerImages[item];

          if (!url || typeof url !== 'string') {
            return (
              <div key={item} className="relative mb-8">
                <div className="p-4 bg-gray-100 rounded">Preview not available for {item}</div>
              </div>
            );
          }

          const isImage = /\.(webp|jpg|jpeg|png|gif)$/i.test(url);

          return (
            <div key={item} className="relative mb-8">
              {isImage ? (
                <img
                    src={url}
                    alt="Banner"
                    onContextMenu={(e) => e.preventDefault()}
                    loading="lazy"
                    className="w-full max-w-full max-h-[300px] object-cover rounded-lg shadow-md mx-auto"
                    style={{ width: '100%', height: 'auto' }}
                />
                ) : (
                <video
                    src={url}
                    onContextMenu={(e) => e.preventDefault()}
                    controls
                    preload="metadata"
                    className="w-full max-w-full max-h-[300px] object-cover rounded-lg shadow-md mx-auto"
                />
                )}


              {user.user_type === 'BME_ADMIN' && (
                <button onClick={() => deleteBannerImage(item)} className="absolute -top-6 -right-4">
                  <RiDeleteBin5Line className="w-10 h-10 text-red-500" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6">
        <h3 className="font-medium text-text_grey mb-4">Upload new banner</h3>

        <div className="mb-4">
          <input
            id="file-upload"
            type="file"
            autoComplete="off"
            accept="image/*,video/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="flex justify-start">
          {!file && (
            <div className="relative inline-block">
              <img
                src={'/assets/images/defaultFile.png'}
                alt="Uploaded Media"
                onContextMenu={(e) => e.preventDefault()}
                className="rounded cursor-pointer"
                onClick={() => document.getElementById("file-upload").click()}
              />
              <button
                type="button"
                className="absolute top-0 right-0 bg-bme_white p-2 rounded-full shadow"
                onClick={() => document.getElementById("file-upload").click()}
              >
                <FaPencilAlt />
              </button>
            </div>
          )}

          {file && (
            <div className="relative mt-4 inline-block max-w-[50%]">
              {file.type.startsWith("image/") ? (
                <img src={URL.createObjectURL(file)} onContextMenu={(e) => e.preventDefault()} alt="Selected File" className="rounded cursor-pointer" />
              ) : (
                <video controls className="w-full h-auto max-h-96 object-contain bg-bme_white">
                  <source src={URL.createObjectURL(file)} type={file.type} />
                  Your browser does not support the video tag.
                </video>
              )}
              <button type="button" onClick={clearImage} className="text-red-500 hover:underline mt-2 block">
                Remove file
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-5">
          <button
            type="submit"
            onClick={handleSubmit}
            className={`custom-btn ${loading || compressing || uploading ? "bg-bme_grey cursor-not-allowed" : ""}`}
            disabled={loading || compressing || uploading}
          >
            <div className="flex justify-center items-center">
              {(compressing || uploading || loading) && <LoaderButton />}
              {compressing ? "Compressing" : uploading ? "Uploading" : loading ? "Uploading" : "Upload"}
            </div>
          </button>

          <button type="button" className="custom-btn ml-2" onClick={() => {
            clearImage();
            const confirmBack = window.confirm("Are you sure you want to go back?");
            if (confirmBack) router.back();
          }}>
            Cancel
          </button>
        </div>
      </div>

      <CustomToastContainer />
    </div>
  );
};

export default Ads01;
