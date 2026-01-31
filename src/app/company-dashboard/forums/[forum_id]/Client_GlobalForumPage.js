'use client'

import React, { useState, useEffect, useContext } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { CiSearch } from 'react-icons/ci';
import AdvertisementsComp from '@/app/components/Advertisement/AdvertisementsComp';
import { FaImages, FaPencil, FaTrash } from 'react-icons/fa6';
import { RenderPostItem } from '@/app/components/Forum/RenderPostItems';
import { toast } from 'react-toastify';
import { FaCloudUploadAlt, FaFileAlt, FaTimes } from 'react-icons/fa';
import RichTextEditor from '@/app/components/textEditor/RichTextEditor';
import { FiImage, FiVideo } from 'react-icons/fi';
import LoaderButton from '@/app/components/LoaderButton';
import compressImage from '@/app/components/ImageCompressor';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const Client_GlobalForumPage = ({ forum, forum_id, post_image_url, author_image_url, thumbnail_image_url }) => {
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
  const gender = user?.gender
  const imageUrlsProfile = {}
  imageUrlsProfile[forum_id] = author_image_url

  const imageUrls = {}
  imageUrls[forum_id] = post_image_url

  const [userProfileImage, setUserProfileImage] = useState('')

  const searchParams = useSearchParams();

  // scroll to comment
  let scrollToComment = false
  const comment_id = searchParams.get('comment_id');
  if (comment_id) {
    scrollToComment = true;
  }

  // highlight reaction
  let highlightReaction = false;
  const reaction_id = searchParams.get('reaction_id');
  if (reaction_id) {
    highlightReaction = true;
  }

  // setting default image 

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
    } else {
      return "/assets/images/male-defaultImage.jpg";
    }
  };

  const fetchUserProfileImage = async () => {
    if (user?.fileKey) {
      try {
        const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
          command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
          key: user.fileKey,
        });
        const img_url = res.data;
        if (img_url) {
          setUserProfileImage(img_url)
        }
      } catch (error) {
        console.error("Error getting signed URL for post:", error);
      }
    }
  }

  useEffect(() => {
    fetchUserProfileImage()
  }, [user?.fileKey])

  //scroll to comment


    const clearImage = () => {
        setFile(null);
        setFileKey(null);
        document.getElementById("file-upload").value = '';
    };
  const incrementViewCount = async (forumId) => {
    try {
      const res = await apiClient.post('/forumViewCounts', {
        command: 'forumViewCounts',
        forum_id: forumId,
      });
    } catch (error) {
      console.error("Error incrementing view count", error);
    }
  };

  const slugify = (text = "") => {
  if (typeof text !== "string") return "";
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
};

