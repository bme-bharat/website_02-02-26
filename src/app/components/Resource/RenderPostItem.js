import { useRef, useState, useEffect } from "react";
import { FaFileExcel, FaFilePdf, FaFileWord, FaTrash } from "react-icons/fa6";
import { FaEdit, FaShareAlt } from "react-icons/fa";
import { FacebookShareButton, TwitterShareButton, LinkedinShareButton, FacebookIcon, TwitterIcon, LinkedinIcon, WhatsappShareButton, WhatsappIcon } from 'next-share';
import { formatDate } from "@/app/utils/formatDate";
import { toast } from "react-toastify";
import RichTextDisplay from "@/app/components/textEditor/RichTextDisplay";
import ImageZoomModal from "@/app/utils/ImageZoomModal";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import { FiFileText } from "react-icons/fi";

export const RenderPostItem = ({ item, user, searchQuery, user_id, user_type, imageUrls, imageUrlsProfile, imageUrlsThumbnail, setDefaultImage, handleDelete, navigateToUserDetails, handleEditResource }) => {
  const postRef = useRef(null);
  const videoRef = useRef(null);
  const fileUrl = imageUrls[item.resource_id];

  const imageUrlProfile = imageUrlsProfile[item.resource_id];
  const imageUrlThumbnail = imageUrlsThumbnail[item.resource_id] || `https://www.whitescreen.online/image/white-background.png`;

  // Define the extensions for video, image, and other types
  const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp'];
  const documentExtensions = ['.pdf', '.msword', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.csv', '.vnd.openxmlformats-officedocument.presentationml.presentation', '.vnd.openxmlformats-officedocument.wordprocessingml.document', '.vnd.ms-excel', '.plain'];
    const titleSlug = item?.title
    ?.slice(0, 25)
    .trim()
    .replace(/\s+/g, "-");
  const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));
  const isImage = item.fileKey && imageExtensions.some(ext => item.fileKey.endsWith(ext));
  const isDocument = item.fileKey && documentExtensions.some(ext => item.fileKey.endsWith(ext));
  const postUrl = `${window.location.origin}/Resource/${item.resource_id}/${titleSlug}`;



  const getFileIcon = (fileKey) => {
    if (fileKey) {
      if (fileKey.endsWith(".pdf")) return <FaFilePdf className="text-red-600 w-6 h-6" />;
      if (fileKey.endsWith(".doc") || fileKey.endsWith(".docx") || fileKey.endsWith(".msword") || fileKey.endsWith(".vnd.openxmlformats-officedocument.wordprocessingml.document"))
        return <FaFileWord className="text-blue-600 w-6 h-6" />;
      if (fileKey.endsWith(".xls") || fileKey.endsWith(".xlsx"))
        return <FaFileExcel className="text-green-600 w-6 h-6" />;
    }
    return <FiFileText className="text-text_grey w-6 h-6" />;
  };

  // modal thing
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');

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


  // Read more functionality
  const [isExpanded, setIsExpanded] = useState(false);
  const toggleExpand = () => setIsExpanded(!isExpanded);

  // read more functionality for rich text
  const wordLimit = 50;
  const words = item?.resource_body?.split(" ") || [];
  const shouldTruncate = words.length > wordLimit;
  const truncatedContent = words.slice(0, wordLimit).join(" ") + "...";

  // Video auto-play/pause on visibility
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


  return (
    <div className="w-full flex flex-col bg-bme_white rounded-lg shadow-md mb-4 border border-gray-300" ref={postRef} data-post-id={item.resource_id}>
      {/* Post Header */}
      <div className="flex p-4 pb-1 border-b h-[60px]">
        <div className="flex justify-center items-center">
          <UserProfileImage fileKey={item.author_fileKey} imageUrl={imageUrlProfile} name={item.author} size={35} />
        </div>

        <div className="ml-4 flex-1">
          <div className="flex justify-between">
            <div className="inline-flex flex-col justify-start mb-2 cursor-pointer">
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  navigateToUserDetails(item);
                }}
                className="font-bold text-base"
              >
                <SearchQueryHighlighter text={item?.author} query={searchQuery} maxLength={40} />
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  navigateToUserDetails(item);
                }}
                className="text-sm text-text_grey -mt-1"
              >
                <SearchQueryHighlighter text={item?.author_category} query={searchQuery} nonHighlightClass={"text-sm text-text_grey -mt-1"} />
              </span>
            </div>

            <div>
              <div className="flex space-x-1 items-end justify-end">
                {item.user_id === user_id && (
                  <button
                    className=" "
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditResource(item, fileUrl);
                    }}
                  >
                    <FaEdit className="w-5 h-5" />
                  </button>
                )}
                {(user.user_type === 'BME_ADMIN' || item.user_id === user_id) && (
                  <button
                    className=" "
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item);
                    }}
                  >
                    <FaTrash className="w-5 h-5" />
                  </button>
                )}
              </div>
              <div className="text-sm text-text_grey">{formatDate(item.posted_on)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Post Content */}
      <div className="p-4 pt-2">

        <p style={{ whiteSpace: "pre-wrap" }} className="font-bold text-h1 mb-1">
          <SearchQueryHighlighter text={item?.title} query={searchQuery} />
        </p>
        <div className="mb-4">
          {!isExpanded && shouldTruncate ? (
            <>
              <RichTextDisplay content={truncatedContent} searchQuery={searchQuery} />
              <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                Read more
              </span>
            </>
          ) : (
            <>
              <RichTextDisplay content={item.resource_body} searchQuery={searchQuery} />
              {/* {shouldTruncate && (
                              <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                                Read less
                              </span>
                            )} */}
            </>
          )}
        </div>

        <div
          className="w-full max-h-[400px] object-contain"
          style={{
            aspectRatio: item.extraData?.aspectRatio ?? 'auto',
          }}
        >
          {isVideo && fileUrl && fileUrl !== '' ? (
            <video
              ref={videoRef}
              src={fileUrl}
              alt={item.title}
              className="w-full  h-auto object-contain mb-3 sm:max-h-[400px]"
              controls
              controlsList="nodownload"
              onError={(e) => {
                console.error("Video failed to load:", e.target.error);
                e.target.style.display = "none";
              }}
              poster={imageUrlThumbnail}
              muted
            />
          ) : isImage && fileUrl && fileUrl !== '' ? (
            <img
              src={fileUrl}
              loading="lazy"
              decoding="async"
              alt={item.title}
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => openModal(fileUrl, item.fileKey)}
              onError={(e) => {
                console.error("Video failed to load:", e.target.error);
                e.target.style.display = "none";
              }}
              className="w-full h-auto object-contain sm:max-h-[400px]"
            />
          ) : isDocument && fileUrl && fileUrl !== '' ? (
            <div className="border rounded-lg p-4 shadow-md flex flex-col w-fit max-w-sm gap-5 items-center justify-between mx-auto">
              <div className="flex items-center space-x-3 max-w-sm">
                <span className="text-h1 font-medium break-words whitespace-normal text-center flex">
                  {getFileIcon(item?.fileKey)}
                </span>
                <span className="text-h1 font-medium break-words whitespace-normal text-center flex gap-1">
                  {item.title}
                </span>
              </div>
              <div className="space-x-3">
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="custom-btn"
                >
                  View
                </a>
                <a href={fileUrl} download className="custom-btn">
                  Download
                </a>
              </div>
            </div>

          ) : null}
        </div>
      </div>


      {/* Post Footer */}
      <div className=" pt-3 px-4">

        {/* Bottom Row - Action Buttons */}
        <div className=" border-t border-gray-200 flex justify-end items-end p-2">


          {/* Share Button (Mobile) */}
          <button className="sm:hidden flex items-center space-x-1 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors">
            <button
              onClick={() => {
                navigator.clipboard.writeText(postUrl).then(() => {
                  toast.info("Link copied to clipboard!");
                }).catch((error) => {
                  console.error("Failed to copy link: ", error);
                });
              }}
              className="p-1.5 rounded-full flex items-center gap-1 hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
              title="Copy link"
            >
              Share: <FaShareAlt className="w-4 h-4 text-gray-600" />
            </button>
            <WhatsappShareButton
              url={postUrl}
              title={item?.title}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
            >
              <WhatsappIcon size={20} round />
            </WhatsappShareButton>
          </button>

          {/* Share Buttons (Desktop) */}
          <div className="hidden sm:flex items-center space-x-2">
            <div className="flex space-x-1">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(postUrl).then(() => {
                    toast.info("Link copied to clipboard!");
                  }).catch((error) => {
                    console.error("Failed to copy link: ", error);
                  });
                }}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
                title="Copy link"
              >
                <FaShareAlt className="w-4 h-4 text-gray-600" />
              </button>
                  <LinkedinShareButton
                url={postUrl}
                title={item.title}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
              >
                <LinkedinIcon size={20} round />
              </LinkedinShareButton>
              <FacebookShareButton
                url={postUrl}
                quote={item.title}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
              >
                <FacebookIcon size={20} round />
              </FacebookShareButton>
              <WhatsappShareButton
                url={postUrl}
                title={item?.title}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
              >
                <WhatsappIcon size={20} round />
              </WhatsappShareButton>
              <TwitterShareButton
                url={postUrl}
                title={item.title}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
              >
                <TwitterIcon size={20} round />
              </TwitterShareButton>
          
            </div>
          </div>
        </div>
      </div>


      {/* modal sec */}
      {fileUrl && isModalOpen && (
        <>
          <ImageZoomModal
            imageUrl={modalImage}
            isOpen={isModalOpen}
            onClose={closeModal}
            defaultImage={setDefaultImage(user_type, user?.gender, user?.fileKey)}
          />
        </>
      )}
    </div >
  );
};