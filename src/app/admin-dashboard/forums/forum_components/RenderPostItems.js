import apiClient from "@/app/utils/apiClient";
import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { CommentSection } from "./CommentSection";
import { FaComment, FaTrash } from "react-icons/fa6";
import { FaEdit, FaPencilAlt, FaShareAlt } from "react-icons/fa";
import { FacebookShareButton, TwitterShareButton, LinkedinShareButton, FacebookIcon, TwitterIcon, LinkedinIcon, WhatsappShareButton, WhatsappIcon } from 'next-share';
import { formatDate } from "@/app/utils/formatDate";
import { toast } from "react-toastify";
import RichTextDisplay from "@/app/components/textEditor/RichTextDisplay";
import { DisplayReactions, ReactionsComponent } from "./ReactionsComponent";
import { EyeIcon } from "lucide-react";
import ImageZoomModal from "@/app/utils/ImageZoomModal";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

export const RenderPostItem = ({ item, user, user_id, user_type, userProfileImage, imageUrls, imageUrlsProfile, imageUrlsThumbnail, setDefaultImage, handleDelete, handleEditForum, incrementViewCount, navigateToUserDetails, handleAddtoLatest, handleAddtoTrending, searchQuery, comment_id, scrollToComment, reaction_id, highlightReaction }) => {
    const postRef = useRef(null);
    const videoRef = useRef(null);
  
    const imageUrl = imageUrls[item.forum_id];
    const imageUrlProfile = imageUrlsProfile[item.forum_id];
    const imageUrlThumbnail = imageUrlsThumbnail[item.forum_id] || `https://www.whitescreen.online/image/white-background.png`;
    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
    const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));

    const postUrl = item?.isTrending === "yes"
        ? `${window.location.origin}/trending/comment/${item.forum_id}`
        : `${window.location.origin}/latest/comment/${item.forum_id}`;

    const [isCommentsOpen, setIsCommentsOpen] = useState(scrollToComment ? true : false);
    const [commentsCount, setCommentsCount] = useState(0);

    const [reactionData, setReactionData] = useState(null);

    // Get comments count
    const getForumCommentsCount = async (forum_id) => {
        try {
            const res = await apiClient.post('/getForumCommentsCount', {
                command: 'getForumCommentsCount',
                forum_id: forum_id
            });
            return res.data.count || 0;
        } catch (error) {
            return 0;
        }
    };

    const updateCommentCount = async () => {
        const count = await getForumCommentsCount(item.forum_id);
        setCommentsCount(count);
    };

    // Toggle comments section
    const toggleCommentsSection = () => {
        setIsCommentsOpen(!isCommentsOpen);
        if (!isCommentsOpen) {
            incrementViewCount(item.forum_id);
        }
    };

    // Read more functionality
    const [isExpanded, setIsExpanded] = useState(false);
    const toggleExpand = () => setIsExpanded(!isExpanded);
    const urlPattern = /https?:\/\/[^\s]+/;

    // Format post text with URL detection
    const formatPostText = (text) => {
        const words = text?.split(" ");
        const previewWords = isExpanded ? words : words?.slice(0, 50);

        return previewWords?.map((word, index) => {
            if (urlPattern.test(word)) {
                return (
                    <a
                        key={index}
                        href={word}
                        className="cursor-pointer text-bme_blue underline"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {word}{" "}
                    </a>
                );
            }
            return word + " ";
        });
    };

    // read more functionality for rich text
    const wordLimit = 50;
    const words = item?.forum_body?.split(" ") || [];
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

    // update view count on visibility
    useEffect(() => {
        const handleIntersection = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target._viewCounted) {
                    incrementViewCount(item.forum_id);
                    entry.target._viewCounted = true;
                }
            });
        };

        const observer = new IntersectionObserver(handleIntersection, {
            threshold: 0.25, // 25% visible
            rootMargin: '100px' // Trigger 100px before entering viewport
        });

        if (postRef.current) {
            observer.observe(postRef.current);
            postRef.current._viewCounted = false;
        }

        return () => {
            if (postRef.current) {
                observer.unobserve(postRef.current);
            }
        };
    }, [item.forum_id]);

    // Initial comment count load
    useEffect(() => {
        updateCommentCount();
    }, [item.forum_id]);

    //Edit views dailogue for admin
    const [isEditViewsOpen, setIsEditViewsOpen] = useState(false);
    const [newViewsCount, setNewViewsCount] = useState(item.viewsCount || 0);
    const [finalviewsCount, setFinalViewCount] = useState(item.viewsCount || 0);

    const handleEditViews = () => {
        setIsEditViewsOpen(true);
    };

    const saveNewViewsCount = async () => {
        const newViewsCountToInt = parseInt(newViewsCount)
        if (isNaN(newViewsCountToInt) || newViewsCountToInt < 1) {
            toast.error("Please enter a valid views count.");
            return;
        }
        try {
            // API call to update views count
            const res = await apiClient.post("/forumViewCounts", {
                command: "forumViewCounts",
                forum_id: item.forum_id,
                custom_view_count: newViewsCountToInt,
            });
            if (res.data.statusCode === 200) {
                setFinalViewCount(newViewsCountToInt)
                toast.success("Views count updated successfully!");
                setIsEditViewsOpen(false);
            } else {
                toast.error("Views count updation failed!");
            }

        } catch (error) {
            console.error("Error updating views count:", error);
            toast.error("Failed to update views count.");
        }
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

    return (
        <div className="w-full flex flex-col bg-bme_white rounded-lg shadow-md mb-4 border border-gray-300" ref={postRef} data-post-id={item.forum_id}>
            {/* Post Header */}
            <div className="flex p-4 pb-1 border-b h-[60px]">
                <div className="flex justify-center items-center">
                    <UserProfileImage fileKey={item.author_fileKey} imageUrl={imageUrlProfile} name={item.author} size={40} />
                </div>
                <div className="ml-4 flex-1">
                    <div className="flex justify-between">
                      <div className="inline-flex flex-col justify-start mb-2 cursor-pointer">
  <div className="flex items-center gap-2">
    <span
      onClick={(e) => {
        e.stopPropagation();
        navigateToUserDetails(item?.user_id, item?.user_type);
      }}
      className="font-bold text-base"
    >
      <SearchQueryHighlighter text={item?.author} query={searchQuery} maxLength={40} />
    </span>

    {/* Trending badge inline */}
    {item.isTrending === "yes" && (
      <span className="bg-red-100 text-red-600 text-xs font-semibold px-2 py-0.5 rounded-full">
        🔥 Trending
      </span>
    )}
  </div>

  <span
    onClick={(e) => {
      e.stopPropagation();
      navigateToUserDetails(item?.user_id, item?.user_type);
    }}
    className="text-sm text-text_grey -mt-1"
  >
    <SearchQueryHighlighter
      text={item?.author_category}
      query={searchQuery}
      nonHighlightClass={"text-sm text-text_grey -mt-1"}
    />
  </span>
</div>

     
                        <div>
                            <div className="flex space-x-1 items-end justify-end">

                                {item.user_id === user_id && (
                                    <button
                                        className=" "
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditForum(item, imageUrl);
                                        }}
                                    >
                                        <FaEdit className="w-5 h-5" />
                                    </button>
                                )}
                                {user.user_type === 'BME_ADMIN' && (
                                    <button
                                        className=" "
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(item, imageUrl);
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
                            <RichTextDisplay content={item.forum_body} searchQuery={searchQuery} />
                            {/* {shouldTruncate && (
                                <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                                    Read less
                                </span>
                            )} */}
                        </>
                    )}
                </div>

                {/* Media Content */}
                <div
                    className="w-full max-h-[400px] object-contain"
                    style={{
                        aspectRatio: item.extraData?.aspectRatio ?? 'auto',
                    }}
                >
                    {isVideo ? (
                        <video
                            ref={videoRef}
                            src={imageUrl}
                            alt={item.title}
                            className="w-full h-auto object-contain mb-3 max-h-[400px]"
                            controls
                            controlsList="nodownload"
                            onError={(e) => {
                                console.error("Video failed to load:", e.target.error);
                                e.target.style.display = "none";
                            }}
                            muted
                            poster={imageUrlThumbnail}
                        />
                    ) : imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={item.title}
                            onClick={() => { openModal(imageUrl, item.fileKey) }}
                            onContextMenu={(e) => e.preventDefault()}
                            onError={(e) => e.target.style.display = "none"}
                            className="w-full h-auto object-contain max-h-[400px]"
                        />
                    ) : null}
                </div>
            </div>


            {/* Post Middle */}
            <div className=" pt-3 pb-2 px-4">
                {/* Top Row - Reactions and Stats */}
                <div className="flex justify-between items-center mb-3">
                    {/* Reactions */}
                    <div className="flex items-center space-x-2">
                        <DisplayReactions
                            reactions={reactionData}
                            forumId={item.forum_id}
                            reaction_id={reaction_id}
                            user_type={user_type}
                                     navigateToUserDetails={navigateToUserDetails}
                            highlightReaction={highlightReaction}
                        />
                    </div>

                    {/* Views and Comments */}
                    <div className="flex items-center  space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                            <EyeIcon className="w-4 h-4 mr-1" />
                            {finalviewsCount || 0}
                            <FaPencilAlt
                                onClick={handleEditViews}
                                className="cursor-pointer ml-2 text-text_grey w-3 h-3 fill:bme_grey underline"
                                title="Edit Views Count"
                            />
                        </span>
                        {/* <button
                            onClick={toggleCommentsSection}
                            className="flex items-center hover:text-blue-600 transition-colors dark:text-white"
                        >
                            <FaComment className="w-4 h-4 mr-1" /> {commentsCount}
                        </button> */}
                    </div>
                </div>

                {/* Bottom Row - Action Buttons */}
                <div className="flex justify-between items-center border-t pt-2 border-gray-200">
                    {/* Reaction Button */}
                    <button className="flex items-center space-x-1 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors">
                        <ReactionsComponent
                            forumId={item.forum_id}
                            userId={user_id}
                            onUpdate={setReactionData}
                        />
                    </button>

                    {/* Comment Button */}
                    <button
                        onClick={toggleCommentsSection}
                        className="flex items-center space-x-1 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
                    >
                        <FaComment className="text-gray-600 mr-1" />
                        {commentsCount}
                        <span className="">Comment</span>
                    </button>

                    <div>
                        {item.isTrending === "no" ? (<button onClick={(e) => {
                            e.stopPropagation();
                            handleAddtoTrending(item);
                        }} className="flex items-center custom-btn">
                            Add to trending 🔥
                        </button>) : (<button onClick={(e) => {
                            e.stopPropagation();
                            handleAddtoLatest(item);
                        }} className="flex items-center custom-btn">
                            Add to latest ℹ️
                        </button>)}
                    </div>

                    {/* Share Button (Mobile) */}
                    <button className="sm:hidden flex items-center space-x-1 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors">
                        <FaShareAlt className="text-gray-600" />
                        <span className="text-sm">Share</span>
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

            {/* Comment Input */}
            {!isCommentsOpen && (
                <div className="flex items-center space-x-2 md:space-x-4 p-4 pt-0" onClick={toggleCommentsSection}>
                    {/* <img
                        src={userProfileImage || setDefaultImage(user_type, user?.gender, user?.fileKey)}
                        alt="User image"
                        className="w-10 h-10 rounded-full object-cover"
                        onError={(e) => e.target.src = setDefaultImage(user_type, user?.gender)}
                    /> */}
                    <div className="flex justify-center items-center">
                        <UserProfileImage
                            fileKey={user.fileKey}
                            imageUrl={userProfileImage}
                            name={user.company_name || `${user.first_name} ${user.last_name}`}
                            size={40}
                        />
                    </div>
                    <textarea
                        placeholder="Write your comment .."
                        className="w-full p-2 pl-6 border rounded-3xl resize-none bme-input bme-input"
                        rows="1"
                        readOnly
                    />
                    <button className="px-3 py-1 bg-bme_blue text-white rounded-3xl">
                        Comment
                    </button>
                </div>
            )}

            {/* Comment Section */}
            {isCommentsOpen && (
                <CommentSection
                    user_id={user_id}
                    user_type={user_type}
                    user={user}
                    setDefaultImage={setDefaultImage}
                    navigateToUserDetails={navigateToUserDetails}
                    userProfileImage={userProfileImage || setDefaultImage(user_type, user?.gender)}
                    forumId={item.forum_id}
                    updateCommentCount={updateCommentCount}

                    scrollToComment={scrollToComment}
                    comment_id={comment_id}
                />
            )}

            {/* Share Buttons - Mobile */}
            <div className="flex sm:hidden pb-3 space-y-3 sm:space-y-0 sm:space-x-4 items-center justify-center sm:ml-4 mt-3 sm:mt-0">
                <div className="flex space-x-2 items-center justify-center">
                    <FaShareAlt
                        onClick={() => {
                            navigator.clipboard.writeText(postUrl).then(() => {
                                toast.info("Link copied to clipboard!");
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

            {isEditViewsOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-bme_white p-6 rounded-lg shadow-lg max-w-sm w-full mx-5 md:mx-auto">
                        <h2 className="text-h1 font-bold mb-4">Edit views <span className=""> (View count &gt;= 1)</span></h2>
                        <input
                            type="number"
                            value={newViewsCount}
                                       autoComplete="off"
                            onChange={(e) => setNewViewsCount(e.target.value)}
                            className="border p-2 rounded w-full bme-input mb-2"
                            min="0"
                        />
                        {newViewsCount < 1 && (<span className="text-red-500 text-sm">Views count must be greater than or equal to 1</span>)}
                        <div className="flex justify-end space-x-4 mt-2">
                            <button
                                className="px-4 py-2 custom-btn rounded-lg"
                                onClick={() => setIsEditViewsOpen(false)} // Close modal
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 bg-bme_blue text-white rounded-lg"
                                onClick={saveNewViewsCount}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {imageUrl && isModalOpen && (<>
                <ImageZoomModal
                    imageUrl={modalImage}
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    defaultImage={setDefaultImage(user_type, user.gender, user.fileKey)}
                />
            </>)}
        </div>
    );
};