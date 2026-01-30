'use client'
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { useRouter, useSearchParams } from 'next/navigation';
import LoaderButton from '@/app/components/LoaderButton';
import { FaFilePdf } from 'react-icons/fa';
import { useRouteHistory } from '@/app/context/RouteHistoryContext';
import compressImage from '@/app/components/ImageCompressor';
import { product_category } from '@/app/constants/Data';
import { BiSolidVideos } from 'react-icons/bi';
import { ImCross } from 'react-icons/im';
import { v4 as uuidv4 } from 'uuid';

const ServiceEdit = () => {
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
    const searchParams = useSearchParams();
    const serviceStr = searchParams.get('service_id');
    const service_id = serviceStr ? JSON.parse(decodeURIComponent(serviceStr)) : null;

    const [images, setImages] = useState([null, null, null, null]);
    const [video, setVideo] = useState(null);
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [compressing, setCompressing] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [servicesFileUrls, setServicesFileUrls] = useState({});

  
    const [filesToDelete, setFilesToDelete] = useState({
        images: [],
        video: null,
        file: null
    });


    const [serviceData, setServiceData] = useState({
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

    useEffect(() => {
        const fetchService = async () => {
            try {
                const res = await apiClient.post("/getService", { command: "getService", service_id: service_id });
                if (res.data.status === "success") {
                    const service = res.data.response;
                    setServiceData({
                        title: service.title,
                        company_id:service.company_id,
                        description: service.description,
                        price: service.price,
                        subcategory: service.subcategory,
                        category: service.category,
                        specifications: service.specifications,
                        tags: service.tags
                    });

                    const imageFiles = await Promise.all(service.images.map(async (fileKey) => {
                        try {
                            const res = await apiClient.post(
                                process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                                {
                                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                    key: fileKey,
                                }
                            );
                            const img_url = await res.data;
                            if (img_url) {
                                servicesFileUrls[fileKey] = img_url
                                return fileKey
                            }
                        } catch (error) {
                            console.error("Error fetching image URL:", error);
                        }
                    }));

                    const paddedImages = [...imageFiles, ...new Array(Math.max(0, 4 - imageFiles?.length)).fill(null)];
                    setImages(paddedImages.slice(0, 4));

                    if (service.videos?.length > 0) {
                        try {
                            const res = await apiClient.post(
                                process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                                {
                                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                    key: service.videos[0],
                                }
                            );
                            const img_url = await res.data;
                            if (img_url) {
                                servicesFileUrls[service.videos[0]] = img_url
                                setVideo(service.videos[0])
                            }
                        } catch (error) {
                            console.error("Error fetching image URL:", error);
                        }
                    }

                    if (service.files?.length > 0) {
                        try {
                            const res = await apiClient.post(
                                process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                                {
                                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                    key: service.files[0],
                                }
                            );
                            const img_url = await res.data;
                            if (img_url) {
                                servicesFileUrls[service.files[0]] = img_url
                                setFile(service.files[0])
                            }
                        } catch (error) {
                            console.error("Error fetching image URL:", error);
                        }
                    }
                }
            } catch (error) {
                toast.error("Failed to fetch service data.");
            }
        };

        fetchService();

    }, [service_id]);

    const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const handleImageChange = (index, event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    toast.error("Only JPG, PNG and WEBP images are allowed");
    event.target.value = ""; // reset input
    return;
  }

  const newImages = [...images];
  newImages[index] = file;
  setImages(newImages);
};


    const handleRemoveImage = (index) => {
        const newImages = [...images];
        if (typeof newImages[index] === "string") {
            setFilesToDelete(prev => ({
                ...prev,
                images: [...prev.images, newImages[index]]
            }));
        }
        newImages[index] = null;
        setImages(newImages);
    };

    const clearVideo = () => {
        if (video && typeof video === "string") { // If it's an existing S3 file
            setFilesToDelete(prev => ({
                ...prev,
                video: video
            }));
        }
        setVideo(null);
        document.getElementById("video-upload").value = '';
    };

    const clearFile = () => {
        if (file && typeof file === "string") { // If it's an existing S3 file
            setFilesToDelete(prev => ({
                ...prev,
                file: file
            }));
        }
        setFile(null);
        document.getElementById("file-upload").value = '';
    };

    const handleVideoChange = (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        if (!selectedFile.type.startsWith("video/")) {
            toast.error("Please upload a valid video file.");
            return;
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
        if (type?.startsWith("image/")) {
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
            if (images[0] === null & images[1] === null & images[2] === null & images[3] === null) {
                toast.error("Service image is required")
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
            if (!serviceData.category?.trim()) {
                toast.error("Service category is required")
                return setLoading(false)
            }
            if (!serviceData.subcategory?.trim()) {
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
                    if (image instanceof Object) {
                        return compressFile(image, image.type);
                    } else {
                        return image
                    }
                }).filter(Boolean)
            );

            const compressedVideo = video ? await compressFile(video, video.type) : null;
            const compressedFile = file ? await compressFile(file, file.type) : null;

            const uploadedImageKeys = await Promise.all(compressedImages.map(image => handleUploadFile(image, image.type)));
            const uploadedVideoKey = compressedVideo ? await handleUploadFile(compressedVideo, compressedVideo.type) : null;
            const uploadedFileKey = compressedFile ? await handleUploadFile(compressedFile, compressedFile.type) : null;

            const servicePayload = {
                command: "updateService",
                service_id: service_id,
                company_id: serviceData.company_id,
                title: serviceData.title?.trim(),
                description: serviceData.description?.trim(),
                price: serviceData.price.trim(),
                category: serviceData.category,
                subcategory: serviceData.subcategory,
                images: uploadedImageKeys,
                videos: uploadedVideoKey ? [uploadedVideoKey] : [],
                files: uploadedFileKey ? [uploadedFileKey] : [],
                specifications: {
                    warranty: serviceData.specifications.warranty?.trim()
                },
                tags: serviceData.tags
            };


            const res = await apiClient.post("/updateService", servicePayload);
            if (res.data.status === "success") {
                await deleteMarkedFiles();
                toast.success(`Service updated successfully.`);
                    // ---- Update cached service list ----
    const cachedServices = JSON.parse(sessionStorage.getItem("serviceList")) || [];
    const updatedServices = cachedServices.map(service =>
        service.service_id === service_id
            ? {
                ...service,
                ...servicePayload,
                images: uploadedImageKeys,
                videos: uploadedVideoKey ? [uploadedVideoKey] : [],
                files: uploadedFileKey ? [uploadedFileKey] : []
            }
            : service
    );
    sessionStorage.setItem("serviceList", JSON.stringify(updatedServices));

                router.back();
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

    const deleteMarkedFiles = async () => {
        try {
            await Promise.all(filesToDelete.images.map(key =>
                key && deleteFileFromS3(key)
            ));

            if (filesToDelete.video) {
                await deleteFileFromS3(filesToDelete.video);
            }

            if (filesToDelete.file) {
                await deleteFileFromS3(filesToDelete.file);
            }

            // Clear the deletion queue
            setFilesToDelete({
                images: [],
                video: null,
                file: null
            });
        } catch (error) {
            console.error("Error deleting marked files:", error);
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

    const clearImages = () => {
        setImages([]);
        document.getElementById("image-upload").value = '';
    };


    return (
        <div className='max-w-bme w-full py-10 mx-auto'>
            <div className="max-w-3xl w-[90%] md:w-full mx-auto bg-bme_white rounded-xl shadow-sm p-6 md:p-8">
                <h1 className="text-2xl md:text-2xl font-bold mb-6 text-bme_blue">Edit service</h1>
                <hr className="-mt-4 mb-8 border-gray-300" />
                <form className="max-w-3xl w-[90%] md:w-full mx-auto">
                    <div className="my-4">
                        <label htmlFor="title" className="block mb-2 text-text_grey">
                            Service name *
                        </label>
                        <input
                            id="title"
                            type="text"
                            value={serviceData.title}
                            onChange={(e) => setServiceData({ ...serviceData, title: e.target.value })}
                            className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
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
                            className="bg-gray-50 h-52 border border-gray-300 text-text_grey bme-input rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5"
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
                            value={serviceData.price}
                            onChange={(e) => setServiceData({ ...serviceData, price: e.target.value })}
                            className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"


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
                                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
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
                                Sub Category *
                            </label>
                            <select
                                id="subcategory"
                                type="text"
                                value={serviceData.subcategory}
                                onChange={(e) => setServiceData({ ...serviceData, subcategory: e.target.value })}
                                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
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
                        <label htmlFor="specifications" className="block mb-2 text-text_grey">
                            General informations *
                        </label>
                        <div className="grid grid-cols-2 gap-4">

                            <div className="my-2">
                                <label htmlFor="Warranty" className="block mb-2 text-text_grey">
                                    Warranty
                                </label>
                                <input
                                    id="Warranty"
                                    type="text"
                                    value={serviceData.specifications.warranty}
                                    onChange={(e) => setServiceData({ ...serviceData, specifications: { ...serviceData.specifications, warranty: e.target.value } })}
                                    className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                                    placeholder="Warranty (Months/Years) "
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
                            value={serviceData.tags}
                            placeholder='Service keywords (comma seperated)'
                            onChange={(e) => setServiceData({ ...serviceData, tags: e.target.value })}
                            className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {images.map((image, index) => {
                            let url = typeof image === "string"
                                ? servicesFileUrls[image]
                                : image instanceof File
                                    ? URL.createObjectURL(image)
                                    : "/assets/images/company-defaultImage.jpg";

                            return (
                                <div key={index} className="relative border p-4 rounded-lg">
                                    <label htmlFor={`image-upload-${index}`} className="cursor-pointer">
                                        {image ? (
                                            <img
                                                src={url}
                                                alt={`Selected ${index + 1}`}
                                                className="w-full h-32 object-cover rounded-lg"
                                            />
                                        ) : (
                                            <div className="w-full h-32 flex items-center justify-center bg-bme_grey rounded-lg">
                                                <span className="text-text_grey">Upload Image {index + 1} {index === 0 ? "*" : null}</span>
                                            </div>
                                        )}
                                    </label>
                                    <input
                                        id={`image-upload-${index}`}
                                        type="file"
                                          autoComplete="off"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(e) => handleImageChange(index, e)}
                                        className="hidden"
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
                            )
                        })}
                    </div>
                    <label htmlFor="video-upload" className="block text-text_grey mt-4">
                        Upload Catalogues
                    </label>
                    <div className='flex justify-start gap-2 items-center flex-col md:flex-row '>

                        <div className="my-4">
                            {/* <label htmlFor="video-upload" className="block text-text_grey">
                                    Upload Video (Max 1)
                                </label> */}
                            <input
                                id="video-upload"
                                  autoComplete="off"
                                type="file"
                                accept="video/*"
                                onChange={handleVideoChange}
                                className="hidden"
                            />

                            <div className="relative border p-4 rounded-lg">

                                <div className="flex justify-center">
                                    {!video && (
                                        <div className="w-72 h-32 flex items-center justify-center bg-bme_grey rounded-lg" onClick={() => document.getElementById("video-upload").click()}>
                                            <span className="text-text_grey"><BiSolidVideos className='w-10 h-10' /></span>

                                        </div>
                                    )}
                                    {video && (() => {
                                        let url =
                                            typeof video === "string"
                                                ? servicesFileUrls[video]
                                                : video instanceof File
                                                    ? URL.createObjectURL(video)
                                                    : "/assets/images/company-defaultImage.jpg";

                                        return (
                                            <div className="relative mt-4 inline-block">
                                                <video controls className="w-full h-auto max-h-96 object-contain bg-bme_white">
                                                    <source src={url} type={video.type || "video/mp4"} />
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
                                        );
                                    })()}

                                </div>
                            </div>
                        </div>

                        <div className="my-4">
                            {/* <label htmlFor="file-upload" className="block text-text_grey">
            Upload File (pdf) (max 1)
          </label> */}
                            <input
                                id="file-upload"
                                  autoComplete="off"
                                type="file"
                                accept="application/pdf"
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
                                        <div className="relative mt-4 inline-block ">

                                            {(() => {
                                                let url =
                                                    typeof file === "string"
                                                        ? servicesFileUrls[file]
                                                        : file instanceof File
                                                            ? URL.createObjectURL(file)
                                                            : "/assets/images/company-defaultImage.jpg";

                                                return url && (
                                                    <div className="h-40 min-w-80 w-full flex flex-col justify-center items-center">
                                                        <p className="font-bold">File</p>
                                                        <a href={url} target="_blank"
                                                            rel="noopener noreferrer"
                                                            className=" text-bme_blue underline">Preview</a>
                                                    </div>
                                                );
                                            })()}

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

export default ServiceEdit;