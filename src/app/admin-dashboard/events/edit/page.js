'use client'
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { toast } from 'react-toastify';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import LoaderButton from '@/app/components/LoaderButton';
import { FaPencilAlt } from 'react-icons/fa';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { FaPencil } from 'react-icons/fa6';
import compressImage from '@/app/components/ImageCompressor';

const EditEventScreen = () => {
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
  const searchParams = useSearchParams();
  const eventStr = searchParams.get('event_id');
  const event_id = eventStr ? JSON.parse(decodeURIComponent(eventStr)) : null;

  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState('/assets/images/defaultImage.jpg')
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    time: '',
    location: '',
    registration_link: '',
  });

  useEffect(() => {
    // Fetch event data when the component mounts
    const fetchEventData = async () => {
      try {
        const res = await apiClient.post('/getAnEvent', {
          command: 'getAnEvent',
          event_id,
        });
        if (res.data.status === 'success') {
          const data = res.data.event_details;
          setEventData({
            title: data.title,
            description: data.description,
            start_date: data.start_date,
            end_date: data.end_date,
            time: data.time,
            location: data.location,
            registration_link: data.registration_link,
          });
          setFileKey(data.fileKey);
          if (data.fileKey) {
            const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: data.fileKey,
            });
            let imageUrl = ''
            if (response.status === 200) {
              imageUrl = response.data
              setImageUrl(imageUrl)
            } else {
              imageUrl = ''
              setImageUrl(imageUrl)
            }
          }
        } else {
          toast.error(res.data.errorMessage);
        }
      } catch (error) {
        console.error('Error fetching event data:', error);
        toast.error('Failed to fetch event data.');
      }
    };

    fetchEventData();
  }, [event_id]);

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    const fileType = selectedFile.type;
    const isImage = fileType.startsWith("image");
    const isVideo = fileType.startsWith("video");
    const isDocument = fileType === "application/pdf" || fileType === "application/msword" || fileType.startsWith("application/vnd.openxmlformats-officedocument");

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
      setFile(selectedFile);
      setFileType(selectedFile.type);
    }
  };

  const handleUploadFile = async () => {
    if (!file) return fileKey; // If no new file selected, return the existing fileKey
    setLoading(true);
    try {
      const res = await apiClient.post('/uploadFileToS3', {
        command: 'uploadFileToS3',
        headers: {
          'Content-Type': fileType,
          'Content-Length': file.size,
        },
      });
      if (res.data.status === 'success') {
        let url = res.data.url;
        const uploadFile = await axios.put(url, file, {
          headers: { 'Content-Type': fileType },
        });
        if (uploadFile.status === 200) {
          return res.data.fileKey;
        }
      }
      throw new Error('File upload failed');
    } catch (error) {
      toast.error('Error uploading file.');
      return fileKey;
    } finally {
      setLoading(false);
    }
  };

  const deleteFileFromS3 = async (key) => {
    try {
      const response = await apiClient.post("/deleteFileFromS3", {
        command: "deleteFileFromS3",
        key: key,
      });
    } catch (error) {
      console.error("Error deleting file:", error);
      return false;
    }
  };



  const clearImage = async () => {
    setFile("");
    if (fileKey) {
      await deleteFileFromS3(fileKey)
    }
    setFileKey('');
    setImageUrl('/assets/images/defaultImage.jpg')
    const fileInput1 = document.getElementById('file-upload');
    if (fileInput1) fileInput1.value = '';
  };

  const handleSubmit = async (event) => {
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

      const updatedEventData = {
        command: 'updateEvent',
        user_id: user.user_id,
        event_id: event_id,
        title: eventData.title?.trim(),
        description: eventData.description?.trim(),
        start_date: eventData.start_date,
        end_date: eventData.end_date,
        time: eventData.time?.trim(),
        location: eventData.location?.trim(),
        registration_link: eventData.registration_link?.trim(),
        fileKey: uploadedFileKey,
      };


      const res = await apiClient.post('/updateEvent', updatedEventData);

      if (res.data.status === 'success') {
        toast.success('Event updated successfully.');
        setTimeout(() => {
          router.push(`/admin-dashboard/events`);
        }, 500);

      } else {
        toast.error(res.data.errorMessage);
      }
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      toast.error('An error occurred while updating the event.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    const confirm = window.confirm('All unsaved changes will be discarded. Do you want to continue?');
    if (confirm) {
      router.back();
    }
  };

  return (
    <div className='max-w-bme w-full py-10 mx-auto'>
      <form className="max-w-3xl w-[90%] md:w-full mx-auto" onSubmit={handleSubmit}>
        <div className="my-4">
          <label htmlFor="title" className="block mb-2 text-text_grey">
            Event title<span>*</span>
          </label>
          <input
            id="title"
            type="text"
                       autoComplete="off"
            value={eventData.title}
            onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
            className="bg-gray-50 block border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5 bme-input"
            required
          />
        </div>
        {/* 
        <div className="my-4">
          <label htmlFor="description" className="block mb-2 text-text_grey">
            Description
          </label>
          <textarea
            id="description"
            value={eventData.description}
            onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
            className="bg-gray-50 h-52 border border-gray-300 text-text_grey bme-input rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5"
            required
          />
        </div> */}

        <div className="my-4">
          <label htmlFor="start_date" className="block mb-2 text-text_grey">
            Event start sate <span>*</span>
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
            Event end date (optional)
          </label>
          <input
            id="end_date"
                       autoComplete="off"
            type="date"
            value={eventData.end_date}
            onChange={(e) => setEventData({ ...eventData, end_date: e.target.value })}
            className="bg-gray-50 block border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 w-full p-2.5 bme-input"

          />
        </div>

        <div className="my-4">
          <label htmlFor="time" className="block mb-2 text-text_grey">
            Time <span>*</span>
          </label>
          <input
            id="time"
            type="text"
            value={eventData.time}
                       autoComplete="off"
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
                       autoComplete="off"
            type="url"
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
        <div className=" flex justify-center items-center mx-auto">
          {/* starts */}
          {imageUrl && !file && (
            <div className="relative inline-block">

              {/* Check if the file is a video */}
              {imageUrl.match(/(.*)(\.(mp4|webm|ogg|avi|mov))(\?.*)?$/i) ? (
                <><video controls className=" rounded">
                  <source src={imageUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>

                  {fileKey && (

                    <button
                      type="button"
                      onClick={() => {
                        clearImage()
                      }}
                      className="text-red-500 hover:underline mt-2 block"
                    >
                      Remove file <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
                    </button>

                  )}
                </>
              ) : (
                // Default case if it's an image or other supported type
                <>
                  <img

                    src={imageUrl || '/assets/images/defaultImage1.jpg'}
                    alt="Uploaded Media"
                    onContextMenu={(e) => e.preventDefault()}
                    className=" rounded cursor-pointer"
                    onClick={() => document.getElementById("file-upload").click()} // Clicking on the image opens file picker
                  />
                  {fileKey && (
                    <button
                      type="button"
                      onClick={() => {
                        clearImage()
                      }}
                      className="text-red-500 hover:underline mt-2 block"
                    >
                      Remove file <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
                    </button>
                  )}

                </>
              )}

              {/* Pencil Icon to change the video or image */}
              <button
                type="button"
                className="absolute top-0 right-0 bg-bme_white p-1 rounded-full shadow"
                onClick={() => document.getElementById("file-upload").click()}
              >
                <FaPencil />
              </button>
            </div>
          )}

          {file && (
            <div className="relative mt-4 inline-block">
              {/* Show image if it's an image file */}
              {file.type.startsWith("image/") ? (
                <><img
                  src={URL.createObjectURL(file)}
                  alt="Selected File"
                  onContextMenu={(e) => e.preventDefault()}
                  className=" rounded cursor-pointer"
                  onClick={() => document.getElementById("file-upload").click()} /></>
              ) : (
                <>

                  <video controls className=" rounded">
                    <source src={URL.createObjectURL(file)} type={file.type} />
                    Your browser does not support the video tag.
                  </video></>

              )}

              {/* Pencil Icon to change the file */}
              <button
                type="button"
                className="absolute top-0 right-0 bg-bme_white p-1 rounded-full shadow"
                onClick={() => document.getElementById("file-upload").click()}
              >
                <FaPencil />
              </button>

              {/* Remove Image Button */}


              <button
                type="button"
                onClick={() => {
                  clearImage()
                }}
                className="text-red-500 hover:underline mt-2 block"
              >
                Remove file <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
              </button>


            </div>
          )}
          {/* ends */}
        </div>

        <div className="flex gap-2 mt-5">
          <button type="submit" className="custom-btn" disabled={loading}>
            {loading ? (
              <div className="flex justify-center items-center">
                <LoaderButton />
                Updating
              </div>
            ) : (
              <>Update Event</>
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

export default EditEventScreen;
