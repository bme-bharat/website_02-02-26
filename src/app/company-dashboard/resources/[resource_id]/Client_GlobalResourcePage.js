'use client'

import React, { useState, useEffect, useContext, useRef, useLayoutEffect } from 'react';
import { FaComment, FaShareAlt, FaEdit, FaImages, FaTrash, FaFilePdf, FaFileWord, FaFileExcel, FaTimes, FaCloudUploadAlt, FaPencilAlt, FaFileAlt } from 'react-icons/fa';
import { FacebookShareButton, TwitterShareButton, LinkedinShareButton, FacebookIcon, TwitterIcon, LinkedinIcon, WhatsappShareButton, WhatsappIcon } from 'next-share';
import { toast } from 'react-toastify';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { FiFileText } from 'react-icons/fi';
import { formatDate } from '@/app/utils/formatDate';
import RichTextDisplay from '@/app/components/textEditor/RichTextDisplay';
import ImageZoomModal from '@/app/utils/ImageZoomModal';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import RichTextEditor from '@/app/components/textEditor/RichTextEditor';
import axios from 'axios';
import apiClient from '@/app/utils/apiClient';
import LoaderButton from '@/app/components/LoaderButton';
import compressImage from '@/app/components/ImageCompressor';
import { FaFileCsv, FaFilePowerpoint, FaFileVideo } from 'react-icons/fa6';
import { v4 as uuidv4 } from 'uuid';

