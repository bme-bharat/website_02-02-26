'use client';

import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import apiClient from "@/app/utils/apiClient";
import { formatDate } from "@/app/utils/formatDate";
import { useEffect, useRef, useState } from "react";
import { AiOutlineReload } from "react-icons/ai";
import { FaEdit } from "react-icons/fa";
import { FaTrash } from "react-icons/fa6";
import { MdBlock } from "react-icons/md";
import { toast } from "react-toastify";

export const CommentSection = ({ user_id, user, user_type, forumId, scrollToComment, comment_id, updateCommentCount, userProfileImage, navigateToUserDetails, setDefaultImage }) => {
    const [comments, setComments] = useState([]);
    const [imageUrls, setImageUrls] = useState({});
    const [visibleComments, setVisibleComments] = useState(scrollToComment ? 20 : 1);
    const [loading, setLoading] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [author, setAuthor] = useState(null);
    const [editedText, setEditedText] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [selectedComment, setSelectedComment] = useState(null);

    const [commentSuggestions, setCommentSuggestions] = useState([
        "Great post!",
        "I agree with this.",
        "Thanks for sharing!",
        "Interesting perspective.",
        "Well said!",
        "This is helpful.",
        "Couldn't agree more!",
        "Nice work!",
    ]);
    const [showSuggestions, setShowSuggestions] = useState(true);


    // scroll to comment
    useEffect(() => {
        if (comment_id) {
            setTimeout(() => {
                const commentElement = document.getElementById(`comment-${comment_id}`);
                if (commentElement) {
                    commentElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                        inline: 'nearest'
                    });
                    commentElement.classList.add(
                        'transition-all',
                        'duration-500',
                        'ease-in-out',
                        'bg-gray-100',
                        'p-3',
                        'pt-5',
                        'rounded-3xl'
                    );
                    // // Remove highlight after 3 seconds
                    // setTimeout(() => {
                    //   commentElement.classList.remove(
                    //     'bg-gray-100', 
                    //     'transition-all', 
                    //     'rounded-3xl', 
                    //     'p-3', 
                    //     'pt-5', 
                    //     'duration-500', 
                    //     'ease-in-out'
                    //   );
                    // }, 3000);
                } else {
                    console.error("No comment element found for comment_id:", comment_id);
                }
            }, 1000);
        }
    }, [comment_id]);

    const onFocusRef = useRef(null);
    const onFocusFirstTime = useRef(null)
    useEffect(() => {
        if (isEditing && onFocusRef.current) {
            const input = onFocusRef.current;
            input.focus();
            input.selectionStart = input.selectionEnd = input.value.length;
        }
    }, [isEditing]);

    useEffect(() => {
        if (onFocusFirstTime.current) {
            onFocusFirstTime.current.focus();
        }
    }, []);



    const fetchComments = async () => {
        setLoading(true);
        try {
            const response = await apiClient.post('/listAllComments', {
                command: 'listAllComments',
                forum_id: forumId,
            });

            if (response.data.status === 'success') {
                const comments = response?.data?.response?.sort((a, b) => b.commented_on - a.commented_on);
                setComments(comments);

                // Fetch comment images
                const urlsObject = {};
                await Promise.all(
                    comments?.map(async (comment) => {
                        if (comment.fileKey) {
                            try {
                                const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                    key: comment.fileKey,
                                });
                                if (res.data) {
                                    urlsObject[comment.comment_id] = res.data;
                                }
                            } catch (error) {
                                console.error('Error getting signed URL for comment:', error);
                            }
                        }
                    })
                );
                setImageUrls(urlsObject);
            }
        } catch (error) {
            console.error('Error fetching comments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitComment = async () => {
        if (!user_id) {
            toast.error('Error: User not found');
            return;
        }

        if (!commentText.trim()) {
            toast.error('Comment cannot be empty.');
            return;
        }

        try {
            const response = await apiClient.post('/addComments', {
                command: "addComments",
                user_id: user_id,
                forum_id: forumId,
                text: commentText.trim(),
            });

            if (response.data.status === 'success') {
                setCommentText('');
                updateCommentCount();
                fetchComments();
                toast.success('Comment posted successfully!');
            } else {
                toast.error(response.data.errorMessage);
            }
        } catch (err) {
            toast.error('An unexpected error occurred.');
        }
    };

    const handleEditComment = async (commentId) => {
        if (!editedText.trim()) {
            toast.error('Comment cannot be empty.');
            return;
        }

        try {
            const response = await apiClient.post('/updateComment', {
                command: "updateComment",
                user_id: user_id,
                comment_id: commentId,
                text: editedText.trim(),
            });

            if (response.data.status === 'SUCCESS') {
                toast.success('Comment updated!');
                setIsEditing(false);
                setSelectedComment(null);
                fetchComments();
            } else {
                toast.error('Failed to update comment.');
            }
        } catch (error) {
            toast.error('An unexpected error occurred.');
        }
    };

    const handleBlockUser = async (item) => {
        const confirmDelete = window.confirm("Are you sure you want to block this account?");
        if (confirmDelete) {
            try {
                const response = await apiClient.post('/blockUser', {
                    command: "blockUser",
                    blocked_user_id: item.user_id,
                    blocked_by_user_id: user_id,
                });

                if (response.data.status === 'success') {
                    updateCommentCount();
                    setComments(prev => prev.filter(comment => comment.user_id !== item.user_id));
                    toast.success(response.data.successMessage);
                } else {
                    toast.error(response.data.message || response.data.errorMessage);
                }
            } catch (error) {
                toast.error("Error while blocking user");
            }
        }
    };

    const handleDeleteComment = async (commentId) => {
        const confirm = window.confirm("Are you sure you want to delete the comment?");
        if (confirm) {
            try {
                const response = await apiClient.post('/deleteComment', {
                    command: "deleteComment",
                    user_id: user_id,
                    comment_id: commentId,
                });

                if (response.data.status === 'success') {
                    updateCommentCount();
                    toast.success('Comment deleted!');
                    setComments(prev => prev.filter(comment => comment.comment_id !== commentId));
                } else {
                    toast.error(response.data.errorMessage || 'Failed to delete comment.');
                }
            } catch (error) {
                toast.error('An unexpected error occurred.');
            }
        }
    };

    const getAuthorInfo = async () => {
        try {
            const response = await apiClient.post("/getUsersAllForumPosts", {
                command: "getUsersAllForumPosts",
                user_id: user_id
            });

            if (response.data.status === "success") {
                const filteredPosts = response.data.response.filter(post => post.forum_id === forumId);
                if (filteredPosts?.length > 0) {
                    setAuthor(filteredPosts[0]);
                }
            }
        } catch (error) {
            console.error(error)
        }
    }


    useEffect(() => {
        if (forumId) {
            fetchComments();
            getAuthorInfo();
        }
    }, [forumId]);

    return (
        <div className="comments-section p-4 pt-0">

            <div className="flex items-center space-x-2 md:space-x-4">
                {/* <img
                    src={userProfileImage || setDefaultImage(user_type, user?.gender, user?.fileKey)}
                    alt="User image"
                    onContextMenu={(e) => e.preventDefault()}
                    onError={(e) => e.target.src = setDefaultImage(user_type, user?.gender)}
                    className="w-10 h-10 rounded-full object-cover"
                /> */}
                <div className="flex justify-center items-center pt-2">
                    <UserProfileImage
                        fileKey={user.fileKey}
                        imageUrl={userProfileImage}
                        name={user.company_name || `${user.first_name} ${user.last_name}`}
                        size={35}
                    />
                </div>
                <textarea
                    value={commentText}
                    ref={onFocusFirstTime}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write your comment .."
                    className="w-full p-2 pl-6 border rounded-3xl resize-none bme-input bme-input"
                    rows="1"
                />
                <button
                    onClick={handleSubmitComment}
                    className="px-3 py-1 bg-bme_blue text-white rounded-3xl"
                    disabled={!commentText.trim()}
                >
                    Comment
                </button>
            </div>

            {/* {loading && <div className="flex justify-center py-4"><LoaderButton /></div>} */}
            {showSuggestions && (
                <div className=" mb-2 p-2 mt-3 z-10 w-full">
                    <div className="flex flex-wrap gap-2">
                        {commentSuggestions.map((suggestion, index) => (
                            <button
                                key={index}
                                className="bg-gray-100 dark:bg-bme_grey hover:bg-gray-200 px-3 py-1 rounded-full text-sm whitespace-nowrap"
                                onClick={() => {
                                    setCommentText(suggestion);
                                    setShowSuggestions(false);
                                    document.querySelector('input').focus();
                                }}
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {comments?.slice(0, visibleComments)?.map((comment) => (
                <div className="flex border-gray-250 mx-auto pt-2" key={comment.comment_id} id={`comment-${comment.comment_id}`}>
                    {/* <img
                        src={imageUrls[comment.comment_id] || setDefaultImage(comment.user_type, comment.user_gender, comment?.fileKey)}
                        alt="Profile"
                        className="w-10 h-10 rounded-full object-cover mr-4 cursor-pointer transition-transform transform hover:scale-110"
                        onClick={(e) => {
                            e.stopPropagation();
                            navigateToUserDetails(comment.user_id, comment.user_type);
                        }}
                        onError={(e) => e.target.src = setDefaultImage(comment.user_type, comment.user_gender)}
                    /> */}
                    <div className="flex justify-center items-start">
                        <UserProfileImage
                            fileKey={comment.fileKey}
                            imageUrl={imageUrls[comment.comment_id]}
                            name={comment.author}
                            size={35}
                            className="mr-4"
                        />
                    </div>

                    <div className="flex flex-col w-full">
                        <div className="flex items-center justify-between mb-2">
                            <div
                                className="flex flex-col cursor-pointer"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigateToUserDetails(comment.user_id, comment?.user_type);
                                }}
                            >
                                <span className="font-semibold text-text_grey">{comment.author || "Not specified"}</span>
                                <span className="text-sm text-text_grey -mt-1">{comment?.user_category || "Not specified"}</span>
                            </div>

                            <div className="flex flex-col items-center space-x-2">
                                <span className="text-text_grey text-sm">{formatDate(comment.commented_on) || "Not specified"}</span>
                                {comment.user_id === user_id && !isEditing ? (
                                    <div className="flex space-x-2">
                                        <button
                                            className="text-blue-600 hover:text-blue-800 transition duration-250 flex items-center space-x-1"
                                            onClick={() => {
                                                setIsEditing(true);
                                                setSelectedComment(comment);
                                                setEditedText(comment.text); // Pre-fill the text area with the current comment
                                            }}
                                        >
                                            <FaEdit size={16} />
                                        </button>
                                        <button
                                            className="text-red-600 hover:text-red-800 transition duration-200 flex items-center space-x-1"
                                            onClick={() => handleDeleteComment(comment.comment_id)}
                                        >
                                            <FaTrash size={16} />
                                        </button>

                                    </div>
                                ) : author ? (
                                    <div className="flex justify-center items-center gap-2">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleBlockUser(comment);
                                            }}
                                        >
                                            <MdBlock className="w-5 h-5" />
                                        </button>
                                        <button
                                            className="text-red-600 hover:text-red-800 transition duration-200 flex items-center space-x-1"
                                            onClick={() => handleDeleteComment(comment.comment_id)}
                                        >
                                            <FaTrash size={16} />
                                        </button>

                                    </div>
                                ) : (
                                    <>
                                        {user?.user_type === 'BME_ADMIN' && (
                                            <button
                                                className="text-red-600 hover:text-red-800 transition duration-200 flex items-center space-x-1"
                                                onClick={() => handleDeleteComment(comment.comment_id)}
                                            >
                                                <FaTrash size={16} />
                                            </button>
                                        )}
                                    </>

                                )}

                            </div>
                        </div>

                        {isEditing && selectedComment.comment_id === comment.comment_id ? (
                            <div className="flex items-center space-x-2">
                                <textarea
                                    value={editedText}
                                    ref={onFocusRef}
                                    onChange={(e) => setEditedText(e.target.value)}
                                    className="w-full p-2 border rounded-xl bme-input bme-input"
                                />
                                <button
                                    onClick={() => handleEditComment(comment.comment_id)}
                                    className="px-3 py-1 bg-bme_blue text-white rounded-3xl"
                                >
                                    Save
                                </button>
                                <button
                                    onClick={() => {
                                        setIsEditing(false);
                                        setSelectedComment(null);
                                    }}
                                    className="custom-btn px-3 py-1 rounded-3xl"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <p style={{ whiteSpace: "pre-wrap" }} className="text-text_grey text-base mb-4">{comment.text}</p>
                        )}
                    </div>
                </div>
            ))}

            {comments?.length > visibleComments && (
                <button
                    onClick={() => setVisibleComments(visibleComments + 4)}
                    className="text-bme_blue mt-2 flex justify-center items-center gap-2"
                >
                    <AiOutlineReload style={{ fill: '#075cab' }} /> Load More Comments
                </button>
            )}
            <CustomToastContainer />

        </div>
    );
};