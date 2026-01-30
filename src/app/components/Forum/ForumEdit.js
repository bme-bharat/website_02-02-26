'use client'
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import LoaderButton from '@/app/components/LoaderButton';
import apiClient from '@/app/utils/apiClient';
import { FaPencil } from 'react-icons/fa6';
import compressImage from '@/app/components/ImageCompressor';
import { FaCloudUploadAlt, FaTimes, FaTrash } from 'react-icons/fa';
import { FiImage, FiVideo } from 'react-icons/fi';
import RichTextEditor from '@/app/components/textEditor/RichTextEditor';
import Loader from '@/app/components/Loader';
import { v4 as uuidv4 } from 'uuid';

const ForumEdit = () => {
  
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(false);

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

  const user_id = user.user_id || user.company_id;

  const [imageUrl, setImageUrl] = useState('')
  const searchParams = useSearchParams()

  const forum_idStr = searchParams.get('forum_id');
  const forum_id = forum_idStr ? decodeURIComponent(forum_idStr) : null;

  const [file, setFile] = useState("");
  const [fileType, setFileType] = useState('');
  const [fileKey, setFileKey] = useState("");
  const [thumbnail_fileKey, setThumbnailFileKey] = useState("");
  const [extraData, setExtraData] = useState("");

  const [fileRemoved, setFileRemoved] = useState(false)

  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [postData, setPostData] = useState({
    body: ''
  });

 
  useEffect(() => {
    if (!user) {
      toast.error("Please log in to update an article.");
      return;
    }

  }, [user]);

  const fetchPosts = async (forum_id) => {
    setFetchLoading(true);
    try {
      const response = await apiClient.post("/getForumPost", {
        command: "getForumPost",
        forum_id: forum_id,
        user_id: user_id,
      });

      let forum = response.data.response[0] || {};
      if (forum.length === 0) {
        setPostData({
          body: ''
        });
      } else {
        setPostData({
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
            setFileKey(forum?.fileKey);
          }
        } catch (error) {
          console.error("Error getting signed URL for post:", error);
        }
      }
      if (forum?.thumbnail_fileKey) {
        setThumbnailFileKey(forum?.thumbnail_fileKey);
      }
      if (forum?.extraData) {
        setExtraData(forum?.extraData);
      }
    } catch (error) {
      console.error("Error fetching posts", error);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(forum_id);
  }, [forum_id]);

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
        toast.error("iled to compress image.");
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

  const handleDelete = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteForumPost', {
          command: "deleteForumPost",
          user_id: user_id,
          forum_id: forum_id,
        });
        if (fileKey) {
          const res = await apiClient.post(
            "/deleteFileFromS3",
            {
              command: "deleteFileFromS3",
              key: fileKey,
            }
          );
        }
        if (thumbnail_fileKey) {
          const res = await apiClient.post(
            "/deleteFileFromS3",
            {
              command: "deleteFileFromS3",
              key: thumbnail_fileKey,
            }
          );
        }

        if (response.data.status === 'success') {
          toast.success("The post has been successfully deleted.");
          router.back()
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };

  const isHtmlContentEmpty = (html) => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    return temp.textContent.trim() === "";
  };

  const handlePostUpdate = async (event) => {
    setLoading(true)
    event.preventDefault();
    try {

      let finalFile = file;
      let finalFileType = fileType;
      let uploadedFileKey = {
        fileKey: fileKey || '',
        thumbnail_fileKey: thumbnail_fileKey || '',
        extraData: extraData || []
      }
      uploadedFileKey.fileKey = fileKey || "";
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
        await deleteFileFromS3(uploadedFileKey?.fileKey)
        await deleteFileFromS3(uploadedFileKey?.thumbnail_fileKey)
        uploadedFileKey.fileKey = ""
        uploadedFileKey.thumbnail_fileKey = ""
        uploadedFileKey.extraData = []
      }

      if (isHtmlContentEmpty(postData.body)) {
        toast.error("Description is required");
        return setLoading(false);
      }

      const postPayload = {
        command: 'updateForumPost',
        user_id: user_id,
        forum_id: forum_id,
        forum_body: postData.body?.trim(),
        fileKey: uploadedFileKey?.fileKey,
        extraData: uploadedFileKey?.extraData || [],
        thumbnail_fileKey: uploadedFileKey?.thumbnail_fileKey
      };

      const res = await apiClient.post('/updateForumPost', postPayload);

      if (res.data.status === 'SUCCESS') {
        toast.success(res.data.status_message);
        setTimeout(() => {
          router.back()

        }, 500);
      } else {
        toast.error(res.data.message || res.data.errorMessage);
      }
    } catch (error) {
      console.error('Error in handlePostUpdate:', error.message);
      toast.error('An error occurred while updating the post.');
    } finally {
      setLoading(false)
    }
  };

  // if (loading) {
  //   return <Loader />;
  // }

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
    setFileRemoved(true)
    setImageUrl('/assets/images/defaultImage.jpg')
    const fileInput1 = document.getElementById('file-upload');
    if (fileInput1) fileInput1.value = '';
  };

  const handleCancel = () => {
    let confirm = window.confirm("All unsaved changes will be discarded. Do you want to continue? ")
    if (confirm) {
      router.back()
    }
  }

  if (fetchLoading) return <Loader />

  return (
    <div className="w-full py-6 md:py-10 min-h-screen mx-auto bg-bme_grey">
      <div className="max-w-3xl w-[90%] md:w-full mx-auto bg-bme_white rounded-xl shadow-sm p-6 md:p-8">
        <h1 className="text-2xl md:text-2xl font-bold text-bme_blue mb-6">Edit post</h1>
        <hr className="-mt-4 mb-6 border-gray-300" />

        <form onSubmit={handlePostUpdate}>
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
            <label className="block mb-3  font-medium text-bme_blue">
              Update media (Optional)
            </label>

            <input
              id="file-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
              onChange={handleFileChange}
              className="hidden"
            />

            {!file ? (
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
                      onClick={clearImage}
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
                {file.type.startsWith("image/") ? (
                  <div className="relative rounded-lg overflow-hidden bme-card-border">
                    <img
                      src={URL.createObjectURL(file)}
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
                      <source src={URL.createObjectURL(file)} type={file.type} />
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
                  onClick={clearImage}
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
              disabled={loading || compressing || uploading}
              className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center custom-btn`}
            >
              {(compressing || uploading || loading) && <LoaderButton />}
              {compressing ? "Compressing..." : uploading ? "Uploading..." : loading ? "Updating..." : "Save changes"}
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

export default ForumEdit;