'use client';

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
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

const Ads02 = () => {
  const [bannerImages, setBannerImages] = useState([]);
  const [loadingbtn, setLoadingbtn] = useState(false);
  const [error, setError] = useState(null);
  const [imageUri, setImageUri] = useState(null);

  const [fetchAgain, setFetchAgain] = useState(false);
  const router = useRouter()
  const { user } = useContext(AuthContext)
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

  // Async function inside useEffect
  const fetchBannerImages = async () => {
    setLoading(true);
    try {
      const response = await apiClient.post(
        'getBannerImages',
        { command: 'getBannerImages', banners_id: '00002' }
      );

      if (response.data.status === 'success') {
        const bannerData = response.data.response;
        const urlsObject = {};

        // Fetch signed URLs
        await Promise.all(
          bannerData.map(async (banner) => {
            const fileKeys = banner.files || [];
            await Promise.all(
              fileKeys.map(async (fileKey) => {
                try {
                  const res = await apiClient.post(
                    process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                    { command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND, bucket_name: 'bme-app-admin-data', key: fileKey }
                  );

                  const img_url = res.data;
                  if (img_url) {
                    urlsObject[fileKey] = img_url;
                  }
                } catch (error) {
                  console.error('Error getting signed URL for banner:', error);
                }
              })
            );
          })
        );

        setBannerImages(urlsObject);
      } else {
        console.error('API Error:', response.data.status_message);
      }
    } catch (error) {
      toast.error('Error fetching Advertisement:', error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchBannerImages();
    setFetchAgain(false);
  }, [fetchAgain]);

  const deleteFileFromS3 = async (key) => {
    setLoading(true);
    try {
      const response = await apiClient.post('/deleteFileFromS3', {
        command: 'deleteFileFromS3',
        key: key,
        bucket_name: 'bme-app-admin-data',
      });
      // Handle success
    } catch (error) {
      console.error('Error deleting file:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteBannerImage = async (key) => {
    setLoadingbtn(true);
    if (window.confirm('Are you sure you want to delete this Advertisement?')) {
      try {
        const response = await apiClient.post('deleteBannerImageFromS3', {
          command: 'deleteBannerImageFromS3',
          banners_id: '00002',
          key: key,
        });

        if (response.data.statusCode === 200) {
          deleteFileFromS3(key);
          setBannerImages((prevImages) => {
            const newImages = { ...prevImages };
            delete newImages[key];
            return newImages;
          });
          toast.success('Advertisement deleted successfully!');
        } else {
          alert('Failed to delete Advertisement.');
        }
      } catch (error) {
        console.error('Error deleting Advertisement:', error);
        alert('An error occurred while deleting the Advertisement.');
      } finally {
        setLoadingbtn(false);
      }
    }
  };

  // Inside your Ads02 component:

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    const fileType = selectedFile.type;
    const isImage = fileType.startsWith("image");
    const isVideo = fileType.startsWith("video");

    const sizeLimit = isImage ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;

    // if (selectedFile.size > sizeLimit) {
    //   toast.error(
    //     isImage
    //       ? "Image size limit exceeds 5 MB"
    //       : isVideo
    //         ? "Video size limit exceeds 25 MB"
    //         : "File size limit exceeds 5 MB"
    //   );
    //   setFile(null);
    //   return;
    // }

    setFile(selectedFile);
    setFileType(selectedFile.type);
  };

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

  const handleUploadFile = async (uploadFile, uploadFileType) => {
    if (!uploadFile) return null;

    const isImage = uploadFileType.startsWith("image");
    const isVideo = uploadFileType.startsWith("video");

    const sizeLimit = isImage ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;

    if (uploadFile.size > sizeLimit) {
      toast.error(
        isImage
          ? "Image size limit exceeds 5 MB"
          : isVideo
            ? "Video size limit exceeds 25 MB"
            : "File size limit exceeds 5 MB"
      );
      setFile(null);
      return;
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

      if (res.data.status === "success") {
        let url = res.data.url;
        const putResponse = await axios.put(url, uploadFile, {
          headers: { "Content-Type": uploadFileType },
        });
        if (putResponse.status === 200) {
          return res.data.fileKey;
        }
      } else {
        toast.error(res.data.errorMessage);
      }
    } catch (error) {
      toast.error("An error occurred during file upload.");
    } finally {
      setUploading(false);
    }
    return null;
  };

  const clearImage = () => {
    setFile(null);
    setFileKey(null);
    document.getElementById("file-upload").value = '';
  };

  const handleSubmit = async () => {
    setLoading(true);

    let finalFile = file;
    let finalFileType = fileType;

    try {
      if (file) {
        finalFile = await compressFile(file, fileType);
        if (!finalFile) return;
        finalFileType = finalFile.type;
      }

      const uploadedFileKey = await handleUploadFile(finalFile, finalFileType);
      // if (!uploadedFileKey) {
      //   toast.error("File upload failed.");
      //   return;
      // }

      const postPayload = {
        command: "storeBannerFileKey",
        banners_id: "00002",
        fileKey: uploadedFileKey,
      };

      const res = await apiClient.post("/storeBannerFileKey", postPayload);
      if (res.data.statusCode === 200) {
        toast.success("The Advertisement has been uploaded.");
        setFetchAgain(true)
        clearImage()
      } else {
        toast.error(res.data.message || res.data.errorMessage);
      }
    } catch (error) {
      console.error("Error in handleSubmit:", error.message);
      toast.error("An error occurred while submitting the file.");
    } finally {
      setLoading(false);
    }
  };


  // if (loading) {
  //   return <Loader />;
  // }

  return (
    <div className="p-6 bg-bme_white shadow-lg rounded-md min-h-screen  ">
      <h2 className="custom-h1 mb-2">Preview : Advertisement video</h2>
      {/* <Banner01 /> */}
      <hr className='mb-6' />

      <div className="grid grid-cols-1  gap-6 mb-8">
        {Object.keys(bannerImages).map((item) => {
          const isWebP = bannerImages[item].endsWith('.webp') || bannerImages[item].endsWith('.jpg') || bannerImages[item].endsWith('.png') || bannerImages[item].endsWith('.jpeg');
          return (
            <div key={item} className="relative mb-8">
              {isWebP ? (
                <img
                  src={bannerImages[item]}
                  alt="Banner"
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-full h-auto object-cover rounded-lg shadow-md"
                />
              ) : (
                <video
                  src={bannerImages[item]}
                  controls
                  className="w-full h-auto object-cover rounded-lg shadow-md"
                />
              )}

              {user.user_type === 'BME_ADMIN' && (
                <button onClick={() => deleteBannerImage(item)} className="absolute -top-6 -right-4">
                  <RiDeleteBin5Line style={{ fill: "red-500" }} className="w-10 h-10 text-red-500" />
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
              {/* Check if the file is a video */}
              <img
                src={'/assets/images/defaultFile.png'}
                alt="Uploaded Media"
                onContextMenu={(e) => e.preventDefault()}
                className=" rounded cursor-pointer"
                onClick={() => document.getElementById("file-upload").click()} // Clicking on the image opens file picker
              />


              {/* Pencil Icon to change the video or image */}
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
            onClick={() => {
              handleSubmit()
            }}
            className={`custom-btn ${loading || compressing || uploading ? "bg-bme_grey cursor-not-allowed" : ""}`}
            disabled={loading || compressing || uploading}
          >
            <div className="flex justify-center items-center">
              {(compressing || uploading || loading) && <LoaderButton />}
              {compressing ? "Compressing" : uploading ? "Uploading" : loading ? "Uploading" : "Upload"}
            </div>
          </button>




          <button type="button" className="custom-btn ml-2" onClick={() => {
            clearImage()
             const confirmBack = window.confirm("Are you sure you want to go back?");
            if (confirmBack) {
              router.back();
            }
          }}>
            Cancel
          </button>
        </div>
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default Ads02;
