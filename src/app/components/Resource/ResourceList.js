
'use client'
import React, { useEffect, useState, useContext, useRef } from "react";
import { FaCloudUploadAlt, FaEdit, FaFileAlt, FaImages, FaPencilAlt, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import Loader from "@/app/components/Loader";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import LoaderButton from "@/app/components/LoaderButton";
import SearchComponent from "@/app/utils/searchComponent";
import { RenderPostItem } from "@/app/components/Resource/RenderPostItem";
import { FaFileCsv, FaFileExcel, FaFileImage, FaFileImport, FaFilePdf, FaFilePowerpoint, FaFileVideo, FaFileWord, FaPlus, FaTrash } from "react-icons/fa6";
import RichTextEditor from "../textEditor/RichTextEditor";
import compressImage from '@/app/components/ImageCompressor';
import axios from "axios";
import AdvertisementsComp from "../Advertisement/AdvertisementsComp";
import { v4 as uuidv4 } from 'uuid';
const POSTS_PER_PAGE = 10;

const ResourceList = () => {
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

  const user_id = user.user_id || user.company_id;
  const user_type = user.user_type;
  

  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState(null);
  const [error, setError] = useState(null);
  const [profile, setProfile] = useState(null);


  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [postData, setPostData] = useState({
    title: '',
    body: '',
    conclusion: '',
  });
  const [unMuteAd, setUnMuteAd] = useState(false);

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
           await fetchPosts(true);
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

  const [isModalOpen, setIsModalOpen] = useState(false);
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

  // State management
  const [posts, setPosts] = useState([]);
  const [allPosts, setAllPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const { setIsFetchingMoreContext } = useContext(FetchMoreContext)

  const [isFetching, setIsFetching] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);

  const [imageUrls, setImageUrls] = useState({});
  const [imageUrlsProfile, setImageUrlsProfile] = useState({});
  const [imageUrlsThumbnail, setImageUrlsThumbnail] = useState({});
  const [userProfileImage, setUserProfileImage] = useState('');

  const [searchQuery, setSearchQuery] = useState('')

  const fetchPosts = async (initialLoad = false) => {
    if (isLoading || isFetching) return;
    if (!initialLoad && !hasMorePosts) return;

    // Set loading states
    if (initialLoad) {
      setIsLoading(true);
      setPosts([]);
      setLastEvaluatedKey(null);
      setHasMorePosts(true);
    } else {
      setIsFetching(true);
    }

    try {
      let endpoint, payload;

      const basePayload = {
        limit: POSTS_PER_PAGE,
        lastEvaluatedKey: initialLoad ? null : lastEvaluatedKey,
      };

      endpoint = "/getAllResourcePosts";
      payload = { ...basePayload, command: "getAllResourcePosts" };

      const response = await apiClient.post(endpoint, payload);
      const { data } = response;

      if (data.status === "success") {
        let newPosts = data.response || [];

        // Sort by posted_on date (newest first)
        newPosts.sort((a, b) => new Date(b.posted_on) - new Date(a.posted_on));
        // setAllPosts((prev) => [...prev, ...newPosts]);
        // Update posts
        setPosts(prev => initialLoad ? newPosts : [...prev, ...newPosts]);
        setAllPosts(prev => initialLoad ? newPosts : [...prev, ...newPosts]);

        setHasMorePosts(newPosts?.length === POSTS_PER_PAGE);
        setLastEvaluatedKey(data.lastEvaluatedKey || null);
        if (data.lastEvaluatedKey !== null) {
          setIsFetchingMoreContext(true)
        } else {
          setIsFetchingMoreContext(false)
        }

        // Pre-fetch images for new posts
        await fetchImagesForPosts(newPosts);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
      toast.error("Failed to load posts");
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  };

  // Use this useEffect instead
  useEffect(() => {
    const firstFetchPosts = async () => {
      if (!firstFetch.current) {
        firstFetch.current = true;
        await fetchPosts(true);
        await fetchUserProfileImage();
      }
    };

    firstFetchPosts();
  }, []);

  // Fetch images for posts
  const fetchImagesForPosts = async (posts) => {
    const newImageUrls = {};
    const newImageUrlsProfile = {};
    const newImageUrlsThumbnail = {};

    await Promise.all(
      posts.map(async (post) => {
        
        try {
          // Fetch post image if exists
          if (post.fileKey) {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.fileKey,
            });
            if (res.data) newImageUrls[post.resource_id] = res.data;
          }

          // Fetch thumbnail if exists
          if (post.thumbnail_fileKey) {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.thumbnail_fileKey,
            });
            if (res.data) newImageUrlsThumbnail[post.resource_id] = res.data;
          }

          // Fetch profile image if exists
          if (post.author_fileKey) {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.author_fileKey,
            });
            if (res.data) newImageUrlsProfile[post.resource_id] = res.data;
          }
        } catch (error) {
          console.error("Error fetching images for post:", error);
        }
      })
    );

    // Update state with new images
    setImageUrls(prev => ({ ...prev, ...newImageUrls }));
    setImageUrlsProfile(prev => ({ ...prev, ...newImageUrlsProfile }));
    setImageUrlsThumbnail(prev => ({ ...prev, ...newImageUrlsThumbnail }));
  };

  // Fetch user profile image
  const fetchUserProfileImage = async () => {
    if (user.fileKey) {
      try {
        const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: user.fileKey,
        });
        if (res.data) setUserProfileImage(res.data);
      } catch (error) {
        console.error("Error fetching user profile image:", error);
      }
    }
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

  // Set default image based on user type/gender
  const setDefaultImage = (user_type, gender, fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    if (user_type === "company") {
      return "/assets/images/company-defaultImage.jpg";
    } else if (user_type === "users" && gender === "Male") {
      return "/assets/images/male-defaultImage.jpg";
    } else if (user_type === "users" && gender === "Female") {
      return "/assets/images/female-defaultImage.jpg";
    }
    return "/assets/images/company-defaultImage.jpg";
  };

  const firstFetch = useRef(false)

  useEffect(() => {
    let timeout;
    const handleScroll = () => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (
          !isFetching &&
          hasMorePosts &&
          !searchQuery.trim() &&
          window.innerHeight + document.documentElement.scrollTop + 1000 >=
          document.documentElement.offsetHeight
        ) {
          if (!firstFetch.current) return;
          fetchPosts(false);
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMorePosts, isFetching, fetchPosts]);


useEffect(() => {
  const storedUserId = localStorage.getItem("USER_PROFILE_ID");

  if (!storedUserId) {
    setError("No user profile available");
    return;
  }

  fetchUserProfile(storedUserId);
}, []);

const fetchUserProfile = async (userId) => {
  try {
    const res = await apiClient.post("/getUserProfile", {
      command: "getUserProfile",
      user_id: userId,
    });

    if (res.data.status === "success") {
      setProfile(res.data.response);
    } else {
      setError("No user profile available");
    }
  } catch (err) {
    setError("No user profile available");
  }
};


  const slugify = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  // Navigate to user profile
  const navigateToUserDetails = (item) => {
  const { user_id: profileId, user_type: profileType, author } = item;

  if (!profileId || !profileType) return;

  const slug = slugify(author);

  // 🔥 SAME LOGIC AS USERS / COMPANIES
  localStorage.setItem("USER_PROFILE_ID", profileId);

  if (user_type === 'users') {
    router.push(
      profileType === 'company'
        ? `/user-dashboard/company/${slug}`
        : `/user-dashboard/users/${slug}`
    );
  } else if (user_type === 'company') {
    router.push(
      profileType === 'company'
        ? `/company-dashboard/company/${slug}`
        : `/company-dashboard/users/${slug}`
    );
  } else {
    router.push(
      profileType === 'company'
        ? `/admin-dashboard/company/${slug}`
        : `/admin-dashboard/users/${slug}`
    );
  }
};


  const navigateToResourceDetails = (item) => {
  if (!item?.resource_id) return;

  const slug = slugify(item?.title || "resource");

  // 🔥 SAVE RESOURCE ID LOCALLY
  localStorage.setItem("RESOURCE_ID", item.resource_id);

  if (user_type === 'company') {
    router.push(`/company-dashboard/resources/${slug}`);
  } else if (user_type === 'users') {
    router.push(`/user-dashboard/resources/${slug}`);
  } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
    router.push(`/admin-dashboard/resources/${slug}`);
  }
};


  const handleEditResource = (item) => {
 
    if (user_type) {
      if (user_type === 'company') {
        router.push(`/company-dashboard/resources/edit/?resource_id=${encodeURIComponent(item?.resource_id)}`);
        return;
      } else if (user_type === 'users') {
        router.push(`/user-dashboard/resources/edit/?resource_id=${encodeURIComponent(item?.resource_id)}`);
        return;
      } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
        router.push(`/admin-dashboard/resources/edit/?resource_id=${encodeURIComponent(item?.resource_id)}`);
        return;
      }
    }
    console.error("User type not recognized, redirecting to default edit page.");
    return null
  }


  const navigateToResourcePost = (item) => {
  
    if (user_type) {
      if (user_type === 'company') {
        router.push(`/company-dashboard/resources/post`);
        return;
      } else if (user_type === 'users') {
        router.push(`/user-dashboard/resources/post`);
        return;
      } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
        router.push(`/admin-dashboard/resources/post`);
        return;
      }
    }
    console.error("User type not recognized, redirecting to default edit page.");
    return null
  }


  // Handle post deletion
  const handleDelete = async (item) => {
    const resource_id = item.resource_id;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");

    if (confirmDelete) {
      try {
        // Delete post from database
        const response = await apiClient.post('/deleteResourcePost', {
          command: "deleteResourcePost",
          user_id: user_id,
          resource_id: resource_id,
        });

        // Delete associated files from S3 if they exist
        const deletePromises = [];
        if (item.fileKey) {
          deletePromises.push(apiClient.post("/deleteFileFromS3", {
            command: "deleteFileFromS3",
            key: item.fileKey,
          }));
        }
        if (item.thumbnail_fileKey) {
          deletePromises.push(apiClient.post("/deleteFileFromS3", {
            command: "deleteFileFromS3",
            key: item.thumbnail_fileKey,
          }));
        }

        await Promise.all(deletePromises);

        if (response.data.status === 'success') {
          toast.success("Post deleted successfully");
          setPosts(prev => prev.filter(post => post.resource_id !== resource_id));
          setAllPosts(prev => prev.filter(post => post.resource_id !== resource_id));
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };

  const handleSearchResults = async (results) => {
    setLastEvaluatedKey(null);
    await fetchImagesForPosts(results);
    setPosts(results);
  };



  

  useEffect(() => {
   
    if (searchQuery.trim().length === 0) {
      fetchPosts(true)
    }
  }, [searchQuery]);

  // Main render
  return (
 


  <div className="flex flex-col sm:flex-row justify-center py-2 bg-bme_grey mx-auto max-w-full ">

      {/* Sidebar*/}
      <div className="w-full md:w-2/12 bg-bme_white p-3 pt-3 mt-3 mb-8 rounded-lg h-auto md:h-screen sticky top-24 space-y-6 hidden lg:block border border-gray-300">
        <div className="flex flex-col justify-between gap-2 items-center mb-6">
          {/* Search */}
          <div className="max-w-sm w-full mt-4 mx-auto sm:mt-0">
            <div className="relative">
              <SearchComponent
                searchKeys={['title', 'resource_body', 'author']}
                onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                onSearchResults={handleSearchResults}
                searchQuery={searchQuery}
                endpoint='/searchResources'
                command='searchResources'
                placeholder='Search ..'
                showCount={true}
              />
              {searchQuery && (
                <p className=" mb-4 text-text_grey -mt-3">
                  {posts?.length} posts found
                </p>
              )}
            </div>
          </div>

          <hr className="w-full h-[0.5px] bg-gray-300 border-0 rounded my-2" />

          <div className="w-full">

            <div onClick={() => setIsModalOpen(true)} className="flex flex-col items-end justify-end m-0 space-x-2 md:space-x-4 w-full max-w-md p-0">
              <textarea
                className="w-full p-3 mt-4 text-base border bme-input border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bme_blue "
                placeholder="Contribute a resource..."
                rows="2"
              />
              <div className="flex items-center justify-center space-x-2 mt-3">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center justify-center px-3 py-2 bg-bme_blue text-white rounded-3xl focus:outline-none transition-all "
                >
                  Import  <FaFileImport className="font-bold ml-1 fill-white" />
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
      </div>


      {/* Posts Feed */}
      <div className="w-full md:w-7/12 p-3 pt-0 md:p-4 md:pt-0 md:mt-3 min-h-screen pb-36">
        {/* Mobile Search */}
        <div className="flex flex-col sm:flex-row mt-3 sm:mt-0 justify-between sm:justify-center sm:gap-2 items-center mb-6 lg:hidden">
          <div className="max-w-md w-full mx-auto ">
            <div className="relative">
              <SearchComponent
                searchKeys={['title', 'resource_body', 'author']}
                onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                onSearchResults={handleSearchResults}
                searchQuery={searchQuery}
                endpoint='/searchResources'
                command='searchResources'
                placeholder='Search ..'
                showCount={true}
              />
              {searchQuery && (
                <p className=" mb-4 text-text_grey -mt-3">
                  {posts?.length} posts found
                </p>
              )}
            </div>
          </div>

    {/* Shared a Post Button (Mobile only) */}
   {/* Share a Post Button (Mobile only, full width, centered) */}
<div className="w-full flex justify-center mt-4 md:hidden">
  <button
    onClick={() => setIsModalOpen(true)} // <-- Opens your modal
    className="w-full max-w-xs px-6 py-3 rounded-lg bg-bme_blue text-white font-semibold shadow-md hover:bg-bme_blue/90 transition"
  >
    Share a Post
  </button>
</div>

  </div>

        {/* Loading State */}


        {/* Posts List */}
        {posts?.map((item, index) => {
          return (
            <div key={`${item.resource_id}-${index}`}>
              <RenderPostItem
                item={item}
                user={user}
                index={index}
                userProfileImage={userProfileImage}
                imageUrls={imageUrls}
                imageUrlsProfile={imageUrlsProfile}
                imageUrlsThumbnail={imageUrlsThumbnail}
                setDefaultImage={setDefaultImage}
                handleEditResource={handleEditForum}
                handleDelete={handleDelete}
                navigateToUserDetails={navigateToUserDetails}
                user_id={user_id}
                user_type={user_type}
                searchQuery={searchQuery}
              />
            </div>
          );
        })}


        {/* Load More Indicator */}
        {isLoading ? (
          <Loader />
        ) : posts?.length === 0 ? (
          <div className="text-center py-4 text-text_grey">
            No posts found
          </div>
        ) : lastEvaluatedKey && isFetching ? (
          <div className="text-center mt-6">
            <LoaderButton />
            <p className="text-text_grey">Loading more posts...</p>
          </div>
        ) : null}
      </div>

      {/* Advertisement - Desktop */}
   <div className="w-full md:w-3/12 bg-bme_white p-3 pt-3 mt-3 mb-8 rounded-lg h-auto md:h-screen sticky top-24 space-y-6 hidden lg:block border border-gray-300">
        <div className="flex flex-col justify-between gap-6 items-center mb-6 " >
          <div className="flex flex-col gap-6 text-center  ">
            <AdvertisementsComp id={'00001'} setUnMuteAd={setUnMuteAd} unMuteAd={unMuteAd} />
            <hr className=" border-gray-300" />
            <AdvertisementsComp id={'00002'} setUnMuteAd={setUnMuteAd} unMuteAd={unMuteAd} />
          </div>
        </div>
      </div>
 

{isModalOpen && (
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
                accept="image/*,video/*,application/*,text/*"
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
                            accept="image/*,video/*,application/*,text/*"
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

                        {/* <button
                            type="button"
                            onClick={() => handleResourceDeletion()}
                            disabled={isLoading}
                            className="flex-1 py-3 px-6 border rounded-lg font-medium text-red-600  transition-all duration-200 flex items-center justify-center gap-2 custom-btn"
                        >
                            <FaTrash className='fill-red-500' />
                            Delete post
                        </button> */}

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
  );
};

export default ResourceList;






