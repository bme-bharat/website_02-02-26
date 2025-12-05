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
import { FaCloudUploadAlt, FaFileAlt, FaTimes } from 'react-icons/fa';
import compressImage from '@/app/components/ImageCompressor';
import { FiImage, FiVideo } from 'react-icons/fi';
import RichTextEditor from '@/app/components/textEditor/RichTextEditor';
import { v4 as uuidv4 } from 'uuid';

const ModalForumPost = () => {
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

    const user_id = user.user_id || user.company_id

    const [file, setFile] = useState(null);
    const [fileType, setFileType] = useState('');
    const [fileKey, setFileKey] = useState(null);

    const [loading, setLoading] = useState(false);
    const [compressing, setCompressing] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [postData, setPostData] = useState({
        body: '',
        conclusion: '',
    });
  
 

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        const fileType = selectedFile.type;
        const isImage = fileType.startsWith("image");
        const isVideo = fileType.startsWith("video");
        const isDocument =
            fileType === "application/pdf" ||
            fileType === "application/msword" ||
            fileType.startsWith("application/vnd.openxmlformats-officedocument");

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

                // Play button parameters (20% of smallest dimension)
                const playButtonSize = Math.min(width, height) * 0.20;
                const centerX = width / 2;
                const centerY = height / 2;
                const triangleOffset = playButtonSize * 0.03; // 3% offset to left (only for triangle)

                // Draw outer circle (centered)
                ctx.beginPath();
                ctx.arc(centerX, centerY, playButtonSize / 2, 0, 2 * Math.PI);
                ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
                ctx.shadowBlur = 5;
                ctx.shadowOffsetY = 2;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
                ctx.fill();

                // Draw rounded play triangle (shifted left)
                const triangleSize = playButtonSize * 0.4;
                const triangleLeft = centerX - triangleSize / 3 + 2 - triangleOffset; // Shift left
                const triangleRight = centerX + triangleSize * 2 / 3 + 2 - triangleOffset; // Shift left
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

    const handleUploadFile = async (uploadFile, uploadFileType) => {
        if (!uploadFile) return null;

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

                    // uploading video to s3 (video uploaded)
                    const putResponse = await axios.put(videoUrl, uploadFile, {
                        headers: { "Content-Type": uploadFileType },
                    });

                    if (putResponse.status === 200) {
                        let thumbnailFileKey

                        if (isVideo) {
                            const thumbnailBlob = await generateVideoThumbnail(uploadFile);
                            if (thumbnailBlob) {
                                // getting pre-signed url for thumbnail
                                const thumbnailRes = await apiClient.post("/uploadFileToS3", {
                                    command: "uploadFileToS3",
                                    fileKey: "thumbnail-" + videoFileKey, // add prefix thumbnail- to existing video filekey
                                    headers: {
                                        "Content-Type": "image/jpeg",
                                        "Content-Length": thumbnailBlob.size,
                                    },
                                });
                                if (thumbnailRes.data.status === "success") {
                                    thumbnailFileKey = thumbnailRes.data.fileKey;
                                    let thumbnailUrl = thumbnailRes.data.url;

                                    // uploading thumbanil image to s3 (thumbnail also uploaded uploaded)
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

    const isHtmlContentEmpty = (html) => {
        const temp = document.createElement("div");
        temp.innerHTML = html;
        return temp.textContent.trim() === "";
    };

    const getMediaDimensions = (file) => {
        return new Promise((resolve) => {
            if (file.type.startsWith('image/')) {
                const img = new Image();
                img.onload = () => {
                    const aspectRatio = img.width / img.height;
                    resolve({
                        width: img.width,
                        height: img.height,
                        aspectRatio: aspectRatio,
                        type: file.type,
                        fileName: file.name
                    });

                };
                img.src = URL.createObjectURL(file);
            } else if (file.type.startsWith('video/')) {
                const video = document.createElement('video');
                video.onloadedmetadata = () => {
                    const aspectRatio = video.videoWidth / video.videoHeight;
                    resolve({
                        width: video.videoWidth,
                        height: video.videoHeight,
                        aspectRatio: aspectRatio,
                        type: file.type,
                        fileName: file.name
                    });
                    URL.revokeObjectURL(video.src);
                };
                video.src = URL.createObjectURL(file);
            }
        });
    };

    const handlePostSubmission = async (event) => {
        event.preventDefault();
        setLoading(true);

        let finalFile = file;
        let finalFileType = fileType;

        if (isHtmlContentEmpty(postData.body)) {
            toast.error("Description is required");
            return setLoading(false);
        }

        try {
            if (file) {
                finalFile = await compressFile(file, fileType);
                if (!finalFile) return;
                finalFileType = finalFile.type;
            }

            const uploadedFileKey = await handleUploadFile(finalFile, finalFileType);


            const postPayload = {
                command: "postInForum",
                user_id: user_id,
                forum_body: postData.body.trim(),

                fileKey: uploadedFileKey?.fileKey,
                extraData: uploadedFileKey?.extraData || [],
                thumbnail_fileKey: uploadedFileKey?.thumbnail_fileKey
            };
            const res = await apiClient.post("/postInForum", postPayload);
            if (res.data.status === "success") {
                toast.success("The forum post has been uploaded.");
                setTimeout(() => {
                    router.back()
                }, 500);
            } else {
                toast.error(res.data.message || res.data.errorMessage);
            }
        } catch (error) {
            console.error("Error in handlePostSubmission:", error);
            toast.error("An error occurred while submitting the post.");
        } finally {
            setLoading(false);
        }
    };

    const clearImage = () => {
        setFile(null);
        setFileKey(null);
        document.getElementById("file-upload").value = '';
    };

    return (
        <div className="w-full py-6 md:py-10 min-h-screen bg-white mx-auto">
            <div className="max-w-3xl w-[90%] md:w-full mx-auto bg-bme_white rounded-xl shadow-sm p-6 md:p-8">
                <h1 className="text-2xl md:text-2xl font-bold mb-6 text-bme_blue">Share a post</h1>
                <hr className="-mt-4 mb-8 border-gray-300" />

                <form onSubmit={handlePostSubmission}>
                    {/* Description Field */}
                    <div className="mb-6">
                        <label htmlFor="body" className="block mb-3  font-medium text-bme_blue">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <RichTextEditor
                            initialContent={postData.body}
                            onChange={(content) => setPostData({ ...postData, body: content })}
                        />
                        {/* <textarea
              id="body"
              value={postData.body}
              onChange={(e) => setPostData({ ...postData, body: e.target.value })}
              className="w-full px-4 py-3 border bme-input border-gray-300 rounded-lg focus:ring-2 focus:ring-bme_blue focus:border-blue-500 transition-all duration-200"
              placeholder="Share your thoughts, questions, or ideas..."
              rows={6}
            /> */}
                    </div>

                    {/* File Upload Section */}
                    <div className="mb-6">
                        <label className="block mb-3  font-medium text-bme_blue">
                            Add media (Optional)
                        </label>
                        <input
                            id="file-upload"
                            type="file"
                            accept="image/*,video/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        {!file ? (
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200 cursor-pointer">

                                <div
                                    onClick={() => document.getElementById("file-upload").click()}
                                    className="flex flex-col items-center justify-center space-y-3"
                                >
                                    <FaCloudUploadAlt className="text-4xl text-blue-500" />
                                    <p className="">Click to upload or drag and drop</p>
                                    <p className="text-sm">
                                        Supported formats JPG, PNG, WEBP, MP4 (images &lt; 5MB, videos &lt; 10MB)
                                    </p>

                                    <div className="flex space-x-4 mt-2">
                                        <span className="flex items-center text-sm ">
                                            <FiImage className="mr-1" /> Image
                                        </span>
                                        <span className="flex items-center text-sm ">
                                            <FiVideo className="mr-1" /> Video
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="relative group">
                                {file.type.startsWith("image/") ? (
                                    <div className="relative rounded-lg overflow-hidden bme-card-border">
                                        <img
                                            src={URL.createObjectURL(file)}
                                            alt="Selected File"
                                            className="w-full h-auto max-h-96 object-contain"
                                        />
                                        <button
                                            type="button"
                                            onClick={clearImage}
                                            className="absolute top-3 right-3 bg-bme_white/80 hover:bg-bme_white text-red-500 p-2 rounded-full shadow-md transition-all duration-200"
                                        >
                                            <FaTimes />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="relative rounded-lg overflow-hidden bme-card-border">
                                        <video
                                            controls
                                            className="w-full h-auto max-h-96 object-contain bg-bme_white"
                                        >
                                            <source src={URL.createObjectURL(file)} type={file.type} />
                                            Your browser does not support the video tag.
                                        </video>
                                        <button
                                            type="button"
                                            onClick={clearImage}
                                            className="absolute top-3 right-3 bg-bme_white/80 hover:bg-bme_white text-red-500 p-2 rounded-full shadow-md transition-all duration-200"
                                        >
                                            <FaTimes />
                                        </button>
                                    </div>
                                )}
                                <div className="mt-2 text-sm  flex justify-between items-center">
                                    <span className="truncate max-w-xs">
                                        <FaFileAlt className="inline mr-1" />
                                        {file.name}
                                    </span>
                                    <span>
                                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                                    </span>
                                </div>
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
                            {compressing ? "Compressing..." : uploading ? "Uploading..." : loading ? "Posting..." : "Post"}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                const confirmBack = window.confirm("Are you sure you want to go back?");
                                if (confirmBack) {
                                    router.back();
                                }
                            }}

                            className="flex-1 py-3 px-6 border border-gray-300 rounded-lg font-medium  hover:bg-gray-50 dark:hover:bg-black transition-all duration-200"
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



export default ModalForumPost