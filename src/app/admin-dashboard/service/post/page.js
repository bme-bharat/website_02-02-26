'use client'
import React, { useState, useContext } from 'react';
import { useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { useRouter } from 'next/navigation';
import LoaderButton from '@/app/components/LoaderButton';
import { FaFilePdf } from 'react-icons/fa';
import compressImage from '@/app/components/ImageCompressor';
import { BiSolidVideos } from "react-icons/bi";
import { product_category } from '@/app/constants/Data';
import { ImCross } from 'react-icons/im';
import { v4 as uuidv4 } from 'uuid';

const ServicePostScreen = () => {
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


  const [images, setImages] = useState([null]);
  const [video, setVideo] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);



  const [serviceData, setServiceData] = useState({
    company_contact_number: '',
    title: '',
    description: '',
    price: '',
    subcategory: '',
    category: '',
    specifications: {
      warranty: ''
    },
    tags: ''
  });

  const product_category_data = Object.keys(product_category);
  const service_sub_category_data = serviceData.category ? product_category[serviceData.category] : [];

  const handleImageChange = (index, event) => {
    const file = event.target.files[0];
    if (file) {
      const newImages = [...images];
      newImages[index] = file;

      // Add a new placeholder if this is the last image and the total images are less than 4
      if (index === images?.length - 1 && newImages?.length < 4) {
        newImages.push(null);
      }

      setImages(newImages);
    }
  };

  // Handle image removal
  const handleRemoveImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    if (!newImages.includes(null)) {
      newImages.push(null);
    }

    setImages(newImages);
  };

  const handleVideoChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("video/")) {
      toast.error("Please upload a valid video file.");
      event.target.value = null;
      return;
    }

    if (selectedFile) {
      const videoElement = document.createElement("video");
      videoElement.preload = "metadata";

      videoElement.onloadedmetadata = () => {
        window.URL.revokeObjectURL(videoElement.src);
        const durationInSeconds = videoElement.duration;

        if (durationInSeconds > 1800) {
          toast.error("Video duration exceeds 30 minutes.");
          setVideo(null)
          event.target.value = null;
          return

        }
      };

      videoElement.onerror = () => {
        toast.error("Invalid video file.");
        event.target.value = null;
        setVideo(null)
        return
      };

      videoElement.src = URL.createObjectURL(selectedFile);
    }

    setVideo(selectedFile);
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;
  // Check size (5 MB = 5 * 1024 * 1024 bytes)
  if (selectedFile.size > 5 * 1024 * 1024) {
       toast.error("File size exceeds 5MB. Please upload a smaller file.");
    event.target.value = ""; // Reset input
    return;
  }

    setFile(selectedFile);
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

    if (!(uploadFile instanceof Object)) {
      return uploadFile;
    }

    const isImage = uploadFileType.startsWith("image");
    const isVideo = uploadFileType.startsWith("video");
    const isDocument =
      uploadFileType === "application/pdf" ||
      uploadFileType === "application/msword" ||
      uploadFileType.startsWith("application/vnd.openxmlformats-officedocument");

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
    if (isVideo) {
      const uuid = uuidv4();

      const VideofileKey = "web-" + uuid + "." + uploadFileType.split("/")[1]
      try {
        // Step 1: Getting preSigned url for video
        const res = await apiClient.post("/uploadFileToS3", {
          command: "uploadFileToS3",
          fileKey: VideofileKey,
          headers: {
            "Content-Type": uploadFileType,
            "Content-Length": uploadFile.size,
          },
        });

        if (res.data.status === "success") {
          let videoFileKey = res.data.fileKey;
          let videoUrl = res.data.url;

          // uploading video to s3 (video uploaded)
          const putResponse = await axios.put(videoUrl, uploadFile, {
            headers: { "Content-Type": uploadFileType },
          });

          if (putResponse.status === 200) {
            return videoFileKey
          }
        } else {
          toast.error(res.data.errorMessage);
        }
      } catch (error) {
        toast.error("An error occurred during file upload.");
      } finally {
        setUploading(false);
      }
    }
    try {
      const res = await apiClient.post("/uploadFileToS3", {
        command: "uploadFileToS3",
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

  const handleServiceSubmission = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      if (!serviceData.company_contact_number?.trim()) {
        toast.error("Company contact number is required")
        return setLoading(false)
      }
      if (!serviceData.title?.trim()) {
        toast.error("Service title is required")
        return setLoading(false)

      }
      if (!serviceData.description?.trim()) {
        toast.error("Service description is required")
        return setLoading(false)

      }
      if (!serviceData.category) {
        toast.error("Service category is required")
        return setLoading(false)
      }
      if (!serviceData.subcategory) {
        toast.error("Service subcategory is required")
        return setLoading(false)
      }

      if (!serviceData.tags?.trim()) {
        toast.error("Service keywords are required")
        return setLoading(false)
      }
      if (images[0] === null) {
        toast.error("Service image is required")
        return setLoading(false)
      }
      const compressedImages = await Promise.all(
        images.map(image => {
          if (image !== null) {
            return compressFile(image, image.type);
          }
        }).filter(Boolean)
      );

      const compressedVideo = video ? await compressFile(video, video.type) : null;
      const compressedFile = file ? await compressFile(file, file.type) : null;

      const uploadedImageKeys = await Promise.all(compressedImages.map(image => handleUploadFile(image, image.type)));
      const uploadedVideoKey = compressedVideo ? await handleUploadFile(compressedVideo, compressedVideo.type) : null;
      const uploadedFileKey = compressedFile ? await handleUploadFile(compressedFile, compressedFile.type) : null;

      const rawSpecifications = {
        warranty: serviceData.specifications.warranty?.trim()
      };

      const filteredSpecifications = Object.fromEntries(
        Object.entries(rawSpecifications).filter(([_, value]) => value)
      );

      const servicePayload = {
        command: "createServiceByAdmin",
        company_contact_number: serviceData.company_contact_number?.trim(),
        title: serviceData.title?.trim(),
        description: serviceData.description?.trim(),
        price: serviceData.price.trim(),
        category: serviceData.category,
        subcategory: serviceData.subcategory,
        images: uploadedImageKeys,
        videos: uploadedVideoKey ? [uploadedVideoKey] : [],
        files: uploadedFileKey ? [uploadedFileKey] : [],
        specifications: filteredSpecifications,
        status: serviceData.status,
        tags: serviceData.tags
      };

      const res = await apiClient.post("/createServiceByAdmin", servicePayload);
      if (res.data.status === "success") {
        toast.success("The service has been created.");
        setTimeout(() => {
          router.back();
        }, 100);
      } else {
        toast.error(res.data.message || res.data.errorMessage);
      }
    } catch (error) {
      console.error("Error in handleServiceSubmission:", error.message);
      toast.error("An error occurred while submitting the service.");
    } finally {
      setLoading(false);
    }
  };

  const clearImages = () => {
    setImages([]);
    document.getElementById("image-upload").value = '';
  };

  const clearVideo = () => {
    setVideo(null);
    document.getElementById("video-upload").value = '';
  };

  const clearFile = () => {
    setFile(null);
    document.getElementById("file-upload").value = '';
  };

  return (
    <div className='max-w-bme w-full py-10 mx-auto'>
      <div className="max-w-3xl w-[90%] md:w-full mx-auto bg-bme_white rounded-xl shadow-sm p-6 md:p-8">
        <h1 className="text-2xl md:text-2xl font-bold mb-6 text-bme_blue">Add service</h1>
        <hr className="-mt-4 mb-8 border-gray-300" />
        <form className="max-w-3xl w-[90%] md:w-full mx-auto" >
          <div className="my-4">
            <label htmlFor="company_contact_number" className="block mb-2 text-text_grey">
              Company contact number *
            </label>
            <input
              id="company_contact_number"
              type="text"
                         autoComplete="off"
              placeholder="+xx xxxxxxxxxx"
              value={serviceData.company_contact_number}
              onChange={(e) => setServiceData({ ...serviceData, company_contact_number: e.target.value })}
              className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
              required
            />
          </div>
          <div className="my-4">
            <label htmlFor="title" className="block mb-2 text-text_grey">
              Service name *
            </label>
            <input
              id="title"
              type="text"
                         autoComplete="off"
              value={serviceData.title}
              onChange={(e) => setServiceData({ ...serviceData, title: e.target.value })}
              className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
              required
            />
          </div>

          <div className="my-4">
            <label htmlFor="description" className="block mb-2 text-text_grey">
              Description *
            </label>
            <textarea
              id="description"
              value={serviceData.description}
              onChange={(e) => setServiceData({ ...serviceData, description: e.target.value })}
              className="bg-gray-50 h-52 border border-gray-300 text-text_grey bme-input rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
              required
            />
          </div>

          <div className="my-4">
            <label htmlFor="price" className="block mb-2 text-text_grey">
              Price
            </label>
            <input
              id="price"
              type="number"
                         autoComplete="off"
              value={serviceData.price}
              onChange={(e) => setServiceData({ ...serviceData, price: e.target.value })}
              className="bg-gray-50 border bme-input appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"

            />
          </div>

          <div className='flex gap-4 w-full'>
            <div className="my-4 w-full">
              <label htmlFor="category" className="block mb-2 text-text_grey">
                Category *
              </label>
              <select
                id="category"
                value={serviceData.category}
                onChange={(e) => setServiceData({ ...serviceData, category: e.target.value, subcategory: '' })}
                className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                required
              >
                <option value="">Select service category</option>
                {product_category_data?.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>


            <div className="my-4 w-full">
              <label htmlFor="subcategory" className="block mb-2 text-text_grey">
                Sub category *
              </label>
              <select
                id="subcategory"
                type="text"
                value={serviceData.subcategory}
                onChange={(e) => setServiceData({ ...serviceData, subcategory: e.target.value })}
                className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                required
              >
                <option value="">Select service sub category</option>
                {service_sub_category_data?.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

          </div>
          <hr></hr>
          <div className="my-4">
            {/* <label htmlFor="specifications" className="block mb-2 text-text_grey">
              General informations
            </label> */}
            <div className="grid grid-cols-2 gap-4">

              <div className="my-2">
                <label htmlFor="Warranty" className="block mb-2 text-text_grey">
                  Warranty
                </label>

                <input
                  id="Warranty"
                             autoComplete="off"
                  type="text"
                  value={serviceData.specifications.warranty}
                  onChange={(e) => setServiceData({ ...serviceData, specifications: { ...serviceData.specifications, warranty: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                />
              </div>

            </div>
          </div>

          <hr></hr>


          <div className="my-4">
            <label htmlFor="tags" className="block mb-2 text-text_grey">
              Service keywords *
            </label>
            <input
              id="tags"
              type="text"
                         autoComplete="off"
              value={serviceData.tags}
              onChange={(e) => setServiceData({ ...serviceData, tags: e.target.value })}
              placeholder='Service keywords (comma seperated)'
              className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
              required
            />
          </div>


          <div className="grid grid-cols-2 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative border p-4 rounded-lg">
                <label htmlFor={`image-upload-${index}`} className="cursor-pointer">
                  {image ? (
                    typeof image === "object" && image instanceof Blob ? (
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Selected ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-32 flex items-center justify-center bg-bme_grey rounded-lg">
                        <span className="text-text_grey">Invalid image</span>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-32 flex items-center justify-center bg-bme_grey rounded-lg">
                      <span className="text-text_grey">
                        Upload service image {index + 1} {index === 0 ? "*" : null}
                      </span>
                    </div>
                  )}
                </label>
                <input
                  id={`image-upload-${index}`}
                  type="file"
                             autoComplete="off"
                  accept="image/*"
                  onChange={(e) => handleImageChange(index, e)}
                  className="hidden"
                  disabled={images?.length === 4 && image !== null} // Disable if max images are reached
                />
                {image && (
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 bg-bme_white border border-black rounded-md p-1 "
                  >
                    <ImCross className='w-3 h-3' />

                  </button>
                )}
              </div>
            ))}
          </div>
          <label htmlFor="video-upload" className="block text-text_grey mt-4 mb-2">
            Upload service catalogue
          </label>
          <div className='flex justify-start gap-2 items-center flex-col md:flex-row '>

            <div className="mb-4">

              <input
                id="video-upload"
                type="file"
                accept="video/*"
                           autoComplete="off"
                onChange={handleVideoChange}
                className="hidden"
              />

              <div className="relative border p-4 rounded-lg ">

                <div className="flex justify-center">
                  {!video && (
                    <div className="w-72 h-32 flex items-center justify-center bg-bme_grey rounded-lg" onClick={() => document.getElementById("video-upload").click()}>
                      <span className="text-text_grey"><BiSolidVideos className='w-10 h-10' /></span>
                    </div>
                  )}
                  {video && (
                    <div className="relative mt-4 inline-block">
                      <video controls className="w-full h-auto max-h-96 object-contain bg-bme_white">
                        <source src={URL.createObjectURL(video)} type={video.type} />
                        Your browser does not support the video tag.
                      </video>


                      <button
                        type="button"
                        onClick={() => clearVideo()}
                        className="absolute top-2 right-2 bg-bme_white border border-black rounded-md p-1 "
                      >
                        <ImCross className='w-3 h-3' />
                      </button>

                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mb-4">
              {/* <label htmlFor="file-upload" className="block text-text_grey">
            Upload File (pdf) (max 1)
          </label> */}
              <input
                id="file-upload"
                type="file"
                accept="application/pdf"
                           autoComplete="off"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="relative border p-4 rounded-lg ">

                <div className="flex justify-center">
                  {!file && (
                    <div className="w-72 h-32 flex items-center justify-center bg-bme_grey rounded-lg" onClick={() => document.getElementById("file-upload").click()}>
                      <span className="text-text_grey"><FaFilePdf className='w-10 h-10' /></span>
                    </div>
                  )}
                  {file && (
                    <div className="relative mt-4 inline-block">
                      {file.type === "application/pdf" && (
                        <div className='h-40 min-w-80 w-full flex flex-col justify-center items-center '>
                          <p className='font-bold'>File Selected: {file.name}.</p>
                          {/* <p className='text-text_grey'>Preview not available for this file.</p> */}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => clearFile()}
                        className="absolute top-2 right-2 bg-bme_white border border-black rounded-md p-1 "
                      >
                        <ImCross className='w-3 h-3' />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>




          <div className="flex gap-2 mt-5">
            <button
              type="button"
              onClick={(e) => handleServiceSubmission(e)}
              className={`custom-btn ${loading || compressing || uploading ? "bg-bme_grey cursor-not-allowed" : ""}`}
              disabled={loading || compressing || uploading}
            >
              <div className="flex justify-center items-center">
                {(compressing || uploading || loading) && <LoaderButton />}
                {compressing ? "Compressing" : uploading ? "Uploading" : loading ? "Posting" : "Post"}
              </div>
            </button>

            <button type="button" className="custom-btn ml-2" onClick={() => {
              const confirmBack = window.confirm("Are you sure you want to go back?");
              if (confirmBack) {
                router.back();
              }
            }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default ServicePostScreen;