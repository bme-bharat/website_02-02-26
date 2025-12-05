'use client'
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import LoaderButton from '@/app/components/LoaderButton';
import apiClient from '@/app/utils/apiClient';
import { FaPencilAlt, FaTrash, FaFileCsv, FaFilePdf, FaFileWord, FaFileImage, FaFileVideo, FaFileExcel, FaFilePowerpoint } from 'react-icons/fa';
import compressImage from '@/app/components/ImageCompressor';
import { FaCloudUploadAlt, FaFileAlt, FaTimes } from 'react-icons/fa';
import RichTextEditor from '@/app/components/textEditor/RichTextEditor';
import Loader from '@/app/components/Loader';
import { v4 as uuidv4 } from 'uuid';
const ResourceEdit = () => {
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
    const user_id = user?.user_id || user?.company_id;
    const searchParams = useSearchParams();
    const resource_idStr = searchParams.get('resource_id');

    const resource_id = resource_idStr ? decodeURIComponent(resource_idStr) : null;

    const [file, setFile] = useState(null);
    const [fileType, setFileType] = useState('');
    const [fileKey, setFileKey] = useState("");
    const [thumbnail_fileKey, setThumbnailFileKey] = useState("");
    const [extraData, setExtraData] = useState("");
    const [fileRemoved, setFileRemoved] = useState(false);
    const [imageUrl, setImageUrl] = useState('');

    const [fetchLoading, setFetchLoading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [compressing, setCompressing] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [postData, setPostData] = useState({
        title: '',
        body: ''
    });

   

    const fetchPosts = async (resource_id) => {
        setFetchLoading(true);
        try {
            const response = await apiClient.post("/getResourcePost", {
                command: "getResourcePost",
                resource_id: resource_id,
                user_id: user_id,
            });

            let resource = response.data.response[0] || {};
            if (resource.length === 0) {
                setPostData({
                    title: '',
                    body: ''
                });
            } else {
                setPostData({
                    title: resource.title || '',
                    body: resource.resource_body || ''
                });
            }

            if (resource?.fileKey) {
                try {
                    const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                        key: resource?.fileKey,
                    });
                    const img_url = res.data;
                    if (img_url) {
                        setImageUrl(img_url);
                        setFileKey(resource?.fileKey);
                    }
                } catch (error) {
                    console.error("Error getting signed URL for post:", error);
                }
            }
            if (resource?.thumbnail_fileKey) {
                setThumbnailFileKey(resource?.thumbnail_fileKey);
            }
            if (resource?.extraData) {
                setExtraData(resource?.extraData);
            }
        } catch (error) {
            console.error("Error fetching posts", error);
        } finally {
            setFetchLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts(resource_id);
    }, [resource_id]);

    const handleFileChange = async (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        const fileType = selectedFile.type;
        const isImage = fileType.startsWith("image");
        const isVideo = fileType.startsWith("video");
        const isDocument = fileType === "application/pdf" ||
            fileType === "application/msword" ||
            fileType.startsWith("application/vnd.openxmlformats-officedocument") ||
            fileType === "text/plain" ||
            fileType === "application/rtf";

        if (!isImage && !isVideo && !isDocument) {
            toast.error("Invalid file type. Please upload an image, video, or document (PDF, DOC, DOCX, TXT, RTF).");
            return;
        }

        if (isVideo) {
            const videoElement = document.createElement("video");
            videoElement.preload = "metadata";

            videoElement.onloadedmetadata = () => {
                window.URL.revokeObjectURL(videoElement.src); // Clean up
                const durationInSeconds = videoElement.duration;

                if (durationInSeconds > 1800) {
                    toast.error("Video duration exceeds 30 minutes.");
                    setFile(null);
                } else {
                    setFile(selectedFile);
                    setFileType(selectedFile.type);
                }
            };

            videoElement.onerror = () => {
                toast.error("Invalid video file.");
                setFile(null);
            };

            videoElement.src = URL.createObjectURL(selectedFile);
        }

        setFile(selectedFile);
        setFileType(selectedFile.type);
        setFileRemoved(false);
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

    const generateVideoThumbnail = (videoFile) => {
        return new Promise((resolve, reject) => {
            const video = document.createElement("video");
            video.src = URL.createObjectURL(videoFile);
            video.crossOrigin = "anonymous";
            video.muted = true;
            video.currentTime = 2;

            video.onloadeddata = () => {
                const width = video.videoWidth;
                const height = video.videoHeight;

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext("2d");
                ctx.drawImage(video, 0, 0, width, height);

                const playButtonSize = Math.min(width, height) * 0.20;
                const centerX = width / 2;
                const centerY = height / 2;
                const triangleOffset = playButtonSize * 0.03;

                ctx.beginPath();
                ctx.arc(centerX, centerY, playButtonSize / 2, 0, 2 * Math.PI);
                ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
                ctx.shadowBlur = 5;
                ctx.shadowOffsetY = 2;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
                ctx.fill();

                // Draw rounded play triangle (shifted left)
                const triangleSize = playButtonSize * 0.4;
                const triangleLeft = centerX - triangleSize / 3 + 2 - triangleOffset;
                const triangleRight = centerX + triangleSize * 2 / 3 + 2 - triangleOffset;
                const triangleTop = centerY - triangleSize / 2;
                const triangleBottom = centerY + triangleSize / 2;

                // Create rounded triangle path
                ctx.beginPath();
                ctx.moveTo(triangleLeft, triangleTop);
                ctx.lineTo(triangleRight, centerY);
                ctx.lineTo(triangleLeft, triangleBottom);
                ctx.closePath();

                // Round the corners
                const cornerRadius = triangleSize * 0.1;
                ctx.lineJoin = "round";
                ctx.lineWidth = cornerRadius;

                ctx.shadowColor = 'rgba(0, 0, 0, 0)';
                ctx.fillStyle = '#ffffff';
                ctx.fill();
                ctx.strokeStyle = '#ffffff';
                ctx.stroke();

                canvas.toBlob((blob) => {
                    resolve(blob);
                }, "image/jpeg", 0.85);
            };

            video.onerror = () => reject("Error loading video");
        });
    };

const getMediaDimensions = (file) => {
  return new Promise((resolve) => {
    console.log("getMediaDimensions called for:", file);

    if (file.type.startsWith("image/")) {
      const img = new Image();
      img.onload = () => {
        const aspectRatio = img.width / img.height;
        const data = {
          width: img.width,
          height: img.height,
          aspectRatio,
          type: file.type,
          fileName: file.name,
          size: file.size,
        };
        // console.log("Image metadata:", data);
        resolve(data);
      };
      img.src = URL.createObjectURL(file);

    } else if (file.type.startsWith("video/")) {
      const video = document.createElement("video");
      video.onloadedmetadata = () => {
        const aspectRatio = video.videoWidth / video.videoHeight;
        const data = {
          width: video.videoWidth,
          height: video.videoHeight,
          aspectRatio,
          duration: video.duration,
          type: file.type,
          fileName: file.name,
          size: file.size,
        };
        // console.log("Video metadata:", data);
        resolve(data);
        URL.revokeObjectURL(video.src);
      };
      video.src = URL.createObjectURL(file);

    } else {
      // For documents, just return basic info
      const data = {
        type: file.type,
        fileName: file.name,
        size: file.size,
      };
      // console.log("Document metadata:", data);
      resolve(data);
    }
  });
};

    const handleUploadFile = async (uploadFile, uploadFileType) => {
        if (!uploadFile) return null;

        if (fileKey) {
            await deleteFileFromS3(fileKey)
        }
        if (thumbnail_fileKey) {
            await deleteFileFromS3(thumbnail_fileKey)
        }
        if (extraData) {
            setExtraData([])
        }

        const isImage = uploadFileType.startsWith("image");
        const isVideo = uploadFileType.startsWith("video");
        const isDocument =
            uploadFileType === "application/pdf" ||
            uploadFileType === "application/msword" ||
            uploadFileType.startsWith("application/vnd.openxmlformats-officedocument");

        const sizeLimit = isImage ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;

        if ((isImage && uploadFile.size > 5 * 1024 * 1024) || (isVideo && uploadFile.size > 25 * 1024 * 1024)) {
            toast.error(
                isImage
                    ? "Image size limit exceeds 5 MB"
                    : "Video size limit exceeds 25 MB"
            );
            setFile(null);
            return;
        }
        // get media data for extraData
        const mediaDimensions = await getMediaDimensions(uploadFile);

        if (isVideo) {
            setUploading(true);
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

                    // uploading video to s3
                    const putResponse = await axios.put(videoUrl, uploadFile, {
                        headers: { "Content-Type": uploadFileType },
                    });

                    if (putResponse.status === 200) {
                        let thumbnailFileKey;

                        if (isVideo) {
                            const thumbnailBlob = await generateVideoThumbnail(uploadFile);
                            if (thumbnailBlob) {
                                const thumbnailRes = await apiClient.post("/uploadFileToS3", {
                                    command: "uploadFileToS3",
                                    fileKey: "thumbnail-" + videoFileKey,
                                    headers: {
                                        "Content-Type": "image/jpeg",
                                        "Content-Length": thumbnailBlob.size,
                                    },
                                });
                                if (thumbnailRes.data.status === "success") {
                                    thumbnailFileKey = thumbnailRes.data.fileKey;
                                    let thumbnailUrl = thumbnailRes.data.url;

                                    await axios.put(thumbnailUrl, thumbnailBlob, {
                                        headers: { "Content-Type": "image/jpeg" },
                                    });
                                }
                            }
                        }

                        return {
                            fileKey: videoFileKey,
                            thumbnail_fileKey: thumbnailFileKey,
                            extraData: mediaDimensions

                        };
                    }
                } else {
                    toast.error(res.data.errorMessage);
                }
            } catch (error) {
                toast.error("An error occurred during file upload.");
            } finally {
                setUploading(false);
            }
        } else {
            setUploading(true);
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
                        return {
                            fileKey: res.data.fileKey,
                            extraData: mediaDimensions
                        };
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

        return null;
    };

    const deleteFileFromS3 = async (key) => {
        try {
            const response = await apiClient.post("/deleteFileFromS3", {
                command: "deleteFileFromS3",
                key: key,
            });
            return true;
        } catch (error) {
            console.error("Error deleting file:", error);
            return false;
        }
    };

    const handleDelete = async () => {
        const confirmDelete = window.confirm("Are you sure you want to delete this post?");
        if (confirmDelete) {
            try {
                const response = await apiClient.post('/deleteResourcePost', {
                    command: "deleteResourcePost",
                    user_id: user_id,
                    resource_id: resource_id,
                });

                if (fileKey) {
                    await apiClient.post("/deleteFileFromS3", {
                        command: "deleteFileFromS3",
                        key: fileKey,
                    });
                }
                if (thumbnail_fileKey) {
                    await apiClient.post("/deleteFileFromS3", {
                        command: "deleteFileFromS3",
                        key: thumbnail_fileKey,
                    });
                }

                if (response.data.status === 'success') {
                    toast.success("The resource post has been successfully deleted.");
                    router.back();
                } else {
                    toast.error(response.data.status_message);
                }
            } catch (error) {
                toast.error("Error deleting post");
            }
        }
    };

    const handlePostUpdate = async (event) => {
        event.preventDefault();
        setLoading(true);

        if (!postData.title?.trim()) {
            toast.error("Resource title is required");
            return setLoading(false);
        }

        if (isHtmlContentEmpty(postData.body)) {
            toast.error("Resource description is required");
            return setLoading(false);
        }

        try {
            let finalFile = file;
            let finalFileType = fileType;
            let uploadedFileKey = {
                fileKey: fileKey || '',
                thumbnail_fileKey: thumbnail_fileKey || '',
                extraData: extraData || []
            };

            if (file) {
                finalFile = await compressFile(file, fileType);
                if (!finalFile) return;
                finalFileType = finalFile.type;

                uploadedFileKey = await handleUploadFile(finalFile, finalFileType);
                if (!uploadedFileKey) {
                    toast.error("File upload failed.");
                    return;
                }
            } else if (!file && fileRemoved) {
                await deleteFileFromS3(uploadedFileKey?.fileKey);
                await deleteFileFromS3(uploadedFileKey?.thumbnail_fileKey);
                uploadedFileKey.fileKey = "";
                uploadedFileKey.thumbnail_fileKey = "";
                uploadedFileKey.extraData = []
            }

            const postPayload = {
                command: 'updateResourcePost',
                user_id: user_id,
                resource_id: resource_id,
                title: postData.title.trim(),
                resource_body: postData.body.trim(),
                fileKey: uploadedFileKey?.fileKey,
                extraData: uploadedFileKey?.extraData || [],
                thumbnail_fileKey: uploadedFileKey?.thumbnail_fileKey
            };

            const res = await apiClient.post('/updateResourcePost', postPayload);

            if (res.data.status === 'success') {
                toast.success(res.data.status_message);
                setTimeout(() => {
                    router.back();
                }, 500);
            } else {
                toast.error(res.data.message || res.data.errorMessage);
            }
        } catch (error) {
            console.error('Error in handlePostUpdate:', error.message);
            toast.error('An error occurred while updating the post.');
        } finally {
            setLoading(false);
        }
    };

    const clearImage = async () => {
        setFile(null);
        setFileRemoved(true);
        setImageUrl('');
        const fileInput1 = document.getElementById('file-upload');
        if (fileInput1) fileInput1.value = '';
    };

    const handleCancel = () => {
        let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ");
        if (confirm) {
            router.back();
        }
    };

    const getFileIcon = (fileType) => {
        if (fileType.startsWith("image/")) return <FaFileImage className="text-4xl text-blue-500" />;
        if (fileType.startsWith("video/")) return <FaFileVideo className="text-4xl text-red-500" />;
        if (fileType === "application/pdf") return <FaFilePdf className="text-4xl text-red-600" />;
        if (fileType.includes("msword") || fileType.includes("wordprocessingml")) return <FaFileWord className="text-4xl text-blue-600" />;
        if (fileType.includes("excel") || fileType.includes("spreadsheetml")) return <FaFileExcel className="text-4xl text-green-600" />;
        if (fileType.includes("powerpoint") || fileType.includes("presentationml")) return <FaFilePowerpoint className="text-4xl text-orange-600" />;
        if (fileType === "text/plain" || fileType === "text/csv") return <FaFileCsv className="text-4xl text-text_grey" />;
        return <FaFileAlt className="text-4xl text-text_grey" />;
    };

    const isHtmlContentEmpty = (html) => {
        const temp = document.createElement("div");
        temp.innerHTML = html;
        return temp.textContent.trim() === "";
    };

    if (fetchLoading) return <Loader />

    return (
        <div className="max-w-bme w-full py-6 md:py-10 min-h-screen mx-auto bg-bme_grey">
            <div className="max-w-3xl w-[90%] md:w-full mx-auto bg-bme_white rounded-xl shadow-sm p-6 md:p-8">
                <h1 className="text-2xl md:text-2xl font-bold text-bme_blue mb-6">Edit resource</h1>
                <hr className="-mt-4 mb-6 border-gray-300" />
                <form onSubmit={handlePostUpdate}>
                    {/* Title Field */}
                    <div className="mb-6">
                        <label htmlFor="title" className="block mb-3 font-medium text-bme_blue">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="title"
                            type="text"
                            value={postData.title}
                            onChange={(e) => setPostData({ ...postData, title: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 bme-input focus:ring-bme_blue focus:border-blue-500 transition-all duration-200"
                            placeholder="Enter title"
                            required
                        />
                    </div>

                    {/* Description Field */}
                    <div className="mb-6">
                        <label htmlFor="body" className="block mb-3  font-medium text-bme_blue">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <RichTextEditor
                            initialContent={postData.body}
                            onChange={(content) => setPostData({ ...postData, body: content })}
                        />
                    </div>

                    {/* File Upload Section */}
                    <div className="mb-6">
                        <label className="block mb-3 font-medium text-bme_blue">
                            Update file (Optional)
                        </label>

                        <input
                            id="file-upload"
                            type="file"
                            accept="image/*,video/*,application/*,text/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        {!file && imageUrl ? (
                            <div className="relative group">
                                {imageUrl.match(/\.(mp4|webm|ogg|avi|mov)(\?.*)?$/i) ? (
                                    <div className="relative rounded-lg overflow-hidden bme-card-border">
                                        <video
                                            src={imageUrl}
                                            alt='uploaded video'
                                            className="w-full h-auto object-contain mb-3 sm:max-h-[400px]"
                                            controls
                                            controlsList="nodownload"
                                            muted
                                        >
                                            Your browser does not support the video tag.
                                        </video>
                                        <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById("file-upload").click()}
                                                className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-sm transition-all duration-200"
                                            >
                                                <FaPencilAlt />
                                            </button>
                                        </div>
                                    </div>
                                ) : imageUrl.match(/\.(jpg|jpeg|png|gif|svg|webp)(\?.*)?$/i) && fileKey ? (
                                    <div className="relative rounded-lg overflow-hidden bme-card-border">
                                        <img
                                            src={imageUrl}
                                            alt="Current Resource"
                                            className="w-full h-auto max-h-96 object-contain"
                                            onContextMenu={(e) => e.preventDefault()}
                                        />
                                        <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById("file-upload").click()}
                                                className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-sm transition-all duration-200"
                                            >
                                                <FaPencilAlt />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="relative bme-card-border rounded-lg p-4 bg-bme_grey">
                                        <div className="p-4 flex flex-col w-fit max-w-sm gap-5 items-center justify-between mx-auto">
                                            <div className="flex items-center space-x-3 max-w-sm">
                                                <div className="flex flex-col items-center justify-center h-auto">
                                                    {getFileIcon('text/plainm')}
                                                    <p className="mt-3 font-medium text-bme_blue truncate max-w-xs">{postData?.title || "title"}</p>
                                                    {/* <p className="text-sm text-bme_blue">{(file.size / (1024 * 1024)).toFixed(2)} MB</p> */}
                                                </div>

                                            </div>
                                            <div className="space-x-3">
                                                <a
                                                    href={imageUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="custom-btn"
                                                >
                                                    View
                                                </a>
                                                <a href={imageUrl} download className="custom-btn">
                                                    Download
                                                </a>
                                            </div>
                                        </div>
                                        <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById("file-upload").click()}
                                                className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-sm transition-all duration-200"
                                            >
                                                <FaPencilAlt />
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={clearImage}
                                    className="mt-3 text-sm text-red-600 hover:text-red-800 flex items-center justify-center gap-1 transition-colors duration-200"
                                >
                                    <FaTrash className="text-xs" /> Remove file
                                </button>
                            </div>
                        ) : !file ? (
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200 cursor-pointer">
                                <div
                                    onClick={() => document.getElementById("file-upload").click()}
                                    className="flex flex-col items-center justify-center space-y-3"
                                >
                                    <FaCloudUploadAlt className="text-4xl text-blue-500" />
                                    <p className="text-bme_blue">Click to upload or drag and drop</p>

                                </div>
                            </div>
                        ) : (
                            <div className="relative group">
                                {file.type?.startsWith("image/") ? (
                                    <div className="relative rounded-lg overflow-hidden bme-card-border">
                                        <img
                                            src={URL.createObjectURL(file)}
                                            alt="Selected File"
                                            className="w-full h-auto max-h-96 object-contain"
                                            onContextMenu={(e) => e.preventDefault()}
                                        />
                                        <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById("file-upload").click()}
                                                className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-sm transition-all duration-200"
                                            >
                                                <FaPencilAlt />
                                            </button>
                                        </div>
                                    </div>
                                ) : file.type?.startsWith("video/") ? (
                                    <div className="relative rounded-lg overflow-hidden bme-card-border">
                                        <video
                                            controls
                                            className="w-full h-auto max-h-96 object-contain bg-bme_white"
                                        >
                                            <source src={URL.createObjectURL(file)} type={file.type} />
                                            Your browser does not support the video tag.
                                        </video>
                                        <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById("file-upload").click()}
                                                className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-sm transition-all duration-200"
                                            >
                                                <FaPencilAlt />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="relative bme-card-border rounded-lg p-4 bg-bme_grey">
                                        <div className="flex flex-col items-center justify-center h-64">
                                            {getFileIcon(file.type)}
                                            <p className="mt-3 font-medium text-bme_blue truncate max-w-xs">{file.name}</p>
                                            <p className="text-sm text-bme_blue">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                        </div>
                                        <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById("file-upload").click()}
                                                className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-sm transition-all duration-200"
                                            >
                                                <FaPencilAlt />
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={clearImage}
                                    className="mt-3 text-sm text-red-600 hover:text-red-800 flex items-center justify-center gap-1 transition-colors duration-200"
                                >
                                    <FaTrash className="text-xs" /> Remove file
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 mt-8">
                        <button
                            type="submit"
                            disabled={loading || compressing || uploading}
                            className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center custom-btn`}
                        >
                            {(compressing || uploading || loading) && <LoaderButton />}
                            {compressing ? "Compressing..." : uploading ? "Uploading..." : loading ? "Updating..." : "Update Resource"}
                        </button>

                        <button
                            type="button"
                            onClick={() => handleDelete()}
                            disabled={loading}
                            className="flex-1 py-3 px-6 border rounded-lg font-medium text-red-600  transition-all duration-200 flex items-center justify-center gap-2 custom-btn"
                        >
                            <FaTrash className='fill-red-500' />
                            Delete post
                        </button>

                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={loading}
                            className="flex-1 py-3 px-6 border border-gray-300 rounded-lg font-medium text-bme_blue hover:bg-gray-50 dark:hover:bg-black transition-all duration-200"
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

export default ResourceEdit;