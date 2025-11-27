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

const Ads02 = () => {
  const [bannerImages, setBannerImages] = useState({});
  const [fetchAgain, setFetchAgain] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingbtn, setLoadingbtn] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);

  const router = useRouter();
  const { user } = useContext(AuthContext);

  // USER AUTH CHECK
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  // FETCH FILES + SIGNED URLS
  const fetchBannerImages = async () => {
    setLoading(true);
    try {
      const response = await apiClient.post("getBannerImages", {
        command: "getBannerImages",
        banners_id: "00002",
      });

      if (response.data.status === "success") {
        const bannerData = response.data.response || [];
        const urlsObject = {};

        await Promise.all(
          bannerData.map(async (banner) => {
            const rawFiles = banner.files || [];

            // Normalize fileKeys (handles string or object)
            const fileKeys = rawFiles
              .map(f => (typeof f === "string" ? f : f?.fileKey || f?.key || f?.file_key))
              .filter(Boolean);

            await Promise.all(
              fileKeys.map(async (fileKey) => {
                try {
                  const signedRes = await apiClient.post(
                    process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                    {
                      command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                      bucket_name: "bme-app-admin-data",
                      key: fileKey,
                    }
                  );

                  let img_url = null;
                  const d = signedRes?.data;

                  if (typeof d === "string") img_url = d;
                  else if (d?.url) img_url = d.url;
                  else if (d?.signedUrl) img_url = d.signedUrl;
                  else if (d?.presignedUrl) img_url = d.presignedUrl;
                  else if (d?.data?.url) img_url = d.data.url;

                  if (img_url) urlsObject[fileKey] = img_url;
                } catch (err) {
                  console.error("Signed URL Error:", err);
                }
              })
            );
          })
        );

        setBannerImages(urlsObject);
      } else {
        console.error('getBannerImages error', response?.data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching Advertisements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBannerImages();
  }, [fetchAgain]);

  // DELETE FROM S3
  const deleteFileFromS3 = async (key) => {
    try {
      await apiClient.post("/deleteFileFromS3", {
        command: "deleteFileFromS3",
        key,
        bucket_name: "bme-app-admin-data",
      });
    } catch (err) {
      console.error("S3 delete error:", err);
    }
  };

  // DELETE FILE ENTRY + S3 FILE
  const deleteBannerImage = async (key) => {
    setLoadingbtn(true);

    if (!window.confirm("Are you sure you want to delete this Advertisement?")) {
      setLoadingbtn(false);
      return;
    }

    try {
      const response = await apiClient.post("deleteBannerImageFromS3", {
        command: "deleteBannerImageFromS3",
        banners_id: "00002",
        key,
      });

      if (response.data?.statusCode === 200) {
        await deleteFileFromS3(key);

        setBannerImages(prev => {
          const x = { ...prev };
          delete x[key];
          return x;
        });

        toast.success("Advertisement deleted successfully!");
      } else {
        toast.error("Failed to delete Advertisement.");
        console.error('deleteBannerImageFromS3 error', response?.data);
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Error deleting Advertisement.");
    } finally {
      setLoadingbtn(false);
    }
  };

  // FILE SELECT
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setFileType(selectedFile.type);
  };

  // IMAGE COMPRESSION
  const compressFile = async (originalFile, type) => {
    if (type.startsWith("image/")) {
      setCompressing(true);
      try {
        return await compressImage(originalFile);
      } catch (err) {
        console.error('compression err', err);
        toast.error("Compression failed.");
        return null;
      } finally {
        setCompressing(false);
      }
    }
    return originalFile;
  };

  // UPLOAD TO S3
  const handleUploadFile = async (uploadFile, uploadFileType) => {
    if (!uploadFile) return null;

    setUploading(true);
    try {
      const res = await apiClient.post("/uploadFileToS3", {
        command: "uploadFileToS3",
        bucket_name: "bme-app-admin-data",
        headers: {
          "Content-Type": uploadFileType,
          "Content-Length": uploadFile.size,
        },
      });

      if (res.data?.status !== "success") {
        toast.error(res.data?.errorMessage || "Upload failed.");
        console.error('uploadFileToS3 api error', res?.data);
        return null;
      }

      const uploadUrl = res.data.url;
      const fileKeyReturned = res.data.fileKey || res.data.key || res.data.file || res.data.objectKey;

      if (!uploadUrl || !fileKeyReturned) {
        toast.error("Server did not return upload URL or fileKey.");
        console.error('missing url or key', res?.data);
        return null;
      }

      const putRes = await axios.put(uploadUrl, uploadFile, {
        headers: { "Content-Type": uploadFileType },
      });

      if (putRes.status === 200 || putRes.status === 204) {
        return fileKeyReturned;
      }

      toast.error("Upload to S3 failed.");
      console.error('putRes', putRes);
    } catch (err) {
      console.error("UPLOAD ERROR:", err);
      toast.error("Upload failed.");
    } finally {
      setUploading(false);
    }

    return null;
  };

  // CLEAR FILE
  const clearImage = () => {
    setFile(null);
    setFileKey(null);
    const el = document.getElementById("file-upload");
    if (el) el.value = "";
  };

  // SUBMIT UPLOAD
  const handleSubmit = async () => {
    setLoading(true);

    try {
      let finalFile = file;
      let finalType = fileType;

      if (file) {
        finalFile = await compressFile(file, fileType);
        if (!finalFile) {
          setLoading(false);
          return;
        }
        finalType = finalFile.type;
      }

      const uploadedFileKey = await handleUploadFile(finalFile, finalType);

      if (!uploadedFileKey) {
        toast.error("Please select a file before uploading.");
        setLoading(false);
        return;
      }

      const res = await apiClient.post("/storeBannerFileKey", {
        command: "storeBannerFileKey",
        banners_id: "00002",
        fileKey: uploadedFileKey,
      });

      if (res.data?.statusCode === 200) {
        toast.success("Advertisement uploaded successfully!");
        clearImage();
        setFetchAgain(prev => !prev);
      } else {
        toast.error(res.data?.message || res.data?.errorMessage || "Failed to store file key.");
        console.error('storeBannerFileKey error', res?.data);
      }
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("Error uploading Advertisement.");
    } finally {
      setLoading(false);
    }
  };

  // RENDER
  return (
    <div className="p-6 bg-bme_white shadow-lg rounded-md min-h-0">
      <h2 className="custom-h1 mb-6">Preview : Advertisement video</h2>
      <hr className="mb-6" />

      {/* PREVIEW LIST */}
      <div className="grid grid-cols-1 gap-6 mb-8">
        {Object.keys(bannerImages).length === 0 && !loading && (
          <div className="text-gray-500 text-sm">No Advertisements found.</div>
        )}

        {Object.keys(bannerImages).map((key) => {
          const url = bannerImages[key];
          if (!url || typeof url !== 'string') return null;

          const isImage = /\.(webp|jpg|jpeg|png|gif)$/i.test(url);

          return (
            <div key={key} className="relative mb-8">
              <div className="w-full rounded-lg shadow-md overflow-hidden bg-white flex items-center justify-center">
                {isImage ? (
                  <img
                    src={url}
                    alt="Advertisement"
                    loading="lazy"
                    className="w-full max-h-[300px] object-cover"
                  />
                ) : (
                  <video
                    src={url}
                    controls
                    preload="metadata"
                    className="w-full max-h-[300px] object-cover"
                  />
                )}
              </div>

              <button
                onClick={() => deleteBannerImage(key)}
                className="absolute -top-6 -right-4"
                aria-label="delete advertisement"
              >
                <RiDeleteBin5Line className="w-10 h-10 text-red-500" />
              </button>
            </div>
          );
        })}
      </div>

      {/* UPLOAD SECTION */}
      <div className="mt-6">
        <h3 className="font-medium text-text_grey mb-4">Upload new banner</h3>

        <input
          id="file-upload"
          type="file"
          accept="image/*,video/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {!file ? (
          <div className="relative inline-block cursor-pointer">
            <img
              src="/assets/images/defaultFile.png"
              className="rounded"
              onClick={() => document.getElementById("file-upload").click()}
              alt="default upload"
            />
            <button
              className="absolute top-0 right-0 bg-white p-2 rounded-full shadow"
              onClick={() => document.getElementById("file-upload").click()}
            >
              <FaPencilAlt />
            </button>
          </div>
        ) : (
          <div className="relative mt-4 inline-block max-w-[50%]">
            {fileType.startsWith("image") ? (
              <img
                src={URL.createObjectURL(file)}
                className="rounded max-h-[320px] object-contain"
                alt="Selected"
              />
            ) : (
              <video controls className="w-full max-h-96 object-contain">
                <source src={URL.createObjectURL(file)} />
              </video>
            )}
            <button
              onClick={clearImage}
              className="text-red-500 hover:underline mt-2 block"
            >
              Remove file
            </button>
          </div>
        )}

        <div className="flex gap-2 mt-5">
          <button
            onClick={handleSubmit}
            disabled={loading || compressing || uploading}
            className={`custom-btn ${
              loading || compressing || uploading ? "bg-bme_grey cursor-not-allowed" : ""
            }`}
          >
            {(loading || compressing || uploading) && <LoaderButton />}
            {compressing ? "Compressing" : uploading ? "Uploading" : loading ? "Uploading" : "Upload"}
          </button>

          <button
            onClick={() => {
              clearImage();
              if (window.confirm("Are you sure you want to go back?")) router.back();
            }}
            className="custom-btn ml-2"
          >
            Cancel
          </button>
        </div>
      </div>

      <CustomToastContainer />
    </div>
  );
};

export default Ads02;
