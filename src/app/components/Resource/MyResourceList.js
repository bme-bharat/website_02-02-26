'use client'
import React, { useEffect, useState, useContext } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { formatDate } from "@/app/utils/formatDate";
import RichTextDisplay from "@/app/components/textEditor/RichTextDisplay";
import { FaFileExcel, FaFilePdf, FaFileWord } from "react-icons/fa6";
import { FiFileText } from "react-icons/fi";

const MyResourceList = () => {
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
    const user_id = user.user_id || user.company_id
    const user_type = user?.user_type
    const [filteredPosts, setFilteredPosts] = useState([]);
    const [imageUrls, setImageUrls] = useState({})
    const [thumbnailUrls, setThumbnailUrls] = useState({})
    const [loading, setLoading] = useState(false)

    const fetchPosts = async (user_id) => {
        setLoading(true)
        let resources = []
        try {
            const response = await apiClient.post(
                "/getUsersAllResourcePosts",
                { command: "getUsersAllResourcePosts", user_id: user_id }
            );
            let posts = response.data.response || []
            posts?.sort((a, b) => b.posted_on - a.posted_on);
            resources = posts || []
            setFilteredPosts(resources)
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
                                urlsObject[post.resource_id] = img_url;
                                imageUrls[post.resource_id] = img_url;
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
                                thumbnailUrls[post.resource_id] = img_url;
                            }
                        } catch (error) {
                            console.error("Error getting signed URL for post:", error);
                        }
                    }
                })
            );
            setImageUrls(urlsObject)

        } catch (error) {
            console.error("Error fetching posts:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts(user_id)
    }, [])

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
                    setFilteredPosts(filteredPosts.filter(post => post.resource_id !== resource_id));
                    toast.success("The resource post has been successfully deleted.");
                } else {
                    toast.error(response.data.status_message);
                }
            } catch (error) {
                toast.error("Error deleting post");
            }
        }
    };


    const navigateToresourceDetails = (resource_id) => {
        if (user_type) {
            if (user_type === 'company') {
                router.push(`/company-dashboard/resources/${resource_id}`);
                return;
            } else if (user_type === 'users') {
                router.push(`/user-dashboard/resources/${resource_id}`);
                return;
            } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
                router.push(`/admin-dashboard/resources/${resource_id}`);
                return;
            }
        }
        return null
    }


    const navigateToResourcePost = () => {

    if (user_type) {
        if (user_type === 'company') {
            router.push('/company-dashboard/resources/post');
            return;
        } else if (user_type === 'users') {
            router.push('/user-dashboard/resources/post');
            return;
        } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
            router.push('/admin-dashboard/resources/post');
            return;
        }
    }
    return null;
};
    const handleEditresource = (item) => {
     
        if (user_type) {
            if (user_type === 'company') {
                router.push(`/company-dashboard/resources/edit/?resource_id=${encodeURIComponent(item?.resource_id)}`);
                return;
            } else if (user_type === 'users') {
                router.push(`/user-dashboard/resources/edit/?resource_id=${encodeURIComponent(item?.resource_id)}`);
                return;
            } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
                router.push(`/admin-dashboard/resources/edit/?resource_id=${encodeURIComponent(item?.resource_id)}`);
                return;
            }
        }
        console.error("User type not recognized, redirecting to default edit page.");
        return null
    }

    const setDefaultImage = (fileKey) => {
        if (fileKey) {
            return "/assets/images/bg-white.jpeg";
        }

        return "/assets/images/defaultImage.jpg";
    };

    const getFileIcon = (fileKey) => {
        if (fileKey) {
            if (fileKey.endsWith(".pdf")) return <FaFilePdf className="text-red-600 w-12 h-12" />;
            if (fileKey.endsWith(".doc") || fileKey.endsWith(".docx") || fileKey.endsWith(".msword") || fileKey.endsWith(".vnd.openxmlformats-officedocument.wordprocessingml.document"))
                return <FaFileWord className="text-blue-600 w-12 h-12" />;
            if (fileKey.endsWith(".xls") || fileKey.endsWith(".xlsx"))
                return <FaFileExcel className="text-green-600 w-12 h-12" />;
        }
        return <FiFileText className="text-text_grey w-12 h-12" />;
    };


    const RenderPostItem = ({ item }) => {
        let imageUrl = '';

        if (item.thumbnail_fileKey) {
            imageUrl = thumbnailUrls[item.resource_id];
        } else if (item.fileKey && imageUrls[item.resource_id]) {
            imageUrl = imageUrls[item.resource_id];
        } else {
            imageUrl = setDefaultImage(item?.fileKey) || '/assets/images/defaultImage.jpg';
        }


        const fileKey = item?.fileKey

        const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp'];
        const documentExtensions = ['.pdf', '.msword', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.csv', '.vnd.openxmlformats-officedocument.presentationml.presentation', '.vnd.ms-excel', '.plain'];

        const isVideo = fileKey && videoExtensions.some(ext => fileKey.endsWith(ext));
        const isImage = fileKey && imageExtensions.some(ext => fileKey.endsWith(ext));
        const isDocument = fileKey && documentExtensions.some(ext => fileKey.endsWith(ext));

        return (
            <div className="w-full">
                <div className="bg-bme_white bme-input rounded-lg shadow-md hover:shadow-lg  p-3 transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
                    <div
                        onClick={() => navigateToresourceDetails(item.resource_id)
                        }
                    >
                        {isVideo ? (
                            <img
                                src={imageUrl}
                                alt={item.title}
                                onContextMenu={(e) => e.preventDefault()}
                                className="w-full h-64 object-contain sm:max-h-[400px]"
                                onError={(e) => e.target.src = '/assets/images/defaultImage.jpg'}

                            />
                        ) : isImage ? (
                            <img
                                src={imageUrl}
                                alt={item.title}
                                onContextMenu={(e) => e.preventDefault()}
                                className="w-full h-64 object-contain sm:max-h-[400px]"
                                onError={(e) => e.target.src = '/assets/images/defaultImage.jpg'}

                            />
                        ) : isDocument ? (
                            <div className="flex items-center space-x-3 max-w-sm h-64 justify-center">
                                <span className="text-h1 font-medium break-words whitespace-normal text-center flex mt-2">
                                    {getFileIcon(item?.fileKey)}
                                </span>
                            </div>
                        ) :
                            <img
                                src={'/assets/images/defaultImage.jpg'}
                                alt={item.title}
                                onContextMenu={(e) => e.preventDefault()}
                                className="w-full h-64 object-contain sm:max-h-[400px]"
                                onError={(e) => e.target.src = '/assets/images/defaultImage.jpg'}

                            />}

                        <div className="">
                            <div className="inline-flex flex-col justify-start my-2 w-fit">
                                <span className="font-bold text-lg">{item.author?.slice(0, 15) || "N/A"}{item.author?.length > 15 && ".."}</span>
                                <span className="text-sm text-text_grey -mt-1">{item?.author_category}</span>
                            </div>
                            <p className=" font-semibold">{item.title?.slice(0, 25) || "Title not specified"} {item.title?.length > 25 && ".."}</p>

                            <RichTextDisplay
                                content={
                                    item.resource_body
                                }
                                limit={25}
                            />


                            <div className="flex justify-start mb-2">
                                <span className=" text-sm text-text_grey">{formatDate(item.posted_on) || "N/A"}</span>
                            </div>


                            <div className="flex justify-start gap-2 mt-3 items-center text-sm text-text_grey">
                                {item.user_id === user_id && (
                                    <><button
                                        className="hover:underline custom-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditresource(item, imageUrls[item.resource_id])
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
        <div className="p-6 max-w-bme mx-auto min-h-screen py-6 bg-bme_grey">


            <div className=" mx-auto">

                {!loading && filteredPosts?.length === 0 ? (
                    <div className="flex min-h-screen flex-col items-center py-5 bg-bme_grey">
                        <p className="text-center text-h1 mt-32 mb-2">No resource has been posted yet.</p>
                        <button
                            onClick={navigateToResourcePost}
                            className="custom-btn bg-bme_white"
                        >
                            Share a resource
                        </button>
                    </div>
                ) : (
                    <>
                        <p className="mb-4 text-text_grey">{filteredPosts?.length} posts found</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {filteredPosts.map((item) => (
                                <RenderPostItem key={item.resource_id} item={item} />
                            ))}
                        </div>
                    </>
                )}


            </div>
            <CustomToastContainer />
        </div>
    );
};

export default MyResourceList;