const Client_GlobalResourcePage = ({ resource, post, post_image_url, author_image_url, noPostsFound }) => {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const user_id = user?.user_id || user?.company_id;
  const user_type = user?.user_type

  // setting default image 

 


  const navigateToUserDetails = (user_id, user_type_commentor) => {
    if (user_type) {
      if (user_type === 'users') {
        const path = user_type_commentor === 'company'
          ? `/user-dashboard/company/${user_id}`
          : `/user-dashboard/users/${user_id}`;
        return router.push(path)
      } else if (user_type === 'company') {
        const path = user_type_commentor === 'company'
          ? `/company-dashboard/company/${user_id}`
          : `/company-dashboard/users/${user_id}`;
        return router.push(path)
      } else {
        const path = user_type_commentor === 'company'
          ? `/admin-dashboard/company/${user_id}`
          : `/admin-dashboard/users/${user_id}`;
        return router.push(path)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };



    const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);

  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [postData, setPostData] = useState({
    title: '',
    body: '',
    conclusion: '',
  });
  const [isLoading, setIsLoading] = useState(false);
 const [selectedFile, setSelectedFile] = useState(null);
    const [selectedFileType, setSelectedFileType] = useState('');
    const [fileKey1, setFileKey1] = useState("");
    const [thumbnailFileKey, setThumbnailFileKey] = useState("");
    const [fileMetadata, setFileMetadata] = useState("");
    const [isFileRemoved, setIsFileRemoved] = useState(false);
    const [imageUrl, setImageUrl] = useState('');

    const [isFetchLoading, setIsFetchLoading] = useState(false);

    const [isCompressing, setIsCompressing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const [resourceFormData, setResourceFormData] = useState({
        title: '',
        body: ''
    });


        const[resourceId,setForumId]=useState('')
    const handleEditForum = async (item) => {
      await fetchResourceData(item.resource_id); // fetch post data to prefill modal
      setForumId(item.resource_id);          // store forum_id in state
      setIsModalOpen1(true);               // open modal
    };
   const fetchResourceData = async (resourceId) => {
        setIsFetchLoading(true);
        try {
            const response = await apiClient.post("/getResourcePost", {
                command: "getResourcePost",
                resource_id: resourceId,
                user_id: user_id,
            });

            let resource = response.data.response[0] || {};
            if (resource.length === 0) {
                setResourceFormData({
                    title: '',
                    body: ''
                });
            } else {
                setResourceFormData({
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
                        setFileKey1(resource?.fileKey);
                    }
                } catch (error) {
                    console.error("Error getting signed URL for post:", error);
                }
            }
            if (resource?.thumbnail_fileKey) {
                setThumbnailFileKey(resource?.thumbnail_fileKey);
            }
            if (resource?.extraData) {
                setFileMetadata(resource?.extraData);
            }
        } catch (error) {
            console.error("Error fetching posts", error);
        } finally {
            setIsFetchLoading(false);
        }
    };

    useEffect(() => {
        fetchResourceData(resourceId);
    }, [resourceId]);

        const handleFileSelection = async (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        if (selectedFile.type === "image/gif") {
  toast.error("GIF files are not allowed.");
  event.target.value = "";
  return;
}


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
                    setSelectedFile(null);
                } else {
                    setSelectedFile(selectedFile);
                    setSelectedFileType(selectedFile.type);
                }
            };

            videoElement.onerror = () => {
                toast.error("Invalid video file.");
                setSelectedFile(null);
            };

            videoElement.src = URL.createObjectURL(selectedFile);
        }

        setSelectedFile(selectedFile);
        setSelectedFileType(selectedFile.type);
        setIsFileRemoved(false);
    };

    const compressSelectedFile = async (originalFile, type) => {
        if (type.startsWith("image/")) {
            setIsCompressing(true);
            try {
                const compressedFile = await compressImage(originalFile);
                return compressedFile;
            } catch (error) {
                console.error("Image compression failed:", error);
                toast.error("Failed to compress image.");
                return null;
            } finally {
                setIsCompressing(false);
            }
        }
        return originalFile;
    };

    const createVideoThumbnail = (videoFile) => {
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

    const getMediaProperties = (file) => {
        return new Promise((resolve) => {
            console.log("getMediaProperties called for:", file);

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
                resolve(data);
            }
        });
    };

    const uploadFileToServer = async (uploadFile, uploadFileType) => {
        if (!uploadFile) return null;

        if (fileKey1) {
            await deleteS3File(fileKey1)
        }
        if (thumbnailFileKey) {
            await deleteS3File(thumbnailFileKey)
        }
        if (fileMetadata) {
            setFileMetadata([])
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
            setSelectedFile(null);
            return;
        }
        // get media data for fileMetadata
        const mediaProperties = await getMediaProperties(uploadFile);

        if (isVideo) {
            setIsUploading(true);
            const uuid = uuidv4();

            const videoFileKey = "web-" + uuid + "." + uploadFileType.split("/")[1]
            try {
                // Step 1: Getting preSigned url for video
                const res = await apiClient.post("/uploadFileToS3", {
                    command: "uploadFileToS3",
                    fileKey: videoFileKey,
                    headers: {
                        "Content-Type": uploadFileType,
                        "Content-Length": uploadFile.size,
                    },
                });

                if (res.data.status === "success") {
                    let finalVideoFileKey = res.data.fileKey;
                    let videoUrl = res.data.url;

                    // uploading video to s3
                    const putResponse = await axios.put(videoUrl, uploadFile, {
                        headers: { "Content-Type": uploadFileType },
                    });

                    if (putResponse.status === 200) {
                        let finalThumbnailFileKey;

                        if (isVideo) {
                            const thumbnailBlob = await createVideoThumbnail(uploadFile);
                            if (thumbnailBlob) {
                                const thumbnailRes = await apiClient.post("/uploadFileToS3", {
                                    command: "uploadFileToS3",
                                    fileKey: "thumbnail-" + finalVideoFileKey,
                                    headers: {
                                        "Content-Type": "image/jpeg",
                                        "Content-Length": thumbnailBlob.size,
                                    },
                                });
                                if (thumbnailRes.data.status === "success") {
                                    finalThumbnailFileKey = thumbnailRes.data.fileKey;
                                    let thumbnailUrl = thumbnailRes.data.url;

                                    await axios.put(thumbnailUrl, thumbnailBlob, {
                                        headers: { "Content-Type": "image/jpeg" },
                                    });
                                }
                            }
                        }

                        return {
                            fileKey: finalVideoFileKey,
                            thumbnail_fileKey: finalThumbnailFileKey,
                            extraData: mediaProperties

                        };
                    }
                } else {
                    toast.error(res.data.errorMessage);
                }
            } catch (error) {
              console.log(error)
                toast.error("An error occurred during file upload.");
            } finally {
                setIsUploading(false);
            }
        } else {
            setIsUploading(true);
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
                            extraData: mediaProperties
                        };
                    }
                } else {
                    toast.error(res.data.errorMessage);
                }
            } catch (error) {
                toast.error("An error occurred during file upload.");
            } finally {
                setIsUploading(false);
            }
        }

        return null;
    };

    const deleteS3File = async (key) => {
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

    const handleResourceDeletion = async () => {
        const confirmDelete = window.confirm("Are you sure you want to delete this post?");
        if (confirmDelete) {
            try {
                const response = await apiClient.post('/deleteResourcePost', {
                    command: "deleteResourcePost",
                    user_id: user_id,
                    resource_id: resourceId,
                });

                if (fileKey1) {
                    await apiClient.post("/deleteFileFromS3", {
                        command: "deleteFileFromS3",
                        key: fileKey1,
                    });
                }
                if (thumbnailFileKey) {
                    await apiClient.post("/deleteFileFromS3", {
                        command: "deleteFileFromS3",
                        key: thumbnailFileKey,
                    });
                }

                if (response.data.status === 'success') {
                    toast.success("The resource post has been successfully deleted.");
                        setIsModalOpen1(false)
           await fetchPosts(true);
                } else {
                    toast.error(response.data.status_message);
                }
            } catch (error) {
                toast.error("Error deleting post");
            }
        }
    };

    const handleResourceUpdate = async (event) => {
        event.preventDefault();
        setIsLoading(true);

        if (!resourceFormData.title?.trim()) {
            toast.error("Resource title is required");
            return setIsLoading(false);
        }

        if (isHtmlContentEmpty(resourceFormData.body)) {
            toast.error("Resource description is required");
            return setIsLoading(false);
        }

        try {
            let finalFile = selectedFile;
            let finalFileType = selectedFileType;
            let uploadedFileData = {
                fileKey: fileKey1 || '',
                thumbnail_fileKey: thumbnailFileKey || '',
                extraData: fileMetadata || []
            };

            if (selectedFile) {
                finalFile = await compressSelectedFile(selectedFile, selectedFileType);
                if (!finalFile) return;
                finalFileType = finalFile.type;

                uploadedFileData = await uploadFileToServer(finalFile, finalFileType);
                if (!uploadedFileData) {
                    toast.error("File upload failed.");
                    return;
                }
            } else if (!selectedFile && isFileRemoved) {
                await deleteS3File(uploadedFileData?.fileKey);
                await deleteS3File(uploadedFileData?.thumbnail_fileKey);
                uploadedFileData.fileKey = "";
                uploadedFileData.thumbnail_fileKey = "";
                uploadedFileData.extraData = []
            }

            const resourcePayload = {
                command: 'updateResourcePost',
                user_id: user_id,
                resource_id: resourceId,
                title: resourceFormData.title.trim(),
                resource_body: resourceFormData.body.trim(),
                fileKey: uploadedFileData?.fileKey,
                extraData: uploadedFileData?.extraData || [],
                thumbnail_fileKey: uploadedFileData?.thumbnail_fileKey
            };

            const res = await apiClient.post('/updateResourcePost', resourcePayload);

            if (res.data.status === 'success') {
                toast.success(res.data.status_message);
                setIsModalOpen1(false)
        window.location.reload()
            } else {
                toast.error(res.data.message || res.data.errorMessage);
            }
        } catch (error) {
            console.error('Error in handleResourceUpdate:', error.message);
            toast.error('An error occurred while updating the post.');
        } finally {
            setIsLoading(false);
        }
    };

    const removeSelectedFile = async () => {
        setSelectedFile(null);
        setIsFileRemoved(true);
        setImageUrl('');
        const fileInput1 = document.getElementById('file-upload');
        if (fileInput1) fileInput1.value = '';
    };

    const handleCancelAction = () => {
        let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ");
        if (confirm) {
            router.back();
        }
    };


 


  const handleFileChange = async (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    if (selectedFile.type === "image/gif") {
  toast.error("GIF files are not allowed.");
  event.target.value = "";
  return;
}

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

  };

  const isHtmlContentEmpty = (html) => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    return temp.textContent.trim() === "";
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

  const [isModalOpenPost, setIsModalOpen] = useState(false);
  const [isModalOpen1, setIsModalOpen1] = useState(false);
  const handleUploadFile = async (uploadFile, uploadFileType) => {
    if (!uploadFile) return null;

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

          // uploading video to s3 (video uploaded)
          const putResponse = await axios.put(videoUrl, uploadFile, {
            headers: { "Content-Type": uploadFileType },
          });

          if (putResponse.status === 200) {
            let thumbnailFileKey

            if (isVideo) {
              // Extract thumbnail for video using below function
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

  const handlePostSubmission = async (event) => {
    event.preventDefault(); // Prevent default form submission

    setLoading(true)

    let finalFile = file;
    let finalFileType = fileType;

    if (!postData.title?.trim()) {
      toast.error("Resource title is required")
      return setLoading(false)
    }

    if (isHtmlContentEmpty(postData.body)) {
      toast.error("Resource description is required");
      return setLoading(false);
    }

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
        command: 'postInResources',
        user_id: user_id,
        title: postData.title?.trim(),
        resource_body: postData.body?.trim(),
        extraData: uploadedFileKey?.extraData || [],
        fileKey: uploadedFileKey?.fileKey,
        thumbnail_fileKey: uploadedFileKey?.thumbnail_fileKey,
      };

      const res = await apiClient.post(
        '/postInResources',
        postPayload
      );
      if (res.data.status === "success") {
        toast.success("The resource post has been successfully created.");
                    setIsModalOpen(false);
                      setPostData({ body: "", title: "" });
    setFile(null);
    setFileType("");
    setFileKey(null);
    document.getElementById("file-upload").value = "";
                await fetchPosts(true);
      } else {
        toast.error(res.data.message || res.data.errorMessage);
      }
    } catch (error) {
      console.error('Error in handlePostSubmission:', error.message);
      toast.error('An error occurred while submitting the post.'); // General error toast
    } finally {
      setLoading(false)
    }
  };

  const clearImage = () => {
    setFile(null)
    setFileKey(null);
    const fileInput1 = document.getElementById('file-upload');
    if (fileInput1) fileInput1.value = '';
  };

  const handleCancel = () => {
    let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ")
    if (confirm) {
      router.back()
    }
  }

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

  const handleEditresource = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/resources//my-resource-list/${user.user_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/resources//my-resource-list/${user.company_id}`)
      } else {
        return router.push(`/admin-dashboard/resources//my-resource-list/${user.user_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  }

  const navigateToresourcePost = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/resources/post`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/resources/post`)
      } else {
        return router.push(`/admin-dashboard/resources/post`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };
 const handleCloseModal = () => {
  setIsModalOpen(false);
  // ✅ Reset form state when closing
  setPostData({ body: "", conclusion: "" });
  setFile(null);
  setFileType("");
  setFileKey(null);
  const fileInput = document.getElementById("file-upload");
  if (fileInput) fileInput.value = "";
};
  const navigateToresourceDetails = (resource_id) => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/resources/${resource_id}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/resources/${resource_id}`)
      } else {
        return router.push(`/admin-dashboard/resources/${resource_id}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const navigateToresourceNewPost = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/resources/post`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/resources/post`)
      } else {
        return router.push(`/admin-dashboard/resources/post`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const handleNavigateToHome = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/`)
      } else {
        return router.push(`/admin-dashboard/`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  // modal thing
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  useLayoutEffect(() => {
    if (isModalOpen) {
      // Save the current scroll position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Restore the scroll position
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
  }, [isModalOpen]);
      const openModal = (imageUrl, fileKey) => {
        if (!imageUrl || !fileKey) {
            return
        }
    setModalImage(imageUrl); // or any image URL you want to preview
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };

  // Render individual post
  const RenderPostItem = ({ item, index }) => {
    const videoRef = useRef(null);
    const fileKey = item?.fileKey || null;

    // Define the extensions for video, image, and other types
    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
    const imageExtensions = ['.jpg', '.jpeg', '.png',  '.bmp', '.svg', '.webp'];
    const documentExtensions = ['.pdf', '.msword', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.csv', '.vnd.openxmlformats-officedocument.presentationml.presentation', '.vnd.ms-excel', '.plain'];

    const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey?.endsWith(ext));
    const isImage = item.fileKey && imageExtensions.some(ext => item.fileKey?.endsWith(ext));
    const isDocument = item.fileKey && documentExtensions.some(ext => item.fileKey?.endsWith(ext));
    const postUrl = `${window.location.origin}/Resource/${item.resource_id}`;

    const getFileIcon = () => {
      if (fileKey?.endsWith(".pdf")) return <FaFilePdf className="text-red-600 w-6 h-6" />;
      if (fileKey?.endsWith(".doc") || fileKey?.endsWith(".docx") || fileKey?.endsWith(".msword"))
        return <FaFileWord className="text-blue-600 w-6 h-6" />;
      if (fileKey?.endsWith(".xls") || fileKey?.endsWith(".xlsx"))
        return <FaFileExcel className="text-green-600 w-6 h-6" />;
      return <FiFileText className="text-text_grey w-6 h-6" />;
    };

    //  read more //
    // Read more functionality
    const [isExpanded, setIsExpanded] = useState(false);
    const toggleExpand = () => setIsExpanded(!isExpanded);

    // read more functionality for rich text
    const wordLimit = 50;
    const words = item?.resource_body?.split(" ") || [];
    const shouldTruncate = words.length > wordLimit;
    const truncatedContent = words.slice(0, wordLimit).join(" ") + "...";

    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            const video = videoRef.current;
            if (video) {
              video.muted = true;
              video.play().catch(error => console.error("Video play failed:", error));
            }
          } else {
            const video = videoRef.current;
            if (video) {
              video.pause();
            }
          }
        },
        { threshold: 0.5 }
      );

      if (videoRef.current) {
        observer.observe(videoRef.current);
      }

      return () => {
        if (videoRef.current) {
          observer.unobserve(videoRef.current);
        }
      };
    }, []);


    const urlPattern = /https?:\/\/[^\s]+/;

    return (
      <div
        className="w-full flex flex-col bg-[#f5f5f5] rounded-lg shadow-md mb-6"
      >
        <div className="flex p-4 pb-1 border-b h-[60px]">
          {/* <img
            src={author_image_url || setDefaultImage(item?.user_type, item?.author_gender, item?.author_fileKey)}
            alt="Author image"
            onClick={() => navigateToUserDetails(item?.user_id, item?.user_type)}
            className="w-10 h-10 rounded-full object-cover"
          /> */}
          <div className="flex justify-center items-center">
            <UserProfileImage fileKey={item.author_fileKey} imageUrl={author_image_url} name={item.author} size={40} />
          </div>
          <div className="ml-4 flex-1">
            <div className="flex justify-between">
              <div className="inline-flex flex-col justify-start mb-2 cursor-pointer">
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateToUserDetails(item?.user_id, item?.user_type);
                  }}
                  className="font-bold text-base"
                >{item?.author}
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateToUserDetails(item?.user_id, item?.user_type);
                  }}
                  className="text-sm text-text_grey -mt-1"
                >
                  {item?.author_category}
                </span>
              </div>
              <div>
                <div className="flex space-x-1 items-end justify-end">
                  {item.user_id === user_id && (
                    <button
                      className=" "
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditForum(item);
                      }}
                    >
                      <FaEdit className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="text-sm text-text_grey">{formatDate(item.posted_on)}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 pt-2">

          <p style={{ whiteSpace: "pre-wrap" }} className="font-bold text-h1">
            {item.title}
          </p>


          <div className="mb-4">
            {!isExpanded && shouldTruncate ? (
              <>
                <RichTextDisplay content={truncatedContent} />
                <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                  Read more
                </span>
              </>
            ) : (
              <>
                <RichTextDisplay content={item.resource_body} />
                {/* {shouldTruncate && (
                  <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                    Read less
                  </span>
                )} */}
              </>
            )}
          </div>

          {isVideo ? (
            <video
              ref={videoRef}
              src={post_image_url}
              alt={item.title}
              className="w-full  h-auto object-contain mb-3 sm:max-h-[400px]"
              controls
              controlsList="nodownload"
              muted
            />
          ) : isImage ? (
            <img
              src={post_image_url}
              alt={item.title}
                 onClick={() => openModal(post_image_url,item.fileKey)}
              onContextMenu={(e) => e.preventDefault()}
              className="w-full h-auto object-contain sm:max-h-[400px]"
            />
          ) : isDocument ? (
            <div className="border rounded-lg p-4 shadow-md flex flex-col w-fit max-w-sm gap-5 items-center justify-between mx-auto">
              <div className="flex items-center space-x-3 max-w-sm">

                <span className="text-h1 font-medium break-words whitespace-normal text-center flex gap-1">
                  {getFileIcon()}{item.title}
                </span>
              </div>
              <div className="space-x-3">
                <a
                  href={post_image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="custom-btn"
                >
                  View
                </a>
                <a href={post_image_url} download className="custom-btn">
                  Download
                </a>
              </div>
            </div>

          ) : null}
        </div>


        <div className="p-4">

          <div className="flex flex-col sm:flex-row justify-end items-center mt-4">
            <div className="hidden sm:flex space-y-3 sm:space-y-0 sm:space-x-4 items-center justify-center sm:ml-4 mt-3 sm:mt-0">
              <div className="flex space-x-2 items-center justify-center">
                <FaShareAlt
                  onClick={() => {
                    const postUrl = `${window.location.origin}/Resource/${item.resource_id}`;
                    navigator.clipboard.writeText(postUrl).then(() => {
                      toast.info("Link copied to clipboard!"); // Or use a toast notification
                    }).catch((error) => {
                      console.error("Failed to copy link: ", error);
                    });
                  }}
                  className="text-text_grey cursor-pointer w-5 h-5"
                />
                       <LinkedinShareButton url={postUrl} title={item.title}>
                  <LinkedinIcon size={22} round />
                </LinkedinShareButton>
                <FacebookShareButton url={postUrl} quote={item.title}>
                  <FacebookIcon size={22} round />
                </FacebookShareButton>
                <WhatsappShareButton url={postUrl} title={item?.title}>
                  <WhatsappIcon size={22} round />
                </WhatsappShareButton>
                <TwitterShareButton url={postUrl} title={item.title}>
                  <TwitterIcon size={22} round />
                </TwitterShareButton>
         
              </div>
            </div>
          </div>
        </div>


        <div className="flex sm:hidden pb-3 space-y-3 sm:space-y-0 sm:space-x-4 items-center justify-center sm:ml-4 mt-3 sm:mt-0">
          <div className="flex space-x-2 items-center justify-center">
            <FaShareAlt
              onClick={() => {
                const postUrl = `${window.location.origin}/Resource/${item.resource_id}`;
                navigator.clipboard.writeText(postUrl).then(() => {
                  toast.info("Link copied to clipboard!"); // Or use a toast notification
                }).catch((error) => {
                  console.error("Failed to copy link: ", error);
                });
              }}
              className="text-text_grey cursor-pointer w-5 h-5"
            />
                    <LinkedinShareButton url={postUrl} title={item.title}>
              <LinkedinIcon size={22} round />
            </LinkedinShareButton>
            <FacebookShareButton url={postUrl} quote={item.title}>
              <FacebookIcon size={22} round />
            </FacebookShareButton>
            <WhatsappShareButton url={postUrl} title={item?.title}>
              <WhatsappIcon size={22} round />
            </WhatsappShareButton>
            <TwitterShareButton url={postUrl} title={item.title}>
              <TwitterIcon size={22} round />
            </TwitterShareButton>
    
          </div>
        </div>
      </div>
    );
  };


  const postUrl = `${window.location.origin}/Resource/${post?.resource_id}`;

  return (
    <>
      <div className="w-full flex flex-col sm:flex-row justify-center bg-bme_grey min-h-screen">

        {/*right side search and post */}
        <div className="w-full md:w-2/12 bg-bme_white rounded-lg mt-3 mb-6 border border-gray-300 p-3 h-screen sticky top-32 space-y-6 hidden lg:block">

          <div className="flex flex-col justify-between items-center mb-6 ">

            {/* right side: Post Textbox and Import Media Button */}
            <div  className="flex flex-col items-end justify-end m-0 space-x-2 md:space-x-4 w-full max-w-md p-0">
              <textarea
                className="w-full p-3 mt-4 text-base border border-gray-300 rounded-lg bme-input focus:outline-none focus:ring-2 focus:ring-bme_blue "
                placeholder="Write your post here..."
                rows="2"
              />
              <div className="flex items-center justify-center space-x-2 mt-3">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center   justify-center px-2 py-2 bg-bme_blue text-white rounded-lg  focus:outline-none transition-all"
                >
                  Import  <FaImages className="font-bold ml-1" style={{ fill: 'white' }} />
                </button>

                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center justify-center px-3 py-2 bg-bme_blue text-white rounded-3xl focus:outline-none transition-all"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>
{/* Share a Post Button (Mobile only, full width, centered) */}
<div className="w-full flex justify-center mt-4 md:hidden">
  <button
    onClick={() => setIsModalOpen(true)} // <-- Opens your modal
    className="w-full max-w-xs px-6 py-3 rounded-lg bg-bme_blue text-white font-semibold shadow-md hover:bg-bme_blue/90 transition"
  >
    Share a Post
  </button>
</div>


        {/*1 Main Content: Post Details */}
        <div className="w-full sm:w-7/12 p-3 md:p-2 md:pt-0 space-y-3">

          <div className="text-center md:hidden">
            {!user_id && (
              <>
                <img
                  src={'/assets/images/logo-removebg-preview.png'}
                  alt="Logo"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleNavigateToHome()
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  className="mx-auto mb-2 h-[100px] w-auto"
                />

                <h2 className="text-h1 font-semibold mt-4">New to BME Bharat?</h2>
                <p className="mb-4">Sign up to participate in the discussion.</p>

              </>
            )}
            <hr className='mt-4'></hr>
          </div>


          {!noPostsFound && post?.map((item) => (
            <RenderPostItem key={item?.resource_id} item={item} />
          ))}
          {noPostsFound && (
            <div className='flex flex-col justify-center items-center md:h-[85vh] h-[40vh]'>
              <div className="text-center py-3 text-text_grey">This resource was removed by the author</div>
              <button className="w-fit custom-btn" onClick={() => navigateToresourceNewPost()}>Create resource</button></div>

          )}
        </div>

        {/* Sidebar (only visible on larger screens) */}
        <div className="w-full md:w-3/12 bg-bme_white mt-3 mb-6 rounded-lg border border-gray-300 p-6 hidden sm:block h-screen sticky top-32">
          <div className="relative">

            <div className="text-center hidden md:block">
              {!user_id && (
                <>
                  <img
                    src={'/assets/images/logo-removebg-preview.png'}
                    alt="Logo"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleNavigateToHome()
                    }}
                    onContextMenu={(e) => e.preventDefault()}
                    className="mx-auto mb-2 h-[100px] w-auto"
                  />

                  <h2 className="text-h1 font-semibold mt-4">New to BME Bharat?</h2>
                  <p className="mb-4">Sign up to participate in the discussion.</p>
                  <button className="w-fit py-2 px-4 bg-bme_blue text-white rounded-lg" onClick={() => router.push('/login')}>Sign-in</button>
                  <button className="w-fit ml-2 py-2 px-4 border border-bme_blue bg-bme_blue text-white rounded-lg" onClick={() => router.push('/profile-type')}>Sign Up</button>
                </>
              )}
              <hr className='mt-4'></hr>
            </div>

            <h2 className="text-h1 font-semibold my-4">Resources ℹ️</h2>

            {/* Scrollable content */}
            <div className="space-y-4 max-h-[70vh] pb-8 overflow-auto scrollbar-hide pr-2">
              {resource?.map((item, index) => (
                <div
                  key={`${item.resource_id}-${index}`}
                  onClick={() => navigateToresourceDetails(item.resource_id)}
                  className="bg-bme_white p-4 rounded-lg border shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                >
                  <div className="font-semibold text-base text-text_grey">
                    {item.title?.slice(0, 85)}{" "}
                    {item.title?.length > 85 && ".."}
                  </div>
                  <RichTextDisplay
                    content={
                      item.resource_body
                    }
                    limit={25}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {isModalOpen && post_image_url && (
          <ImageZoomModal
            imageUrl={modalImage}
            isOpen={isModalOpen}
            onClose={closeModal}
            defaultImage={'/assets/images/product-defaultImage.webp'}
          />
        )}

        {isModalOpenPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-2 sm:px-4">
         <div className="relative w-full sm:w-full md:w-11/12 lg:w-10/12 xl:w-9/12 2xl:w-3/4 max-h-[98vh] h-[98vh] bg-white rounded-2xl shadow-xl overflow-y-auto">
                  <div className="sticky top-0 z-50 flex justify-end p-4 bg-white/80 backdrop-blur-sm">
              <button
                type="button"
                onClick={handleCloseModal}
                className="absolute top-4 right-4 text-gray-500 hover:text-red-500 bg-white/80 hover:bg-white p-2 rounded-full shadow-md transition-all duration-200 z-50"
              >
                <FaTimes size={20} />
              </button>
        </div>
           
              <div className="w-full bg-bme_white rounded-xl p-4 sm:p-6 md:p-6 lg:p-8 flex flex-col">
        
                  <h1 className="text-2xl md:text-2xl font-bold text-bme_blue mb-6">Share a Resource</h1>
                  <hr className="-mt-4 mb-6 border-gray-300" />
        
                  <form onSubmit={handlePostSubmission}>
                    {/* Title */}
                    <div className="mb-6">
                      <label htmlFor="title" className="block mb-3 font-medium text-bme_blue">
                        Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="title"
                        type="text"
                        value={postData.title}
                        onChange={(e) => setPostData({ ...postData, title: e.target.value })}
                        placeholder="Enter title"
                        className="w-full px-4 py-3 border bme-input border-gray-300 rounded-lg focus:ring-2 focus:ring-bme_blue focus:border-blue-500 transition-all duration-200"
                      />
                    </div>
        
                    {/* Description */}
                    <div className="mb-6">
                      <label htmlFor="body" className="block mb-3 font-medium text-bme_blue">
                        Description <span className="text-red-500">*</span>
                      </label>
                      <RichTextEditor
                        initialContent={postData.body}
                        onChange={(content) => setPostData({ ...postData, body: content })}
                      />
                    </div>
        
                    {/* File Upload */}
                    <div className="mb-6">
                      <label className="block mb-3 font-medium text-bme_blue">Upload File (Optional)</label>
        
                      <input
                        id="file-upload"
                        type="file"
                        accept="
              application/pdf,
              application/msword,
              application/vnd.openxmlformats-officedocument.wordprocessingml.document,
              application/vnd.ms-excel,
              application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,
              application/vnd.ms-powerpoint,
              application/vnd.openxmlformats-officedocument.presentationml.presentation,
              text/plain,
              text/csv,
              application/rtf
              "
                        onChange={handleFileChange}
                        className="hidden"
                      />
        
                      {!file ? (
                        <div
                          className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200 cursor-pointer"
                          onClick={() => document.getElementById("file-upload").click()}
                        >
                          <FaCloudUploadAlt className="text-4xl text-blue-500 mx-auto" />
                          <p className="text-bme_blue mt-2">Click to upload or drag and drop</p>
                        </div>
                      ) : (
                        <div className="relative group">
                          {file.type.startsWith("image/") ? (
                            <div className="relative rounded-lg overflow-hidden bme-card-border">
                              <img
                                src={URL.createObjectURL(file)}
                                alt="Selected File"
                                className="w-full h-auto max-h-96 object-contain"
                                onContextMenu={(e) => e.preventDefault()}
                              />
                              <div className="absolute top-1 right-1 flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => document.getElementById("file-upload").click()}
                                  className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-sm transition-all duration-200"
                                >
                                  <FaPencilAlt />
                                </button>
                              </div>
                            </div>
                          ) : file.type.startsWith("video/") ? (
                            <div className="relative rounded-lg overflow-hidden bme-card-border">
                              <video
                                controls
                                className="w-full h-auto max-h-96 object-contain bg-bme_white"
                              >
                                <source src={URL.createObjectURL(file)} type={file.type} />
                                Your browser does not support the video tag.
                              </video>
                              <div className="absolute top-1 right-1 flex items-center justify-center">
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
                            <div className="relative rounded-lg bme-card-border p-4 bg-gray-50">
                              <p className="font-medium text-bme_blue truncate">{file.name}</p>
                              <p className="text-sm text-bme_blue">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                            </div>
                          )}
        
                          <button
                            type="button"
                            onClick={clearImage}
                            className="mt-3 text-sm text-red-600 hover:text-red-800 flex items-center justify-center gap-1"
                          >
                            <FaTrash className="text-xs" /> Remove File
                          </button>
                        </div>
                      )}
                    </div>
        
                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 mt-8">
                      <button
                        type="submit"
                        disabled={loading || compressing || uploading}
                        className="flex-1 py-3 px-6 rounded-lg font-medium flex items-center justify-center custom-btn transition-all duration-200"
                      >
                        {(compressing || uploading || loading) && <LoaderButton />}
                        {compressing ? "Compressing..." : uploading ? "Uploading..." : loading ? "Posting..." : "Post"}
                      </button>
        
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={loading}
                        className="flex-1 py-3 px-6 border border-gray-300 rounded-lg font-medium text-bme_blue hover:bg-gray-50 transition-all duration-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
              
              </div>
        
              <CustomToastContainer />
            </div>
          </div>
        )}
        
        
        
        
        
        {isModalOpen1 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-2 sm:px-4">
         <div className="relative w-full sm:w-full md:w-11/12 lg:w-10/12 xl:w-9/12 2xl:w-3/4 max-h-[98vh] h-[98vh] bg-white rounded-2xl shadow-xl overflow-y-auto">
                 <div className="sticky top-0 z-50 flex justify-end p-4 bg-white/80 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setIsModalOpen1(false)}
                  className="text-gray-500 hover:text-red-500 bg-white hover:bg-gray-100 p-2 rounded-full shadow-md transition-all duration-200"
                >
                  <FaTimes size={20} />
                </button>
              </div>
        
        
              <div className="w-full bg-bme_white rounded-xl p-4 sm:p-6 md:p-6 lg:p-8 flex flex-col">
                        <h1 className="text-2xl md:text-2xl font-bold text-bme_blue mb-6">Edit resource</h1>
                        <hr className="-mt-4 mb-6 border-gray-300" />
                        <form onSubmit={handleResourceUpdate}>
                            {/* Title Field */}
                            <div className="mb-6">
                                <label htmlFor="title" className="block mb-3 font-medium text-bme_blue">
                                    Title <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="title"
                                    type="text"
                                    value={resourceFormData.title}
                                    onChange={(e) => setResourceFormData({ ...resourceFormData, title: e.target.value })}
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
                                    initialContent={resourceFormData.body}
                                    onChange={(content) => setResourceFormData({ ...resourceFormData, body: content })}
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
                                    accept="
              application/pdf,
              application/msword,
              application/vnd.openxmlformats-officedocument.wordprocessingml.document,
              application/vnd.ms-excel,
              application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,
              application/vnd.ms-powerpoint,
              application/vnd.openxmlformats-officedocument.presentationml.presentation,
              text/plain,
              text/csv,
              application/rtf
              "
                                    onChange={handleFileSelection}
                                    className="hidden"
                                />
        
                                {!selectedFile && imageUrl ? (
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
                                        ) : imageUrl.match(/\.(jpg|jpeg|png|gif|svg|webp)(\?.*)?$/i) && fileKey1? (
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
                                                            <p className="mt-3 font-medium text-bme_blue truncate max-w-xs">{resourceFormData?.title || "title"}</p>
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
                                            onClick={removeSelectedFile}
                                            className="mt-3 text-sm text-red-600 hover:text-red-800 flex items-center justify-center gap-1 transition-colors duration-200"
                                        >
                                            <FaTrash className="text-xs" /> Remove file
                                        </button>
                                    </div>
                                ) : !selectedFile ? (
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
                                        {selectedFile.type?.startsWith("image/") ? (
                                            <div className="relative rounded-lg overflow-hidden bme-card-border">
                                                <img
                                                    src={URL.createObjectURL(selectedFile)}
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
                                        ) : selectedFile.type?.startsWith("video/") ? (
                                            <div className="relative rounded-lg overflow-hidden bme-card-border">
                                                <video
                                                    controls
                                                    className="w-full h-auto max-h-96 object-contain bg-bme_white"
                                                >
                                                    <source src={URL.createObjectURL(selectedFile)} type={selectedFile.type} />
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
                                                    {getFileIcon(selectedFile.type)}
                                                    <p className="mt-3 font-medium text-bme_blue truncate max-w-xs">{selectedFile.name}</p>
                                                    <p className="text-sm text-bme_blue">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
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
                                            onClick={removeSelectedFile}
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
                                    disabled={isLoading || isCompressing || isUploading}
                                    className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center custom-btn`}
                                >
                                    {(isCompressing || isUploading || isLoading) && <LoaderButton />}
                                    {isCompressing ? "Compressing..." : isUploading ? "Uploading..." : isLoading ? "Updating..." : "Update Resource"}
                                </button>
        
                                <button
                                    type="button"
                                    onClick={() => handleResourceDeletion()}
                                    disabled={isLoading}
                                    className="flex-1 py-3 px-6 border rounded-lg font-medium text-red-600  transition-all duration-200 flex items-center justify-center gap-2 custom-btn"
                                >
                                    <FaTrash className='fill-red-500' />
                                    Delete post
                                </button>
        
                                <button
                                    type="button"
                                    onClick={handleCancelAction}
                                    disabled={isLoading}
                                    className="flex-1 py-3 px-6 border border-gray-300 rounded-lg font-medium text-bme_blue hover:bg-gray-50 dark:hover:bg-black transition-all duration-200"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
          
        
                    <CustomToastContainer />
                </div>
        
        
              <CustomToastContainer />
            </div>
          </div>
        )}
        <CustomToastContainer />
      </div>
    </>
  );
};


export default Client_GlobalResourcePage;