const navigateToUserDetails = (item, user_type_commentor) => {
  if (!item) return;

  const userId = item?.user_id;
  const authorName =
    typeof item?.author === "string"
      ? item.author
      : item?.author?.name || "";

  if (!userId || !authorName) {
    console.error("Navigation failed: missing userId or authorName", item);
    return;
  }

  const slug = slugify(authorName);

  // ✅ SAVE ID LOCALLY (same like companies)
  localStorage.setItem("USER_PROFILE_ID", userId);

  let path = "";

  if (user_type === "users") {
    path =
      user_type_commentor === "company"
        ? `/user-dashboard/company/${slug}`
        : `/user-dashboard/users/${slug}`;
  } else if (user_type === "company") {
    path =
      user_type_commentor === "company"
        ? `/company-dashboard/company/${slug}`
        : `/company-dashboard/users/${slug}`;
  } else {
    path =
      user_type_commentor === "company"
        ? `/admin-dashboard/company/${slug}`
        : `/admin-dashboard/users/${slug}`;
  }

  return router.push(path);
};




  const handleDelete = async (item) => {
    const forum_id = item.forum_id;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");

    if (confirmDelete) {
      try {
        // Delete post from database
        const response = await apiClient.post('/deleteForumPost', {
          command: "deleteForumPost",
          user_id: user_id,
          forum_id: forum_id,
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
          window.location.reload();
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };

  const navigateToForumPost = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/forums`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/forums`)
      } else {
        return router.push(`/admin-dashboard/forums`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };
const [isLoading, setIsLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [fileType, setFileType] = useState('');
    const [fileKey, setFileKey] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [compressing, setCompressing] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [postData, setPostData] = useState({
        body: '',
        conclusion: '',
    });


    const [imageUrl, setImageUrl] = useState('')

   
   const [isFetchLoading, setIsFetchLoading] = useState(false)
    const [selectedFile, setSelectedFile] = useState("");
    const [selectedFileType, setSelectedFileType] = useState('');
    const [fileKey1, setFileKey1] = useState("");
    const [thumbnailFileKey, setThumbnailFileKey] = useState("");
    const [fileMetadata, setFileMetadata] = useState("");
  
    const [isFileRemoved, setIsFileRemoved] = useState(false)
  
    const [isCompressing, setIsCompressing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
  
    const [postFormData, setPostFormData] = useState({
      body: ''
    });
  
  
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


    const handleFileChange = (event) => {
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
        const isDocument =
            fileType === "application/pdf" ||
            fileType === "application/msword" ||
            fileType.startsWith("application/vnd.openxmlformats-officedocument");

 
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
  const handleCancelAction = () => {
    let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ")
    if (confirm) {
      router.back()
    }
  }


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
                  setIsModalOpen(false);
                      setPostData({ body: "", conclusion: "" });
    setFile(null);
    setFileType("");
    setFileKey(null);
    document.getElementById("file-upload").value = "";
                await fetchPosts(true);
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


const [forumId, setForumId] = useState(null); // store current forum id
const [isModalOpen1, setIsModalOpen1] = useState(false);
const handleEditForum = async (item) => {
  await fetchPostData(item.forum_id); // fetch post data to prefill modal
  setForumId(item.forum_id);          // store forum_id in state
  setIsModalOpen1(true);               // open modal
};


  const navigateToForumNewPost = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/forums/post`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/forums/post`)
      } else {
        return router.push(`/admin-dashboard/forums/post`)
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

  const fetchPostData = async (forumId) => {
    setIsFetchLoading(true);
    try {
      const response = await apiClient.post("/getForumPost", {
        command: "getForumPost",
        forum_id: forumId,
        user_id: user_id,
      });

      let forum = response.data.response[0] || {};
      if (forum.length === 0) {
        setPostFormData({
          body: ''
        });
      } else {
        setPostFormData({
          body: forum.forum_body || ''
        });
      }

      if (forum?.fileKey) {
        try {
          const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: forum?.fileKey,
          });
          const img_url = res.data;
          if (img_url) {
            setImageUrl(img_url);
            setFileKey1(forum?.fileKey);
          }
        } catch (error) {
          console.error("Error getting signed URL for post:", error);
        }
      }
      if (forum?.thumbnail_fileKey) {
        setThumbnailFileKey(forum?.thumbnail_fileKey);
      }
      if (forum?.extraData) {
        setFileMetadata(forum?.extraData);
      }
    } catch (error) {
      console.error("Error fetching posts", error);
    } finally {
      setIsFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchPostData(forumId);
  }, [forumId]);

  const handleFileSelection = (event) => {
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
    const isDocument =
      fileType === "application/pdf" ||
      fileType === "application/msword" ||
      fileType.startsWith("application/vnd.openxmlformats-officedocument");

    const sizeLimit = isImage ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;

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

  const getMediaProperties = (file) => {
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

    if (uploadFile.size > sizeLimit) {
      toast.error(
        isImage
          ? "Image size limit exceeds 5 MB"
          : isVideo
            ? "Video size limit exceeds 25 MB"
            : "File size limit exceeds 5 MB"
      );
      setSelectedFile(null);
      return;
    }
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

          // uploading video to s3 (video uploaded)
          const putResponse = await axios.put(videoUrl, uploadFile, {
            headers: { "Content-Type": uploadFileType },
          });

          if (putResponse.status === 200) {
            let finalThumbnailFileKey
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

  const handlePostDeletion = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteForumPost', {
          command: "deleteForumPost",
          user_id: user_id,
          forum_id: forumId,
        });
        if (fileKey1) {
          const res = await apiClient.post(
            "/deleteFileFromS3",
            {
              command: "deleteFileFromS3",
              key: fileKey1,
            }
          );
        }
        if (thumbnailFileKey) {
          const res = await apiClient.post(
            "/deleteFileFromS3",
            {
              command: "deleteFileFromS3",
              key: thumbnailFileKey,
            }
          );
        }

        if (response.data.status === 'success') {
          toast.success("The post has been successfully deleted.");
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


const handleEditSubmission = async (event) => {
  setIsLoading(true);
  event.preventDefault();
  try {
    let finalFile = selectedFile;
    let finalFileType = selectedFileType;
    let uploadedFileData = {
      fileKey: fileKey1 || '',
      thumbnail_fileKey: thumbnailFileKey || '',
      extraData: fileMetadata || []
    };

    uploadedFileData.fileKey = fileKey1 || "";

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
      uploadedFileData.extraData = [];
    }

    if (isHtmlContentEmpty(postFormData.body)) {
      toast.error("Description is required");
      return setIsLoading(false);
    }

    const postPayload = {
      command: 'updateForumPost',
      user_id: user_id,
      forum_id: forumId,
      forum_body: postFormData.body?.trim(),
      fileKey: uploadedFileData?.fileKey,
      extraData: uploadedFileData?.extraData || [],
      thumbnail_fileKey: uploadedFileData?.thumbnail_fileKey
    };

    console.log(postPayload);

    const res = await apiClient.post('/updateForumPost', postPayload);

    if (res.data.status === 'SUCCESS') {
      toast.success(res.data.status_message);
      setIsModalOpen1(false);
      window.location.reload();
    } else {
      console.error('Error in handlePostSubmission:', res.data);
      toast.error(res.data.message || res.data.errorMessage);
    }
  } catch (error) {
    console.error('Error in handlePostSubmission:', error);
    toast.error('An error occurred while updating the post.');
  } finally {
    setIsLoading(false); // ✅ no "error" here
  }
};


  const deleteS3File = async (key) => {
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

  const removeSelectedFile = async () => {
  setSelectedFile(null);
  setSelectedFileType('');
  setIsFileRemoved(true);
  setImageUrl('/assets/images/defaultImage.jpg');
  
  // Clear file input
  const fileInput1 = document.getElementById('file-upload');
  if (fileInput1) fileInput1.value = '';
};
  return (
    <>
      <div className="flex flex-col sm:flex-row sm:justify-center bg-bme_grey mx-auto min-h-screen ">

        {/* Sidebar*/}
        <div className="w-full md:w-2/12 bg-bme_white p-3 pt-3 mt-3 rounded-lg sticky top-32 space-y-6 hidden lg:block border border-gray-300">
          <div className="flex flex-col justify-between gap-2 items-center mb-6">
            {/* Search */}
            <div className="max-w-sm w-full mx-auto sm:mt-0">
              <div className="relative">

                <CiSearch
                  style={{ fill: '#D1D5DB' }}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 text-text_grey" />

                <input
                  type="text"
                    autoComplete="off"
                  className="w-full pl-12 py-3 text-base border border-gray-300 bme-input  rounded-lg bme-input focus:outline-none focus:ring-2 focus:ring-bme_blue shadow-md"
                  placeholder="Search" />
              </div>

            </div>

            {/* Filter Buttons */}
            <div className="w-full mt-1">
              <button
                onClick={() => navigateToForumPost()}
                className={`flex w-full items-center justify-center bg-bme_blue text-white hover:bg-bme_blue font-bold custom-btn text-center ${forum?.isTrending === "no" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"} `}

              >
                All Posts
              </button>
            </div>


            

            <hr className="w-full h-[0.5px] bg-gray-300 border-0 rounded my-2" />

            <div className="w-full">
              <button
         onClick={() => setIsModalOpen(true)}
                className="flex w-full items-center justify-center custom-btn text-center "
              >
                Share a post
              </button>

              <div
                       onClick={() => setIsModalOpen(true)}
                className="flex flex-col items-end justify-end m-0 space-x-2 md:space-x-4 w-full max-w-md p-0">
                <textarea
                  className="w-full p-3 mt-4 text-base border border-gray-300 rounded-lg bme-input focus:outline-none focus:ring-2 focus:ring-bme_blue "
                  placeholder="Share your thoughts..."
                  rows="2" />
                <div className="flex items-center justify-center space-x-2 mt-3">
                  <button
                    onClick={() => navigateToForumPost()}
                    className="flex items-center   justify-center px-2 py-2 bg-bme_blue text-white rounded-lg  focus:outline-none transition-all"
                  >
                    Import  <FaImages className="font-bold ml-1" style={{ fill: 'white' }} />
                  </button>

                  <button
                    onClick={() => navigateToForumPost()}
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
        <div className="w-full sm:w-7/12 p-3 md:p-2 md:pt-0 mt-3 ">
          {/* Logo and welcome for small screen */}
          <div className="text-center md:hidden">
            {!user_id && (
              <>
                <img
                  src={'/assets/images/logo-removebg-preview.png'}
                  alt="Logo"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavigateToHome();
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  className="mx-auto mb-2 h-[100px] w-auto" />

                <h2 className="text-xl font-semibold mt-4">New to BME Bharat?</h2>
                <p className="mb-4">Sign up to participate in the discussion.</p>
                <button className="w-fit py-2 px-4 bg-bme_blue text-white rounded-lg" onClick={() => router.push('/login')}>Sign-in</button>
                <button className="w-fit ml-2 py-2 px-4 border border-bme_blue bg-bme_blue text-white rounded-lg" onClick={() => router.push('/profile-type')}>Sign Up</button>
              </>
            )}
            <hr className='mt-4'></hr>
          </div>


          <div className="flex flex-col mt-3 sm:mt-0 justify-between items-center mb-6 lg:hidden">
            <div className="max-w-md w-full mx-auto">
              <div className="relative">
                <CiSearch
                  style={{ fill: '#D1D5DB' }}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 text-text_grey" />

                <input
                  type="text"
                    autoComplete="off"
                  className="w-full pl-12 py-3 text-base border border-gray-300 bme-input rounded-lg bme-input  focus:outline-none focus:ring-2 focus:ring-bme_blue shadow-md"
                  placeholder="Search" />
              </div>

            </div>

            <div className="flex justify-center items-center w-full gap-2 mt-4">
              {/* Filter Buttons */}
              <div className="w-full">
                <button
                  onClick={() => navigateToForumPost()}
                  className={`flex w-full items-center justify-center custom-btn text-center ${forum?.isTrending === "no" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"} `}
                >
                  Post
                </button>
              </div>

          

              <div className="w-full">
                <button
                  onClick={() => navigateToForumPost()}
                  className={`flex w-full items-center justify-center custom-btn text-center bg-bme_white`}
                >
                  My posts
                </button>
              </div>


            <div className="w-full">
              <button
               onClick={() => setIsModalOpen(true)}
                  className={`flex w-full items-center justify-center custom-btn text-center bg-bme_white`}
              >
               share a post
              </button>
            </div>
            </div>
          </div>

          {/* Loading State */}


          {/* Posts List */}
          {forum?.map((item, index) => {
            return (
              <div key={`${item.forum_id}-${index}`}>
                <RenderPostItem
                  item={item}
                  user={user}
                  index={index}
                  userProfileImage={userProfileImage}
                  imageUrls={imageUrls}
                  imageUrlsProfile={imageUrlsProfile}
                  imageUrlsThumbnail={thumbnail_image_url}
                  setDefaultImage={setDefaultImage}
                  handleEditForum={handleEditForum}
                  navigateToUserDetails={navigateToUserDetails}
                  incrementViewCount={incrementViewCount}
                  user_id={user_id}
                  handleDelete={handleDelete}
                  user_type={user_type}

                  scrollToComment={scrollToComment}
                  comment_id={comment_id}

                  highlightReaction={highlightReaction}
                reaction_id={reaction_id}
                  
                   />
              </div>
            );
          })}

          {/* Load More Indicator */}
          {forum.length === 0 ? (
            <div className="py-4 text-text_grey flex flex-col justify-center items-center mt-[30%]">

              This post was removed by the author
              <button
                onClick={() => navigateToForumPost()}
                className={`flex w-fit mt-2 items-center justify-center custom-btn text-center ${forum?.isTrending === "no" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"} `}

              >
                Posts
              </button>

            </div>
          ) : null}

        </div>

        {/* Advertisement - Desktop */}
        <div className="w-full md:w-3/12 bg-bme_white p-3 pt-3 mt-3 rounded-lg sticky top-32 space-y-6 hidden lg:block border border-gray-300">

          <div className="text-center">
            {!user_id && (
              <>
                <img
                  src={'/assets/images/logo-removebg-preview.png'}
                  alt="Logo"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavigateToHome();
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  className="mx-auto mb-2 h-[100px] w-auto" />

                <h2 className="text-xl font-semibold mt-4">New to BME Bharat?</h2>
                <p className="mb-4">Sign up to participate in the discussion.</p>
              </>
            )}
            <hr className='mt-4'></hr>
          </div>


          <div className="flex flex-col justify-between gap-6 items-center mb-6 ">
            <div className="flex flex-col gap-6 text-center  ">
              <AdvertisementsComp id={'00001'} />
              <hr className=" border-gray-300" />
              <AdvertisementsComp id={'00002'} />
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
        <h1 className="text-2xl font-bold mb-4 text-bme_blue">Share a post</h1>
        <hr className="mb-6 border-gray-300" />

        <form onSubmit={handlePostSubmission} className="flex flex-col gap-6">
          {/* Description */}
          <div className="flex flex-col">
            <label htmlFor="body" className="mb-2 font-medium text-bme_blue">
              Description <span className="text-red-500">*</span>
            </label>
            <RichTextEditor
              initialContent={postData.body}
              onChange={(content) => setPostData({ ...postData, body: content })}
              className="min-h-[150px]"
            />
          </div>

          {/* File Upload */}
          <div className="flex flex-col">
            <label className="mb-2 font-medium text-bme_blue">Add media (Optional)</label>
            <input
              id="file-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,video/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {!file ? (
              <div
                onClick={() => document.getElementById("file-upload").click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-4 sm:p-6 text-center hover:border-blue-400 transition-colors duration-200 cursor-pointer"
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  <FaCloudUploadAlt className="text-3xl sm:text-4xl text-blue-500" />
                  <p className="text-sm sm:text-base">Click to upload or drag and drop</p>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Supported formats JPG, PNG, WEBP, MP4 (images &lt;5MB, videos &lt;10MB)
                  </p>
                  <div className="flex space-x-4 mt-2 text-sm sm:text-base">
                    <span className="flex items-center">
                      <FiImage className="mr-1" /> Image
                    </span>
                    <span className="flex items-center">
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
                      className="absolute top-2 right-2 bg-bme_white/80 hover:bg-bme_white text-red-500 p-1.5 rounded-full shadow-md transition-all duration-200"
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
                      className="absolute top-2 right-2 bg-bme_white/80 hover:bg-bme_white text-red-500 p-1.5 rounded-full shadow-md transition-all duration-200"
                    >
                      <FaTimes />
                    </button>
                  </div>
                )}
                <div className="mt-2 text-sm flex justify-between items-center">
                  <span className="truncate max-w-xs">
                    <FaFileAlt className="inline mr-1" />
                    {file.name}
                  </span>
                  <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <button
              type="submit"
              disabled={loading || compressing || uploading}
              className="flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center custom-btn"
            >
              {(compressing || uploading || loading) && <LoaderButton />}
              {compressing
                ? "Compressing..."
                : uploading
                ? "Uploading..."
                : loading
                ? "Posting..."
                : "Post"}
            </button>

            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-3 px-6 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-all duration-200"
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
        onClick={()=>[       setIsModalOpen1(false)]}
        className="absolute top-4 right-4 text-gray-500 hover:text-red-500 bg-white/80 hover:bg-white p-2 rounded-full shadow-md transition-all duration-200 z-50"
      >
        <FaTimes size={20} />
      </button>
      </div>
 <div className="w-full bg-bme_white rounded-xl p-4 sm:p-6 md:p-6 lg:p-8 flex flex-col">
     
        <h1 className="text-2xl md:text-2xl font-bold text-bme_blue mb-6">Edit post</h1>
        <hr className="-mt-4 mb-6 border-gray-300" />

        <form onSubmit={handleEditSubmission}>
          {/* Description Field */}
          <div className="mb-6">
            <label htmlFor="body" className="block mb-3  font-medium text-bme_blue">
              Description <span className="text-red-500">*</span>
            </label>
            <RichTextEditor
              initialContent={postFormData.body}
              onChange={(content) => setPostFormData({ ...postFormData, body: content })}
            />
          </div>

          {/* File Upload Section */}
          <div className="mb-6">
            <label className="block mb-3  font-medium text-bme_blue">
              Update media (Optional)
            </label>

            <input
              id="file-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,video/*"
              onChange={handleFileSelection}
              className="hidden"
            />

            {!selectedFile ? (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200 cursor-pointer">

                {imageUrl && imageUrl !== '/assets/images/defaultImage.jpg' ? (
                  <div className="relative group">
                    {imageUrl.match(/(.*)(\.(mp4|webm|ogg|avi|mov))(\?.*)?$/i) ? (
                      <div className="relative rounded-lg overflow-hidden bme-card-border">
                        <video
                          controls
                          className="w-full h-auto max-h-96 object-contain bg-bme_white"
                        >
                          <source src={imageUrl} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                        <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => document.getElementById("file-upload").click()}
                            className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-lg transition-all duration-200"
                          >
                            <FaPencil className="" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="relative rounded-lg overflow-hidden bme-card-border">
                        <img
                          src={imageUrl}
                          alt="Current Media"
                          className="w-full h-auto max-h-96 object-contain"
                          onError={(e) => { e.target.src = '/assets/images/defaultImage.jpg' }}
                        />
                        <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => document.getElementById("file-upload").click()}
                            className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-lg transition-all duration-200"
                          >
                            <FaPencil className="" />
                          </button>
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={removeSelectedFile}
                      className="mt-3 text-sm text-red-600 hover:text-red-800 flex items-center justify-center gap-1 transition-colors duration-200"
                    >
                      <FaTrash className="text-xs" /> Remove media
                    </button>
                  </div>
                ) : (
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
                )}
              </div>
            ) : (
              <div className="relative group">
                {selectedFile.type.startsWith("image/") ? (
                  <div className="relative rounded-lg overflow-hidden bme-card-border">
                    <img
                      src={URL.createObjectURL(selectedFile)}
                      alt="Selected File"
                      className="w-full h-auto max-h-96 object-contain"
                    />
                    <div className="absolute top-1 right-1 transition-all duration-200 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => document.getElementById("file-upload").click()}
                        className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-lg transition-all duration-200"
                      >
                        <FaPencil className="" />
                      </button>
                    </div>
                  </div>
                ) : (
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
                        onClick={() => {
                          document.getElementById("file-upload").click()
                        }}
                        className="bg-bme_white/80 hover:bg-bme_white text-blue-600 p-3 rounded-full shadow-lg transition-all duration-200"
                      >
                        <FaPencil className="" />
                      </button>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={removeSelectedFile}
                  className="mt-3 text-sm text-red-600 hover:text-red-800 flex items-center justify-center gap-1 transition-colors duration-200"
                >
                  <FaTimes className="text-xs" /> Cancel upload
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
              {isCompressing ? "Compressing..." : isUploading ? "Uploading..." : isLoading ? "Updating..." : "Save changes"}
            </button>

            <button
              type="button"
              onClick={() => handlePostDeletion()}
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
              className="flex-1 py-3 px-6 border border-gray-300 rounded-lg font-medium  hover:bg-gray-50 dark:hover:bg-black transition-all duration-200"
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


export default Client_GlobalForumPage;