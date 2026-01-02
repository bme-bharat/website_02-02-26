'use client'

import React, { useState, useEffect, useContext, useRef, useLayoutEffect } from 'react';
import { FaComment, FaShareAlt, FaEdit, FaImages, FaTrash, FaFilePdf, FaFileWord, FaFileExcel } from 'react-icons/fa';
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

const Client_GlobalResourcePage = ({ resource, post, post_image_url, author_image_url, noPostsFound }) => {
  const router = useRouter();
  const { user } = useContext(AuthContext);


  const titleSlug = item?.title
    ?.slice(0, 25)
    .trim()
    .replace(/\s+/g, "-");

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
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp'];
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
        className="w-full flex flex-col bg-bme_white rounded-lg shadow-md mb-6"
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
                        handleEditresource(item, post_image_url);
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
                    const postUrl = `${window.location.origin}/Resource/${item.resource_id}/${titleSlug}`;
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
      <div className="flex flex-col sm:flex-row justify-center bg-bme_grey mx-auto max-w-bme min-h-screen">

        {/*right side search and post */}
        <div className="w-full md:w-2/12 bg-bme_white rounded-lg mt-3 mb-6 border border-gray-300 p-3 h-screen sticky top-32 space-y-6 hidden lg:block">

          <div className="flex flex-col justify-between items-center mb-6 ">

            {/* right side: Post Textbox and Import Media Button */}
            <div className="flex flex-col items-end justify-end m-0 space-x-2 md:space-x-4 w-full max-w-md p-0">
              <textarea
                className="w-full p-3 mt-4 text-base border border-gray-300 rounded-lg bme-input focus:outline-none focus:ring-2 focus:ring-bme_blue "
                placeholder="Write your post here..."
                rows="2"
              />
              <div className="flex items-center justify-center space-x-2 mt-3">
                <button
                  onClick={() => navigateToresourcePost()}
                  className="flex items-center   justify-center px-2 py-2 bg-bme_blue text-white rounded-lg  focus:outline-none transition-all"
                >
                  Import  <FaImages className="font-bold ml-1" style={{ fill: 'white' }} />
                </button>

                <button
                  onClick={() => navigateToresourcePost()}
                  className="flex items-center justify-center px-3 py-2 bg-bme_blue text-white rounded-3xl focus:outline-none transition-all"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>


        {/*1 Main Content: Post Details */}
        <div className="w-full sm:w-6/12 p-3 md:p-6 md:pt-0 space-y-3">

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
        <CustomToastContainer />
      </div>
    </>
  );
};


export default Client_GlobalResourcePage;