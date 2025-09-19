'use client';
import React, { useState, useContext } from 'react';
import { useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import defaultImage from "../../../../../public/assets/images/defaultImage1.jpg";
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { useRouter } from 'next/navigation';
import LoaderButton from '@/app/components/LoaderButton';
import { FaPencilAlt } from 'react-icons/fa';
import { useRouteHistory } from '@/app/context/RouteHistoryContext';
import compressImage from '@/app/components/ImageCompressor';

const EventCreateScreen = () => {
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
  const { goBack } = useRouteHistory();

  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    time: '',
    location: '',
    registration_link: '',
  });

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    const fileType = selectedFile.type;
    const isImage = fileType.startsWith("image");
    const isVideo = fileType.startsWith("video");
    const isDocument = fileType === "application/pdf" || fileType === "application/msword" || fileType.startsWith("application/vnd.openxmlformats-officedocument");

    // Set size limits: 5MB for images, 10MB for videos, 5MB for docs
    const sizeLimit = isImage ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;

    if (selectedFile.size > sizeLimit) {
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

    if (isImage) {
      // Compress image before setting the file
      try {
        const compressedFile = await compressImage(selectedFile);
        setFile(compressedFile);
        setFileType(compressedFile.type);
      } catch (error) {
        console.error("Image compression failed:", error);
        toast.error("Failed to compress image.");
        setFile(null);
      }
    } else {
      // Directly set video, PDF, or Word file
      setFile(selectedFile);
      setFileType(selectedFile.type);
    }
  };

  const handleUploadFile = async () => {
    setLoading(true);
    if (!file) {
      return setFile(null);
    }
    const fileSize = file.size;
    try {
      const res = await apiClient.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': fileType,
          'Content-Length': fileSize
        },
      });
      if (res.data.status === "success") {
        const url = res.data.url;
        const uploadFile = await axios.put(url, file, {
          headers: {
            "Content-Type": fileType
          }
        });
        if (uploadFile.status === 200) {
          setFile(file);
          setFileKey(res.data.fileKey);
          return res.data.fileKey;
        }
      } else {
        toast.error(res.data.errorMessage);
      }
    } catch (error) {
      toast.error('An error occurred during file upload.');
    } finally {
      setLoading(false);
    }
  };

  const handleEventSubmission = async (event) => {
    event.preventDefault();
    setLoading(true);

    if (!eventData.title?.trim()) {
      toast.error("Event title is required");
      return setLoading(false)
    }
    if (!eventData.time?.trim()) {
      toast.error("Event time is required");
      return setLoading(false)
    }
    if (!eventData.location?.trim()) {
      toast.error("Event location is required");
      return setLoading(false)
    }
    if (!eventData.registration_link?.trim()) {
      toast.error("Event registration link is required");
      return setLoading(false)
    }

    try {
      const uploadedFileKey = await handleUploadFile();
      const eventPayload = {
        command: 'createEvent',
        user_id: user.user_id,
        title: eventData.title?.trim(),
        description: eventData.description?.trim(),
        start_date: eventData.start_date,
        end_date: eventData.end_date || '',
        time: eventData.time?.trim(),
        location: eventData.location?.trim(),
        registration_link: eventData.registration_link?.trim(),
        fileKey: uploadedFileKey || fileKey,
      };

      const res = await apiClient.post('/createEvent', eventPayload);

      if (res.data.status === "success") {
        toast.success("Event created successfully.");
        setTimeout(() => {
          router.push(`/admin-dashboard/events`);
        }, 500);
      } else {
        toast.error(res.data.message || res.data.errorMessage);
      }
    } catch (error) {
      console.error('Error in handleEventSubmission:', error);
      toast.error('An error occurred while creating the event.');
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setFile(null);
    setFileKey(null);
    const fileInput = document.getElementById('file-upload');
    if (fileInput) fileInput.value = '';
  };

  const handleCancel = () => {
    if (window.confirm("All unsaved changes will be discarded. Do you want to continue?")) {
      router.back();
    }
  };

  return (
    <div className="max-w-bme w-full py-10">
      <form className="max-w-3xl w-[90%] md:w-full mx-auto" onSubmit={handleEventSubmission}>

        <div className="my-4">
          <label htmlFor="title" className="block mb-2 text-text_grey">
            Event title *
          </label>
          <input
            id="title"
                       autoComplete="off"
            type="text"
            value={eventData.title}
            onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
            className="bg-gray-50 block border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5 bme-input"
            required
          />
        </div>

        {/* <div className="my-4">
          <label htmlFor="description" className="block mb-2 text-text_grey">
            Description
          </label>
          <textarea
            id="description"
            value={eventData.description}
            onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
            className="bg-gray-50 h-52 border border-gray-300 text-text_grey bme-input rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5"
            required
          />
        </div>  */}

        <div className="my-4">
          <label htmlFor="start_date" className="block mb-2 text-text_grey">
            Event start date <span>*</span>
          </label>
          <input
            id="start_date"
            type="date"
                       autoComplete="off"
            value={eventData.start_date}
            onChange={(e) => setEventData({ ...eventData, start_date: e.target.value })}
            className="bg-gray-50 block border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5 bme-input"
            required
          />
        </div>

        <div className="my-4">
          <label htmlFor="end_date" className="block mb-2 text-text_grey">
            Event end date (optional) <span></span>
          </label>
          <input
            id="end_date"
            type="date"
                       autoComplete="off"
            value={eventData.end_date}
            onChange={(e) => setEventData({ ...eventData, end_date: e.target.value })}
            className="bg-gray-50 block border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5 bme-input"

          />
        </div>

        <div className="my-4">
          <label htmlFor="time" className="block mb-2 text-text_grey">
            Event time <span>*</span>
          </label>
          <input
            id="time"
            type="text"
                       autoComplete="off"
            value={eventData.time}
            onChange={(e) => setEventData({ ...eventData, time: e.target.value })}
            className="bg-gray-50 block border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5 bme-input"
            required
          />
        </div>

        <div className="my-4">
          <label htmlFor="location" className="block mb-2 text-text_grey">
            Location <span>*</span>
          </label>
          <input
            id="location"
            type="text"
                       autoComplete="off"
            value={eventData.location}
            onChange={(e) => setEventData({ ...eventData, location: e.target.value })}
            className="bg-gray-50 block border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5 bme-input"
            required
          />
        </div>

        <div className="my-4">
          <label htmlFor="registration_link" className="block mb-2 text-text_grey">
            Registration link <span>*</span>
          </label>
          <input
            id="registration_link"
            type="url"
                       autoComplete="off"
            value={eventData.registration_link}
            onChange={(e) => setEventData({ ...eventData, registration_link: e.target.value })}
            className="bg-gray-50 block border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5 bme-input"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="file-upload" className="block text-text_grey">
            Upload an image or video
          </label>
          <input
            id="file-upload"
            type="file"
                       autoComplete="off"
            accept="image/*"
            onChange={handleFileChange}
            className="text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 hidden w-full p-2.5"
          />
        </div>

        <div className="flex justify-center items-center mx-auto">
          {defaultImage && !file && (
            <div className="relative inline-block">
              <img
                src={'/assets/images/defaultImage.jpg'}
                alt="Uploaded Media"
                className="rounded cursor-pointer"
                onContextMenu={(e) => e.preventDefault()}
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
            <div className="relative mt-4 inline-block">
              {file.type.startsWith("image/") ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt="Selected File"
                  className="rounded cursor-pointer"
                  onContextMenu={(e) => e.preventDefault()}
                  onClick={() => document.getElementById("file-upload").click()}
                />
              ) : (
                <video controls className="w-full h-auto max-h-96 object-contain bg-bme_white">
                  <source src={URL.createObjectURL(file)} type={file.type} />
                </video>
              )}

              <button
                type="button"
                className="absolute top-0 right-0 bg-bme_white p-2 rounded-full shadow"
                onClick={() => document.getElementById("file-upload").click()}
              >
                <FaPencilAlt />
              </button>

              <button
                type="button"
                onClick={clearImage}
                className="text-red-500 hover:underline mt-2 block"
              >
                Remove file
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-5">
          <button type="submit" className="custom-btn" disabled={loading}>
            {loading ? (
              <div className='flex justify-center items-center'>
                <LoaderButton />
                Submitting...
              </div>
            ) : (
              <>Submit</>
            )}
          </button>
          <button type="button" className="custom-btn ml-2" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </form>
      <CustomToastContainer />
    </div>
  );
};

export default EventCreateScreen;
