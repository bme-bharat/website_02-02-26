"use client";
import { useRouter } from "next/navigation";
import apiClient from "@/app/utils/apiClient";
import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { CommentSection } from "./CommentSection";
import { FaComment, FaTrash } from "react-icons/fa6";
import { FaEdit, FaShareAlt } from "react-icons/fa";
import { FacebookShareButton, TwitterShareButton, LinkedinShareButton, FacebookIcon, TwitterIcon, LinkedinIcon, WhatsappShareButton, WhatsappIcon } from 'next-share';
import { formatDate } from "@/app/utils/formatDate";
import { toast } from "react-toastify";
import { DisplayReactions, ReactionsComponent } from "./ReactionsComponent";
import RichTextDisplay from "@/app/components/textEditor/RichTextDisplay";
import { EyeIcon } from "lucide-react";
import ImageZoomModal from "@/app/utils/ImageZoomModal";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import UserProfileImage from "../UI/UserProfileImage";

export const RenderPostItem = ({ item, user, searchQuery, user_id, user_type, userProfileImage, imageUrls, imageUrlsProfile, imageUrlsThumbnail, setDefaultImage, handleDelete, handleEditForum, incrementViewCount, navigateToUserDetails, comment_id, scrollToComment, reaction_id, highlightReaction }) => {
    const postRef = useRef(null);
    const videoRef = useRef(null);
    const router = useRouter();
    const imageUrl = imageUrls[item.forum_id];

    const imageUrlProfile = imageUrlsProfile[item.forum_id];
    const imageUrlThumbnail = imageUrlsThumbnail[item.forum_id] || `https://www.whitescreen.online/image/white-background.png`;
    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
    const isVideo = item?.fileKey && videoExtensions.some(ext => item?.fileKey.endsWith(ext));

    const postUrl = item?.isTrending === "yes"
        ? `${window.location.origin}/trending/comment/${item.forum_id}`
        : `${window.location.origin}/latest/comment/${item.forum_id}`;

    const [isCommentsOpen, setIsCommentsOpen] = useState(comment_id ? true : false);
    const [commentsCount, setCommentsCount] = useState(0);

    const [reactionData, setReactionData] = useState(null);

    // modal thing
    const [isModalOpen, setModalOpen] = useState(false);
    const [modalImage, setModalImage] = useState('');


    const requireLogin = (actionName = 'perform this action') => {
        if (!user_id) {
            toast.info(`Please login to ${actionName}`);
            router.push('/login');
            return false;
        }
        return true;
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
    const textareaRef = useRef(null);
    // Toggle comments function update cheyyi
    const toggleCommentsSection = () => {
        if (!requireLogin('comment')) return;

        setIsCommentsOpen((prev) => {
            const newState = !prev;
            if (!prev) {
                incrementViewCount(item.forum_id);
            }
            return newState;
        });
    };
    useEffect(() => {
        if (isCommentsOpen && textareaRef.current) {
            textareaRef.current.focus();
        }
    }, [isCommentsOpen]);

    // Read more functionality
    const [isExpanded, setIsExpanded] = useState(false);
    const toggleExpand = () => setIsExpanded(!isExpanded);
    const urlPattern = /https?:\/\/[^\s]+/;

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



    return (
        <div className="w-full flex flex-col bg-bme_white rounded-lg shadow-md mb-4 border border-gray-300" ref={postRef} data-post-id={item.forum_id}>
            {/* Post Header */}

            <div className="flex p-4 pb-1 border-b">
                {/* User Profile Image */}
                <div className="flex-shrink-0">
                    <UserProfileImage
                        fileKey={item.author_fileKey}
                        imageUrl={imageUrlProfile}
                        name={item.author}
                        size={40}
                    />
                </div>

                {/* Main Content */}
                <div className="ml-4 flex-1">
                    <div className="flex justify-between">
                        <div className="inline-flex flex-col justify-start mb-2 cursor-pointer">
                            <div className="flex items-center gap-2">
                                <span
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigateToUserDetails(item);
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
                                    navigateToUserDetails(item);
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


                {item.user_id === user_id && (
                    <div className="ml-2 flex space-x-2 items-start">

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(item);
                            }}
                        >
                            <FaTrash className="w-5 h-5 text-red-600" />
                        </button>
                    </div>
                )}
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
                            width={item.extraData?.width || 800}
                            height={item.extraData?.height || 450}
                            preload="metadata"
                            className="w-full  h-auto object-contain mb-3 sm:max-h-[400px]"
                            controls
                            controlsList="nodownload"
                            onError={(e) => {
                                console.error("Video failed to load:", e.target.error);
                                e.target.style.display = "none";
                            }}
                            muted
                            playsInline
                            poster={imageUrlThumbnail}
                        />
                    ) : imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={item.title}
                            width={item.extraData?.width || 800}
                            height={item.extraData?.height || 450}
                            loading="lazy"
                            decoding="async"
                            onContextMenu={(e) => e.preventDefault()}
                            onError={(e) => e.target.style.display = "none"}
                            onClick={() => { openModal(imageUrl, item.fileKey) }}
                            className="w-full max-h-[400px] object-contain"
                        />
                    ) : null}
                </div>
            </div>


            {/* Post Middle */}
            <div className="pt-3 px-4">
                {/* Top Row: Reactions & Views */}
                <div className="flex justify-between items-center mb-1 min-h-[40px]">
                    {/* Reactions */}
                    <div className="flex items-center space-x-2 flex-shrink-0 min-w-[100px] h-8">
                        <DisplayReactions
                            reactions={reactionData}
                            forumId={item.forum_id}
                            navigateToUserDetails={navigateToUserDetails}
                            reaction_id={reaction_id}
                            highlightReaction={highlightReaction}
                        />
                    </div>

                    {/* Views */}
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center justify-center text-xsl">
                            <EyeIcon className="w-4 h-4 mr-1" /> {item.viewsCount || 0}
                        </span>
                    </div>
                </div>

                {/* Bottom Row - Action Buttons */}
                <div className="border-t border-gray-200 flex items-center justify-between px-0 py-1.5 min-h-[48px]">
                    {/* Left: Reaction Button */}
                    <div className="flex-shrink-0 w-[120px] h-full flex items-center">
                        <ReactionsComponent
                            forumId={item.forum_id}
                            userId={user_id}
                            onUpdate={setReactionData}
                            requireLogin={() => requireLogin('react to posts')}
                        />
                    </div>

                    {/* Center: Comment Button */}
                    <div className="flex-grow flex justify-center h-full items-center">
                        <button
                            onClick={toggleCommentsSection}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
                        >
                            <FaComment className="text-gray-600 mr-1" />
                            {commentsCount > 0 && <span>{commentsCount}</span>}
                            <span>Comment</span>
                        </button>
                    </div>

                    {/* Right: Share Buttons */}
                    <div className="flex-shrink-0 flex items-center space-x-2 h-full">
                        {/* Mobile Share */}
                        <button className="sm:hidden flex items-center space-x-1 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors">
                            <FaShareAlt className="text-gray-600" />
                            <span className="text-sm">Share</span>
                        </button>

                        {/* Desktop Share Buttons */}
                        <div className="hidden sm:flex items-center space-x-2">
                            <button className="sm:hidden flex items-center space-x-1 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-black dark:text-white transition-colors"
                                onClick={() => requireLogin('share posts')}>
                                <FaShareAlt className="text-gray-600" />
                                <span className="text-sm">Share</span>
                            </button>

                            <FaShareAlt
                                onClick={() => {
                                    if (!requireLogin('share posts')) return;
                                    navigator.clipboard.writeText(postUrl).then(() => {
                                        toast.info("Link copied to clipboard!");
                                    }).catch((error) => {
                                        console.error("Failed to copy link: ", error);
                                    });
                                }}
                                className="text-text_grey cursor-pointer w-5 h-5"
                            />

                            <LinkedinShareButton url={postUrl} title={item.title}
                                onClick={() => requireLogin('share posts')}>
                                <LinkedinIcon size={22} round />
                            </LinkedinShareButton>

                            <FacebookShareButton url={postUrl} quote={item.title}
                                onClick={() => requireLogin('share posts')}>
                                <FacebookIcon size={22} round />
                            </FacebookShareButton>

                            <WhatsappShareButton url={postUrl} title={item?.title}
                                onClick={() => requireLogin('share posts')}>
                                <WhatsappIcon size={22} round />
                            </WhatsappShareButton>

                            <TwitterShareButton url={postUrl} title={item.title}
                                onClick={() => requireLogin('share posts')}>
                                <TwitterIcon size={22} round />
                            </TwitterShareButton>
                        </div>
                    </div>
                </div>
            </div>




            {/* Comment Section */}
            {
                isCommentsOpen && (
                    <CommentSection
                        user_id={user_id}
                        user={user}
                        setDefaultImage={setDefaultImage}
                        navigateToUserDetails={navigateToUserDetails}
                        userProfileImage={userProfileImage || setDefaultImage(user_type, user?.gender)}
                        forumId={item.forum_id}
                        updateCommentCount={updateCommentCount}

                        scrollToComment={scrollToComment}
                        comment_id={comment_id}
                    />
                )
            }

            {/* modal sec */}
            {imageUrl && isModalOpen && (
                <>
                    <ImageZoomModal
                        imageUrl={modalImage}
                        isOpen={isModalOpen}
                        onClose={closeModal}
                        defaultImage={setDefaultImage(user_type, user?.gender, user?.fileKey)}
                    />
                </>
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
        </div >
    );
};