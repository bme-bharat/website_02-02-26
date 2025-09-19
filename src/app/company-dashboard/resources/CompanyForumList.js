'use client'
import React, { useEffect, useState, useContext, useRef, useCallback, useLayoutEffect } from "react";
import { FaComment, FaEdit, FaEllipsisV, FaExpandAlt, FaFileExcel, FaFilePdf, FaFileWord, FaImages, FaPlus, FaThumbsUp, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import { FaShareAlt } from 'react-icons/fa';
import { FacebookShareButton, TwitterShareButton, LinkedinShareButton, FacebookIcon, TwitterIcon, LinkedinIcon, WhatsappShareButton, WhatsappIcon } from 'next-share';
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import LoaderButton from "@/app/components/LoaderButton";
import { FiFileText } from "react-icons/fi";
import Loader from "@/app/components/Loader";
import { formatDate } from "@/app/utils/formatDate";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import SearchComponent from "@/app/utils/searchComponent";
import RichTextDisplay from "@/app/components/textEditor/RichTextDisplay";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import ImageZoomModal from "@/app/utils/ImageZoomModal";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

const UserResourceList = () => {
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
  const user_id = user.company_id
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [fileUrls, setFileUrls] = useState({})
  const [imageUrlsProfile, setImageUrlsProfile] = useState({})
  const [imageUrlsThumbnail, setImageUrlsThumbnail] = useState({});

  const [noPostsFound, setNoPostsFound] = useState(false);
  const [postText, setPostText] = useState('');
  const [userProfileImage, setUserProfileImage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')


  // testing field

  // pagination 🔥
  const POSTS_PER_PAGE = 5;
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext)

  const [isFetching, setIsFetching] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(false);

  // for search and count
  const [allresources, setAllresources] = useState([]);

  const fetchMorePosts = async () => {
    if (lastEvaluatedKey) {
      setIsFetching(true);
    } else {
      setLoading(true)
    }
    try {
      const response = await apiClient.post("/getAllResourcePosts", {
        command: "getAllResourcePosts",
        lastEvaluatedKey: lastEvaluatedKey,
        limit: POSTS_PER_PAGE,
      });

      const { data } = response;
      if (data.status === "success") {
        let posts = response.data.response
        setFilteredPosts((prevPosts) => [...prevPosts, ...data.response]);
        setAllresources((prev) => [...prev, ...data.response])
        setHasMorePosts(data.response?.length === POSTS_PER_PAGE);
        setLastEvaluatedKey(response.data.lastEvaluatedKey)
        if (response.data.lastEvaluatedKey !== null) {
          setIsFetchingMoreContext(true)
        } else {
          setIsFetchingMoreContext(false)
        }
        let fileUrl = {}
        let authorUrls = {}
        let newImageUrlsThumbnail = {}
        await Promise.all(
          posts.map(async (post) => {
            if (post.fileKey) {
              try {
                const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                  command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                  key: post.fileKey,
                });
                const img_url = res.data;
                if (img_url) {
                  fileUrls[post.resource_id] = img_url
                  fileUrl[post.resource_id] = img_url
                }
              } catch (error) {
                console.error("Error getting signed URL for post:", error);
              }
            }
            if (post.author_fileKey) {
              try {
                const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                  command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                  key: post.author_fileKey,
                });
                const img_url = res.data;
                if (img_url) {
                  imageUrlsProfile[post.resource_id] = img_url
                  authorUrls[post.resource_id] = img_url
                }
              } catch (error) {
                console.error("Error getting signed URL for post:", error);
              }
            }          // Fetch thumbnail if exists
            if (post.thumbnail_fileKey) {
              const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: post.thumbnail_fileKey,
              });
              if (res.data) newImageUrlsThumbnail[post.resource_id] = res.data;
            }

          })
        );
        setFileUrls((prev) => ({ ...prev, ...fileUrl }))
        setImageUrlsProfile((prev) => ({ ...prev, ...authorUrls }))
        setImageUrlsThumbnail((prev) => ({ ...prev, ...newImageUrlsThumbnail }))
      } else {
        toast.error(data.status_message || "Failed to load posts.");
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
      toast.error("An error occurred while fetching posts.");
    } finally {
      setLoading(false)
      setIsFetching(false)
    }
  };

  // as searchQuery.length === 0 only fetches once again
  // useEffect(() => {
  //   fetchMorePosts()
  // }, [user])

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
          fetchMorePosts(false);
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMorePosts, isFetching, fetchMorePosts]);

  // pagination ends here 

  // Refs for post scrolling
  const postRefs = useRef([]);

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
      return "/assets/images/company-defaultImage.jpg";
    }
  };


  //getting user profile for comment 

  const fetchUserProfileImage = async () => {
    if (user.fileKey) {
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
  }, [user.fileKey])



  const navigateToUserDetails = (user_id, user_type) => {
    if (user_type) {
      const path = user_type === 'company'
        ? `/company-dashboard/company/${user_id}`
        : `/company-dashboard/users/${user_id}`;
      router.push(path);
    }
  };

  const handleEditresource = (item, imageUrls) => {
    router.push(`/company-dashboard/resources/edit/?resource_id=${encodeURIComponent(item?.resource_id)}`);
  
  }

  const handleDelete = async (item) => {
    const resource_id = item.resource_id
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteResourcePost', {
          command: "deleteResourcePost",
          user_id: user_id,
          resource_id: resource_id,
        });
        if (item.fileKey) {
          const res = await apiClient.post(
            "/deleteFileFromS3",
            {
              command: "deleteFileFromS3",
              key: item.fileKey,
            }
          );
        }
        if (response.data.status === 'success') {
          setFilteredPosts((prevPosts) => {
            return prevPosts.filter(post => post.resource_id !== resource_id);
          });
          toast.success("The resource post has been successfully deleted.");
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };


  // Render individual post
  const RenderPostItem = ({ item, index }) => {
    const videoRef = useRef(null);
    const fileUrl = fileUrls[item.resource_id];
    const fileKey = item?.fileKey || null;
    const imageUrlProfile = imageUrlsProfile[item.resource_id];
    const imageUrlThumbnail = imageUrlsThumbnail[item.resource_id] || `https://www.whitescreen.online/image/white-background.png`;

    // Define the extensions for video, image, and other types
    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp'];
    const documentExtensions = ['.pdf', '.msword', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.csv', '.vnd.openxmlformats-officedocument.presentationml.presentation', '.vnd.openxmlformats-officedocument.wordprocessingml.document', '.vnd.ms-excel', '.plain'];

    const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));
    const isImage = item.fileKey && imageExtensions.some(ext => item.fileKey.endsWith(ext));
    const isDocument = item.fileKey && documentExtensions.some(ext => item.fileKey.endsWith(ext));
    const postUrl = `${window.location.origin}/Resource/${item.resource_id}`;

    const getFileIcon = () => {
      if (fileKey.endsWith(".pdf")) return <FaFilePdf className="text-red-600 w-6 h-6" />;
      if (fileKey.endsWith(".doc") || fileKey.endsWith(".docx") || fileKey.endsWith(".msword") || fileKey.endsWith(".vnd.openxmlformats-officedocument.wordprocessingml.document"))
        return <FaFileWord className="text-blue-600 w-6 h-6" />;
      if (fileKey.endsWith(".xls") || fileKey.endsWith(".xlsx"))
        return <FaFileExcel className="text-green-600 w-6 h-6" />;
      return <FiFileText className="text-text_grey w-6 h-6" />;
    };

    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [commentsCount, setCommentsCount] = useState(false);

    const toggleCommentsSection = () => {
      setIsCommentsOpen(!isCommentsOpen);
    };

    //  read more //
    const [isExpanded, setIsExpanded] = useState(false);
    const toggleExpand = () => {
      setIsExpanded(!isExpanded);
    };

    const getPreviewText = (text) => {
      const words = text?.split(" ");
      return words?.slice(0, 50)?.join(" ");
    };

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

    if (loading) return <Loader />

    const urlPattern = /https?:\/\/[^\s]+/;

    // read more functionality for rich text
    const wordLimit = 50;
    const words = item?.resource_body?.split(" ") || [];
    const shouldTruncate = words.length > wordLimit;
    const truncatedContent = words.slice(0, wordLimit).join(" ") + "...";

    return (
      <div
        ref={(el) => (postRefs.current[index] = el)}
        className="w-full flex flex-col bg-bme_white rounded-lg border border-gray-300"
      >
        <div className="flex p-4 pb-1 border-b h-[60px]">
          {/* <img
            src={imageUrlProfile || setDefaultImage(item?.user_type, item?.author_gender, item?.author_fileKey)}
            alt="Author image"
            onClick={() => navigateToUserDetails(item?.user_id, item?.user_type)}
            className="w-10 h-10 rounded-full object-cover"
          /> */}

          <div className="flex justify-center items-center">
            <UserProfileImage fileKey={item.author_fileKey} imageUrl={imageUrlProfile} name={item.author} size={40} />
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
                >
                  <RichTextDisplay content={item?.author} searchQuery={searchQuery} />
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateToUserDetails(item?.user_id, item?.user_type);
                  }}
                  className="text-sm text-text_grey -mt-1"
                >
                  <RichTextDisplay content={item?.author_category} searchQuery={searchQuery} className="text-sm text-text_grey " />
                </span>
              </div>
              <div>
                <div className="flex space-x-1 items-end justify-end">
                  {item.user_id === user_id && (
                    <button
                      className=" "
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditresource(item, fileUrl);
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
            {isVideo ? (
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
            ) : isImage ? (
              <img
                src={fileUrl}
                alt={item.title}
                onContextMenu={(e) => e.preventDefault()}
                onClick={() => openModal(fileUrl, item.fileKey)}
                onError={(e) => {
                  console.error("Video failed to load:", e.target.error);
                  e.target.style.display = "none";
                }}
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

  const handleTextChange = useCallback((e) => {
    setPostText(e.target.value);
  }, []);

  // Handle navigation and sending post text
  const navigateToresourcePost = useCallback(() => {
    router.push('/company-dashboard/resources/post');
  });

  const navigateToresourceDetails = (resource_id) => {
    router.push(`/company-dashboard/resources/${resource_id}`)
  }

  const getImageUrls = async (resources) => {
    let urlsObject = {};
    await Promise.all(resources.map(async (resource) => {

      if (resource?.fileKey) {
        try {
          const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: resource?.fileKey,
          });
          const img_url = await res.data;
          if (img_url) {
            urlsObject[resource.resource_id] = img_url;
            fileUrls[resource.resource_id] = img_url;
          }
        } catch (error) {
          console.error('Error fetching image URL:', error);
        }
      }
    }));
  }

  const handleSearchResults = async (results) => {
    setLastEvaluatedKey(null);
    await getImageUrls(results);
    setFilteredPosts(results);
  };

  useEffect(() => {
 
    if (searchQuery.trim().length === 0) {
      fetchMorePosts()
    }
  }, [searchQuery]);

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

  return (
    <div className="flex flex-col sm:flex-row justify-center bg-bme_grey mx-auto max-w-bme pb-36">

      {/*right side search and post */}
      <div className="w-full md:w-2/12 bg-bme_white rounded-lg mt-3 mb-6 border border-gray-300 p-3 h-screen sticky top-24 space-y-6 hidden lg:block">

        <div className="flex flex-col justify-between items-center mb-6 ">
          <div className=" max-w-sm w-full mt-4 mx-auto sm:mt-0 ">
            <div className="relative ">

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
                <p className="mb-6 -mt-3 text-text_grey">
                  {filteredPosts?.length} resources found
                </p>
              )}

            </div>

          </div>

          {/* right side: Post Textbox and Import Media Button */}
          <div onClick={() => {
            router.push('/company-dashboard/resources/post')
          }} className="flex flex-col items-end justify-end m-0 space-x-2 md:space-x-4 w-full max-w-md p-0">
            <textarea
              className="w-full p-3 text-base border border-gray-300 rounded-lg bme-input focus:outline-none focus:ring-2 focus:ring-bme_blue "
              placeholder="Write your post here..."
              rows="2"
              value={postText} // Bind textarea value to state
              onChange={handleTextChange}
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

      {/* Posts Feed */}
      <div className="w-full sm:w-10/12 md:w-7/12 p-3 md:p-6 md:pt-0 space-y-3">
        <div className="flex flex-col mt-3 sm:mt-0 justify-between items-center mb-6 lg:hidden">
          <div onClick={() => {
            router.push('/company-dashboard/resources/post')
          }} className="flex relative items-center space-x-2 md:space-x-4 md:max-w-md w-full bg-bme_white p-0 mb-3 mt-2">
            <textarea
              className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bme_blue"
              placeholder="Write your post here..."
              rows="1"
              value={postText} // Bind textarea value to state
              onChange={handleTextChange}
            />
            <button
              onClick={() => navigateToresourcePost()}
              className="flex items-center absolute right-2 sm:right-25 justify-center px-2 py-2 bg-bme_blue text-white rounded-lg  focus:outline-none transition-all"
            >
              Import  <FaImages className="font-bold ml-1" style={{ fill: 'white' }} />
            </button>

            <button
              onClick={() => navigateToresourcePost()}
              className="hidden md:flex absolute right-2 items-center justify-center px-3 py-2 bg-bme_blue text-white rounded-3xl focus:outline-none transition-all"
            >
              Post
            </button>


          </div>

          {/* middle: Search */}
          <div className=" md:max-w-md w-full mx-auto ">
            <div className="relative ">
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
                <p className="mb-6 -mt-3 text-text_grey">
                  {filteredPosts?.length} resources found
                </p>
              )}
            </div>


          </div>
        </div>

        {loading && (<Loader />)}

        {filteredPosts?.map((item, index) => (
          <RenderPostItem key={`${item.resource_id}-${index}`} item={item} index={index} />
        ))}

        {lastEvaluatedKey && (
          <div className="text-center mt-6">
            <LoaderButton />
            <p className="text-text_grey">Loading more resources...</p>
          </div>
        )}

        {noPostsFound && (
          <div className="text-center py-4 text-h1 text-text_grey">No posts found</div>
        )}

      </div>

      {/* Sidebar (only visible on larger screens) */}
      <div className="w-full md:w-3/12 bg-bme_white mt-3 mb-6 rounded-lg border border-gray-300 p-6 hidden md:block h-screen sticky top-24">
        <div className="relative">
          <h2 className="text-h1 font-semibold mb-4">Resources ℹ️</h2>

          {loading && <Loader />}

          {/* Scrollable content */}
          <div className="space-y-4 max-h-[70vh] pb-8 overflow-auto scrollbar-hide pr-2">
            {allresources?.map((item, index) => (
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

      {isModalOpen && fileUrls && (
        <ImageZoomModal
          imageUrl={modalImage}
          isOpen={isModalOpen}
          onClose={closeModal}
          defaultImage={'/assets/images/product-defaultImage.webp'}
        />
      )}

      <CustomToastContainer />
    </div>
  );
};

export default UserResourceList;