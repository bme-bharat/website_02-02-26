'use client'
import React, { useEffect, useState, useContext } from "react";
import { FaComment } from "react-icons/fa";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { formatDate } from "@/app/utils/formatDate";
import RichTextDisplay from "@/app/components/textEditor/RichTextDisplay";

const MyUserForumList = () => {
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
    const user_type = user.user_type

    const [filteredPosts, setFilteredPosts] = useState([]);
    const [imageUrls, setImageUrls] = useState({})
    const [thumbnailImageUrls, setThumbnailImageUrls] = useState({})
    const [loading, setLoading] = useState(false)

    const fetchPosts = async (user_id) => {
        setLoading(true);
        let forums = []
        try {
            const response = await apiClient.post(
                "/getUsersAllForumPosts",
                { command: "getUsersAllForumPosts", user_id: user_id }
            );
            let posts = response.data.response || []
            posts?.sort((a, b) => b.posted_on - a.posted_on);
            forums = posts || []
            setFilteredPosts(forums)
            const urlsObject = {};
            await Promise.all(
                posts?.map(async (post) => {
                    if (post.fileKey) {
                        try {
                            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                key: post.fileKey,
                            });

                            const img_url = res.data;
                            if (img_url) {
                                urlsObject[post.forum_id] = img_url;
                                imageUrls[post.forum_id] = img_url;
                            }
                        } catch (error) {
                            console.error("Error getting signed URL for post:", error);
                        }
                    }
                    if (post.thumbnail_fileKey) {
                        try {
                            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                key: post.thumbnail_fileKey,
                            });

                            const img_url = res.data;
                            if (img_url) {
                                thumbnailImageUrls[post.forum_id] = img_url;
                            }
                        } catch (error) {
                            console.error("Error getting signed URL for post:", error);
                        }
                    }
                })
            );
            setImageUrls(urlsObject)

        } catch (error) {
            console.error("Error fetching posts", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts(user_id)
    }, [])

    const handleDelete = async (item) => {
        const forum_id = item.forum_id
        const confirmDelete = window.confirm("Are you sure you want to delete this post?");
        if (confirmDelete) {
            try {
                const response = await apiClient.post('/deleteForumPost', {
                    command: "deleteForumPost",
                    user_id: user_id,
                    forum_id: forum_id,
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
                if (item.thumbnail_fileKey) {
                    const res = await apiClient.post(
                        "/deleteFileFromS3",
                        {
                            command: "deleteFileFromS3",
                            key: item.thumbnail_fileKey,
                        }
                    );
                }


                if (response.data.status === 'success') {
                    setFilteredPosts(filteredPosts.filter(post => post.forum_id !== forum_id));
                    toast.success("The post has been successfully deleted.");
                } else {
                    toast.error(response.data.status_message);
                }
            } catch (error) {
                toast.error("Error deleting post");
            }
        }
    };

    const navigateToForumDetails = (forum_id) => {
        if (user_type) {
            if (user_type === 'company') {
                router.push(`/company-dashboard/forums/${forum_id}`);
                return;
            } else if (user_type === 'users') {
                router.push(`/user-dashboard/forums/${forum_id}`);
                return;
            } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
                router.push(`/admin-dashboard/forums/${forum_id}`);
                return;
            }
        }
        return null
    }

 const navigateToPostForum = () => {
   
    if (user_type) {
        if (user_type === 'company') {
            router.push('/company-dashboard/forums/post');
            return;
        } else if (user_type === 'users') {
            router.push('/user-dashboard/forums/post');
            return;
        } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
            router.push('/admin-dashboard/forums/post');
            return;
        }
    }
    return null;
};


    const handleEditForum = (item) => {
     

        if (user_type) {
            if (user_type === 'company') {
                router.push(`/company-dashboard/forums/edit/?forum_id=${encodeURIComponent(item?.forum_id)}`);
                return;
            } else if (user_type === 'users') {
                router.push(`/user-dashboard/forums/edit/?forum_id=${encodeURIComponent(item?.forum_id)}`);
                return;
            } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
                router.push(`/admin-dashboard/forums/edit/?forum_id=${encodeURIComponent(item?.forum_id)}`);
                return;
            }
        }
        console.error("User type not recognized, redirecting to default edit page.");
        return null
    }



    const getForumCommentsCount = async (forum_id) => {
        try {
            const res = await apiClient.post('/getForumCommentsCount', {
                command: 'getForumCommentsCount',
                forum_id: forum_id
            })
            return res.data.count
        } catch (error) {

            return 0
        }
    }

    const setDefaultImage = (fileKey) => {
        if (fileKey) {
            return "/assets/images/bg-white.jpeg";
        }

        return "/assets/images/defaultImage.jpg";
    };

    const RenderPostItem = ({ item }) => {
        let imageUrl = '';

        if (item.thumbnail_fileKey) {
            imageUrl = thumbnailImageUrls[item.forum_id];
        } else if (item.fileKey && imageUrls[item.forum_id]) {
            imageUrl = imageUrls[item.forum_id];
        } else {
            imageUrl = setDefaultImage(item?.fileKey);
        }


        const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
        const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));

        const [commentCount, setCommentCount] = useState(0);

        useEffect(() => {
            const fetchCommentCount = async () => {
                const count = await getForumCommentsCount(item.forum_id);
                setCommentCount(count);
            };

            fetchCommentCount();
        }, [item.forum_id]);

        return (
            <div className="w-full">
                <div className="bg-bme_white bme-input rounded-lg shadow-md hover:shadow-lg  p-3 transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
                    <div
                        onClick={() => navigateToForumDetails(item.forum_id)
                        }
                    >
                        <img
                            src={imageUrl}
                            alt={item.body?.slice(0, 15)}

                            onContextMenu={(e) => e.preventDefault()}
                            className="w-full h-[180px] object-contain rounded-t-lg"
                            onError={(e) => { e.target.style.display = "none"; }}
                        />
                        <div className="">
                            <div className="inline-flex flex-col justify-start my-2 w-fit">
                                <span className=" text-h1">{item.author?.slice(0, 15) || "N/A"}{item.author?.length > 15 && ".."}</span>
                                <span className="text-sm text-text_grey -mt-1">{item?.author_category}</span>
                            </div>
                            <RichTextDisplay
                                content={
                                    item.forum_body
                                }
                                limit={25}
                            />

                            <div className="flex justify-start mb-2">
                                <span className=" text-sm text-text_grey">{formatDate(item.posted_on) || "N/A"}</span>
                            </div>


                            <div className="flex justify-between items-center text-sm text-text_grey">
                                <span className="flex items-center text-blue-600 hover:text-blue-800 no-underline cursor-pointer">
                                    <FaComment className="mr-1" /> {commentCount || 0} Comments
                                </span>
                                <span>{item.viewsCount || "0"} Views</span>
                            </div>
                            <div className="flex justify-start gap-2 mt-3 items-center text-sm text-text_grey">
                                {item.user_id === user_id && (
                                    <><button
                                        className="hover:underline custom-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditForum(item, imageUrls[item.forum_id])
                                        }}
                                    >
                                        Edit Post
                                    </button><button onClick={(e) => {
                                        e.stopPropagation()
                                        handleDelete(item)
                                    }} className="flex items-center custom-btn">
                                            Delete
                                        </button></>
                                )}
                            </div>


                        </div>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return <Loader />
    }

    return (
        <div className="p-6 px-4 w-full mx-auto min-h-screen py-6 bg-bme_white">
            <div className=" mx-auto">

                {!loading && filteredPosts?.length === 0 ? (
                    <div className="flex min-h-screen flex-col items-center justify-center bg-bme_white">
                        <p className="text-center text-h1 mb-2">No posts yet.</p>
                        <button
                            onClick={()=> navigateToPostForum()}
                            className="custom-btn bg-bme_white"
                        >
                            Share a post
                        </button>
                    </div>
                ) : (
                    <>
                        <p className="mb-4 text-text_grey">{filteredPosts?.length} posts found</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                            {filteredPosts.map((item) => (
                                <RenderPostItem key={item.forum_id} item={item} />
                            ))}
                        </div>
                    </>
                )}

            </div>
            <CustomToastContainer />
        </div>
    );
};

export default MyUserForumList;
