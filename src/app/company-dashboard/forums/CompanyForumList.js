'use client'
import React, { useEffect, useState, useContext, useRef, useCallback } from "react";
import { FaImages, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import Loader from "@/app/components/Loader";
import AdvertisementsComp from "@/app/components/Advertisement/AdvertisementsComp";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import LoaderButton from "@/app/components/LoaderButton";
import SearchComponent from "@/app/utils/searchComponent";
import { RenderPostItem } from "@/app/components/Forum/RenderPostItems";
import { v4 as uuidv4 } from 'uuid';


import axios from 'axios';

import { FaCloudUploadAlt, FaFileAlt, FaTimes } from 'react-icons/fa';
import compressImage from '@/app/components/ImageCompressor';
import { FiImage, FiVideo } from 'react-icons/fi';
import RichTextEditor from '@/app/components/textEditor/RichTextEditor';
import { FaPencil } from "react-icons/fa6";
const POSTS_PER_PAGE = 20;

const CompanyForumList = () => {
  const router = useRouter();
  const { user } = useContext(AuthContext);
// console.log("user",user)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const user_id = user.company_id;
  console.log("user",user_id)
  const user_type = user.user_type;
  const alreadyViewed = [];
    const [isModalOpen, setIsModalOpen] = useState(false);
        const [isModalOpen1, setIsModalOpen1] = useState(false);
  // Create a ref to track if we're currently fetching
  const isFetchingRef = useRef(false);
  // Ref to track scroll position
  const scrollPositionRef = useRef(0);
  // Ref to track if we should restore scroll position
  const shouldRestoreScrollRef = useRef(false);


  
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
  
  // State management
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const [isFetching, setIsFetching] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [choice, setChoice] = useState('latest');
  const [imageUrls, setImageUrls] = useState({});
  const [imageUrlsProfile, setImageUrlsProfile] = useState({});
  const [imageUrlsThumbnail, setImageUrlsThumbnail] = useState({});
  const [userProfileImage, setUserProfileImage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [unMuteAd, setUnMuteAd] = useState(false);

  // Use refs to track posts and avoid dependency issues
  const postsRef = useRef(posts);
  const lastEvaluatedKeyRef = useRef(lastEvaluatedKey);
  const hasMorePostsRef = useRef(hasMorePosts);

  // Update refs when state changes
  useEffect(() => {
    postsRef.current = posts;
    lastEvaluatedKeyRef.current = lastEvaluatedKey;
    hasMorePostsRef.current = hasMorePosts;
  }, [posts, lastEvaluatedKey, hasMorePosts]);


const fetchPosts = useCallback(async (initialLoad = false) => {
  if (isLoading || isFetchingRef.current) return;
  if (!initialLoad && !hasMorePostsRef.current) return;

  // Set loading states
  if (initialLoad) {
    setIsLoading(true);
    setPosts([]);
    setLastEvaluatedKey(null);
    setHasMorePosts(true);
  } else {
    setIsFetching(true);
    isFetchingRef.current = true;
    
    // Save scroll position before fetching new posts
    scrollPositionRef.current = window.scrollY + window.innerHeight;
    shouldRestoreScrollRef.current = true;
  }

  try {
    let endpoint, payload;

    const basePayload = {
      limit: POSTS_PER_PAGE,
      lastEvaluatedKey: initialLoad ? null : lastEvaluatedKeyRef.current,
    };

    switch (choice) {
      case 'mypost':
        endpoint = "/getUsersAllForumPosts";
        payload = {
          command: "getUsersAllForumPosts",
          user_id: user_id,
          limit: POSTS_PER_PAGE, // Add limit parameter
          lastEvaluatedKey: initialLoad ? null : lastEvaluatedKeyRef.current, // Add lastEvaluatedKey parameter
        };
        break;
          case 'shared':
    // Instead of fetching posts, open the modal
    setIsModalOpen(true);
 
     break;
      case 'latest':
        endpoint = "/getAllForumPosts";
        payload = { ...basePayload, command: "getAllForumPosts", type: 'All' };
        break;
      default:
        endpoint = "/getAllForumPosts";
        payload = { ...basePayload, command: "getAllForumPosts", type: 'All' };
        break;
    }

    console.log("Fetching posts with payload:", payload); // Add console log for debugging

    const response = await apiClient.post(endpoint, payload);
    const { data } = response;

    console.log("API response:", data); // Add console log for debugging

    if (data.status === "success") {
      let newPosts = data.response || [];

      // Sort by posted_on date (newest first)
      newPosts.sort((a, b) => new Date(b.posted_on) - new Date(a.posted_on));
      
      // Update posts
      if (initialLoad) {
        setPosts(newPosts);
      } else {
        // Use a Set to track existing post IDs for deduplication
        const existingPostIds = new Set(postsRef.current.map(post => post.forum_id));
        const filteredNewPosts = newPosts.filter(newPost => !existingPostIds.has(newPost.forum_id));
        
        setPosts(prev => [...prev, ...filteredNewPosts]);
      }

      setHasMorePosts(newPosts.length === POSTS_PER_PAGE);
      setLastEvaluatedKey(data.lastEvaluatedKey || null);
      
      if (data.lastEvaluatedKey !== null) {
        setIsFetchingMoreContext(true);
      } else {
        setIsFetchingMoreContext(false);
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
    isFetchingRef.current = false;
  }
}, [isLoading, choice, user_id, setIsFetchingMoreContext]);
  // Restore scroll position after new posts are rendered
  useEffect(() => {
    if (shouldRestoreScrollRef.current && posts.length > 0) {
      // Use requestAnimationFrame to ensure DOM is updated
      requestAnimationFrame(() => {
        // Calculate the new scroll position to maintain the same visual position
        const newScrollPosition = scrollPositionRef.current - window.innerHeight;
        window.scrollTo({
          top: newScrollPosition,
          behavior: 'auto'
        });
        shouldRestoreScrollRef.current = false;
      });
    }
  }, [posts]);

  // Use this useEffect for initial load
  useEffect(() => {
    const firstFetchPosts = async () => {
      await fetchPosts(true);
      await fetchUserProfileImage();
    };

    firstFetchPosts();
  }, [choice]);
   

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

  const fileType = selectedFile.type;

  const isGif = fileType === "image/gif";
  if (isGif) {
    toast.error("GIF images are not allowed");
    event.target.value = "";
    return;
  }

  const allowedImages = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const allowedVideos = [
    "video/mp4",
    "video/webm",
  ];

  const isAllowedImage = allowedImages.includes(fileType);
  const isAllowedVideo = allowedVideos.includes(fileType);

  if (!isAllowedImage && !isAllowedVideo) {
    toast.error("Only JPG, PNG, WEBP images and MP4, WEBM videos are allowed");
    event.target.value = "";
    return;
  }

  // video duration check (unchanged)
  if (isAllowedVideo) {
    const videoElement = document.createElement("video");
    videoElement.preload = "metadata";

    videoElement.onloadedmetadata = () => {
      window.URL.revokeObjectURL(videoElement.src);
      if (videoElement.duration > 1800) {
        toast.error("Video duration exceeds 30 minutes");
        setFile(null);
      } else {
        setFile(selectedFile);
        setFileType(fileType);
      }
    };

    videoElement.onerror = () => {
      toast.error("Invalid video file");
      setFile(null);
    };

    videoElement.src = URL.createObjectURL(selectedFile);
    return;
  }

  // image case
  setFile(selectedFile);
  setFileType(fileType);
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

    const clearImage = () => {
        setFile(null);
        setFileKey(null);
        document.getElementById("file-upload").value = '';
    };

  // Fetch images for posts
 const fetchImagesForPosts = async (posts) => {
  // ✅ 1. READ CACHE (default empty objects)
  const cachedImages = JSON.parse(
    sessionStorage.getItem("forum_imageUrls") || "{}"
  );
  const cachedProfiles = JSON.parse(
    sessionStorage.getItem("forum_imageUrlsProfile") || "{}"
  );
  const cachedThumbnails = JSON.parse(
    sessionStorage.getItem("forum_imageUrlsThumbnail") || "{}"
  );

  // ✅ 2. LOAD CACHE INTO STATE (but DO NOT return)
  setImageUrls(prev => ({ ...cachedImages, ...prev }));
  setImageUrlsProfile(prev => ({ ...cachedProfiles, ...prev }));
  setImageUrlsThumbnail(prev => ({ ...cachedThumbnails, ...prev }));

  const newImageUrls = {};
  const newImageUrlsProfile = {};
  const newImageUrlsThumbnail = {};

  await Promise.all(
    posts.map(async (post) => {
      try {
        // 🔹 Post media (only if NOT in cache)
        if (post.fileKey && !cachedImages[post.forum_id]) {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
            {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.fileKey,
            }
          );
          if (res.data) newImageUrls[post.forum_id] = res.data;
        }

        // 🔹 Thumbnail (only if NOT in cache)
        if (
          post.thumbnail_fileKey &&
          !cachedThumbnails[post.forum_id]
        ) {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
            {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.thumbnail_fileKey,
            }
          );
          if (res.data)
            newImageUrlsThumbnail[post.forum_id] = res.data;
        }

        // 🔹 Author profile image (only if NOT in cache)
        if (
          post.author_fileKey &&
          !cachedProfiles[post.forum_id]
        ) {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
            {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post.author_fileKey,
            }
          );
          if (res.data)
            newImageUrlsProfile[post.forum_id] = res.data;
        }
      } catch (error) {
        console.error("Forum image fetch error:", error);
      }
    })
  );

  // ✅ 3. UPDATE STATE + WRITE BACK TO CACHE
  if (Object.keys(newImageUrls).length > 0) {
    setImageUrls(prev => {
      const updated = { ...prev, ...newImageUrls };
      sessionStorage.setItem(
        "forum_imageUrls",
        JSON.stringify(updated)
      );
      return updated;
    });
  }

  if (Object.keys(newImageUrlsProfile).length > 0) {
    setImageUrlsProfile(prev => {
      const updated = { ...prev, ...newImageUrlsProfile };
      sessionStorage.setItem(
        "forum_imageUrlsProfile",
        JSON.stringify(updated)
      );
      return updated;
    });
  }

  if (Object.keys(newImageUrlsThumbnail).length > 0) {
    setImageUrlsThumbnail(prev => {
      const updated = { ...prev, ...newImageUrlsThumbnail };
      sessionStorage.setItem(
        "forum_imageUrlsThumbnail",
        JSON.stringify(updated)
      );
      return updated;
    });
  }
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
useEffect(() => {
    if (isModalOpen) {
        // Disable background scroll
        document.body.style.overflow = 'hidden';
    } else {
        // Re-enable scroll
        document.body.style.overflow = '';
    }

    // Clean up on unmount
    return () => {
        document.body.style.overflow = '';
    };
}, [isModalOpen]);



useEffect(() => {
    if (isModalOpen1) {
        // Disable background scroll
        document.body.style.overflow = 'hidden';
    } else {
        // Re-enable scroll
        document.body.style.overflow = '';
    }

    // Clean up on unmount
    return () => {
        document.body.style.overflow = '';
    };
}, [isModalOpen1]);






  // Improved scroll handler with better debouncing
  useEffect(() => {
    let timeoutId = null;
    
    const handleScroll = () => {
      // Clear previous timeout
      if (timeoutId) clearTimeout(timeoutId);
      
      // Set new timeout
      timeoutId = setTimeout(() => {
        const scrollTop = document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;
        
        // Check if we're near the bottom of the page
        if (scrollTop + clientHeight >= scrollHeight - 500) {
          if (hasMorePostsRef.current && !isFetchingRef.current && !isLoading) {
            fetchPosts(false);
          }
        }
      }, 150);
    };

    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isLoading, fetchPosts]);

  // Navigate to user profile
  const slugify = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

const navigateToUserDetails = (item) => {
  const slug = slugify(item.author || "");

  if (item.user_type === "company") {
    sessionStorage.setItem(
      "admin_selected_company",
      JSON.stringify({
        company_id: item.user_id,
        company_name: item.author,
      })
    );

    router.push(`/company-dashboard/company/${slug}`);
  } else {
    localStorage.setItem("USER_PROFILE_ID", item.user_id);
    router.push(`/company-dashboard/users/${slug}`);
  }
};


  // Increment view count
  const incrementViewCount = async (forumId) => {
    if (!forumId) return;
    if (alreadyViewed.includes(forumId)) {
      console.warn("View count already incremented for this forum post");
      return;
    }
    try {
      await apiClient.post('/forumViewCounts', {
        command: 'forumViewCounts',
        forum_id: forumId,
      });
      alreadyViewed.push(forumId);
    } catch (error) {
      console.error("Error incrementing view count", error);
    }
  };

const [forumId, setForumId] = useState(null); // store current forum id

const handleEditForum = async (item) => {
  await fetchPostData(item.forum_id); // fetch post data to prefill modal
  setForumId(item.forum_id);          // store forum_id in state
  setIsModalOpen1(true);               // open modal
};

  // Handle post deletion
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
          setPosts(prev => prev.filter(post => post.forum_id !== forum_id));
   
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
    setHasMorePosts(false);
    await fetchImagesForPosts(results);
    setPosts(results);
  };

  useEffect(() => {

    if (searchQuery.trim().length === 0) {
      fetchPosts(true)
    }
  }, [searchQuery]);
  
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

  const fileType = selectedFile.type;

  // 🚫 BLOCK GIF IMAGES
  if (fileType === "image/gif") {
    toast.error("GIF images are not allowed");
    event.target.value = "";
    setSelectedFile(null);
    setSelectedFileType("");
    return;
  }

  // ✅ ALLOWED TYPES
  const allowedImages = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const allowedVideos = [
    "video/mp4",
    "video/webm",
  ];

  const isAllowedImage = allowedImages.includes(fileType);
  const isAllowedVideo = allowedVideos.includes(fileType);

  if (!isAllowedImage && !isAllowedVideo) {
    toast.error("Only JPG, PNG, WEBP images and MP4, WEBM videos are allowed");
    event.target.value = "";
    return;
  }

  // 🎥 VIDEO CHECK
  if (isAllowedVideo) {
    const videoElement = document.createElement("video");
    videoElement.preload = "metadata";

    videoElement.onloadedmetadata = () => {
      window.URL.revokeObjectURL(videoElement.src);

      if (videoElement.duration > 1800) {
        toast.error("Video duration exceeds 30 minutes");
        setSelectedFile(null);
        setSelectedFileType("");
      } else {
        setSelectedFile(selectedFile);
        setSelectedFileType(fileType);
      }
    };

    videoElement.onerror = () => {
      toast.error("Invalid video file");
      setSelectedFile(null);
      setSelectedFileType("");
    };

    videoElement.src = URL.createObjectURL(selectedFile);
    return;
  }

  // 🖼 IMAGE CASE (JPG / PNG / WEBP)
  setSelectedFile(selectedFile);
  setSelectedFileType(fileType);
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

    // 🔥 clear ONLY edited post cache
    sessionStorage.removeItem("forum_imageUrls");
    sessionStorage.removeItem("forum_imageUrlsProfile");
    sessionStorage.removeItem("forum_imageUrlsThumbnail");

    await fetchPosts(true); // ✅ refresh posts properly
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

  const handleCancelAction = () => {
    let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ")
    if (confirm) {
      router.back()
    }
  }



  // Main render
  return (
    <div className="flex flex-col sm:flex-row justify-center py-2 bg-[#f5f5f5] mx-auto w-full ">

      {/* Sidebar*/}
      <div className="w-full md:w-2/12 bg-bme_white p-3 pt-3 mt-3 mb-8 rounded-lg h-auto md:h-screen sticky top-24 space-y-6 hidden lg:block border border-gray-300">
        <div className="flex flex-col justify-between gap-2 items-center mb-6">
          {/* Search */}
          <div className="max-w-sm w-full mt-4 mx-auto sm:mt-0">
            <div className="relative">
              <SearchComponent
                searchKeys={['forum_body']}
                onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                onSearchResults={handleSearchResults}
                searchQuery={searchQuery}
                endpoint='/searchForumPosts'
                command='searchForumPosts'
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

          {/* Filter Buttons */}
          <div className="w-full mt-1">
            <button
              onClick={() => setChoice('latest')}
              className={`flex w-full items-center justify-center custom-btn text-center ${choice === "latest" ? "bg-bme_blue text-white hover:bg-bme_blue font-bold hover:text-white" : "bg-bme_white"}`}
            >
              All posts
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

            <div   onClick={() => setIsModalOpen(true)} className="flex flex-col items-end justify-end m-0 space-x-2 md:space-x-4 w-full max-w-md p-0">
              <textarea
                className="w-full p-3 mt-4 text-base border bme-input border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bme_blue "
                placeholder="Share your thoughts..."
                rows="2"
              />
              <div className="flex items-center justify-center space-x-2 mt-3">
                <button
                      onClick={() => setIsModalOpen(true)}
                  className="flex items-center justify-center px-3 py-2 bg-bme_blue text-white rounded-3xl focus:outline-none transition-all "
                >
                  Import  <FaImages className="font-bold ml-1 fill-white" />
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
                searchKeys={['forum_body']}
                onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                onSearchResults={handleSearchResults}
                searchQuery={searchQuery}
                endpoint='/searchForumPosts'
                command='searchForumPosts'
                placeholder='Search ..'
                showCount={true}
              />
            </div>
          </div>
          <div className="flex justify-center items-center w-full gap-2 mt-4">
            <div className="w-full">
              <button
                onClick={() => setChoice('latest')}
                className={`flex w-full items-center justify-center custom-btn text-center ${choice === "latest" ? "bg-bme_blue text-white hover:bg-bme_blue font-bold hover:text-white" : "bg-bme_white"}`}
              >
                Posts
              </button>
            </div>

            <div className="w-full">
              <button
                onClick={() => setChoice('mypost')}
                className={`flex w-full items-center justify-center custom-btn text-center ${choice === "mypost" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"}`}
              >
                My posts
              </button>
            </div>
            


            <div className="w-full">
              <button
               onClick={() => setIsModalOpen(true)}
                className={`flex w-full items-center justify-center custom-btn text-center ${choice === "shared" ? "bg-bme_blue text-white font-bold hover:bg-bme_blue hover:text-white" : "bg-bme_white"}`}
              >
               share a post
              </button>
            </div>

            
          </div>


        </div>

        {/* Loading State */}


        {/* Posts List */}
        {posts?.map((item, index) => {
          return (
            <div key={`${item.forum_id}-${index}`}>
              <RenderPostItem
                item={item}
                user={user}
                index={index}
                userProfileImage={userProfileImage}
                imageUrls={imageUrls}
                imageUrlsProfile={imageUrlsProfile}
                imageUrlsThumbnail={imageUrlsThumbnail}
                setDefaultImage={setDefaultImage}
                handleEditForum={handleEditForum}
                handleDelete={handleDelete}
                navigateToUserDetails={navigateToUserDetails}
                incrementViewCount={incrementViewCount}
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
        ) : hasMorePosts && isFetching ? (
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
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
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
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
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
  );
};

export default CompanyForumList;