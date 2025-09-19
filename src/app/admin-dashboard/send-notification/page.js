'use client'

import React, { useState } from 'react'
import apiClientAdmin from '@/app/utils/ApiClientAdmin';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import LoaderButton from '@/app/components/LoaderButton';
import { FaPencilAlt } from 'react-icons/fa';
import apiClient from '@/app/utils/apiClient';
import { toast } from 'react-toastify';
import axios from 'axios';
import compressImage from '@/app/components/ImageCompressor';


const AdminCustomNotifications = () => {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [file, setFile] = useState(null);
    const [imageUrl, setImageUrl] = useState(null);
    const [fileType, setFileType] = useState('');
    const defaultImage = "/assets/images/defaultImage.jpg"

    const handleFileChange = async (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        const fileType = selectedFile.type;
        const isImage = fileType.startsWith("image");
        const isVideo = fileType.startsWith("video");
        const isDocument = fileType === "application/pdf" || fileType === "application/msword" || fileType.startsWith("application/vnd.openxmlformats-officedocument");

        // Set size limits: 5MB for images, 10MB for videos, 5MB for docs
        const sizeLimit = isImage ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;

        if (selectedFile.size > sizeLimit) {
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

        if (isImage) {
            // Compress image before setting the file
            try {
                const compressedFile = await compressImage(selectedFile);
                setFile(compressedFile);
                setFileType(compressedFile.type);
            } catch (error) {
                console.error("Image compression failed:", error);
                toast.error("Failed to compress image.");
                setFile(null);
            }
        } else {
            // Directly set video, PDF, or Word file
            setFile(selectedFile);
            setFileType(selectedFile.type);
        }
    };

    const handleUploadFile = async () => {
        setLoading(true);
        if (!file) {
            return setFile(null);
        }
        const fileSize = file.size
        try {
            const res = await apiClient.post('/uploadFileToS3', {
                command: 'uploadFileToS3',
                headers: {
                    'Content-Type': fileType,
                    'Content-Length': fileSize
                },
            });
            if (res.data.status === "success") {
                let url = res.data.url
                const uploadFile = await axios.put(url, file, {
                    headers: {
                        "Content-Type": fileType
                    }
                })
                if (uploadFile.status === 200) {
                    setFile(file)
                    const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                        key: res.data?.fileKey,
                    });
                    if (response.status === 200) {
                        setImageUrl(response?.data)
                        return response?.data
                    } else {
                        setImageUrl('')
                    }
                }
            } else {

                toast.error(res.data.errorMessage)
            }
        } catch (error) {
            toast.error('An error occurred during file upload.');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const clearImage = () => {
        setFile(null)
        setImageUrl(null);
        const fileInput1 = document.getElementById('file-upload');
        if (fileInput1) fileInput1.value = '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        const uploadedFileImageUrl = await handleUploadFile();

        const requestBody = {
            command: 'adminPushNotificationsToAllUsers',
            title: title.trim(),
            body: body.trim(),
            imageUrl: uploadedFileImageUrl ? uploadedFileImageUrl : imageUrl
        };

        try {
            const response = await apiClientAdmin.post(
                '/adminPushNotificationsToAllUsers',
                requestBody
            );

            if (response.status === 200) {
                setMessageType('success');
                setMessage('Notification sent to all users.');
            }
        } catch (error) {
            setMessageType('error');
            setMessage('Failed to send notification. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='bg-bme_grey py-8 min-h-screen h-full'>
            <div className="max-w-md mx-auto  p-6 bme-card-border bg-bme_white rounded-lg shadow-lg ">
                <h2 className="text-2xl font-bold mb-4 text-center">Send push notification</h2>

                {message && (
                    <div className={`mb-4 p-2 text-center ${messageType === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="title" className="block text-sm font-medium text-text_grey">Title</label>
                        <input
                            type="text"
                                       autoComplete="off"
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bme-input shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Enter notification title"
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="body" className="block text-sm font-medium text-text_grey">Body</label>
                        <textarea
                            id="body"
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            required
                            rows="4"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bme-input shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Enter notification body"
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="file-upload" className="block text-text_grey ">
                            Upload a file
                        </label>
                        <input
                            id="file-upload"
                            type="file"
                                       autoComplete="off"
                            accept="image/*,video/*"
                            onChange={handleFileChange}
                            className="text-text_grey  rounded-lg focus:ring-bme_blue focus:border-blue-500 hidden w-full p-2.5 "
                        />
                    </div>
                    <div className=" flex justify-center items-center mx-auto">


                        {/* starts */}
                        {defaultImage && !file && (
                            <div className="relative inline-block">
                                {/* Check if the file is a video */}
                                {defaultImage &&
                                    // Default case if it's an image or other supported type
                                    <img
                                        src={'/assets/images/defaultImage.jpg'}
                                        alt="Uploaded Media"
                                        onContextMenu={(e) => e.preventDefault()}
                                        className=" rounded cursor-pointer"
                                        onClick={() => document.getElementById("file-upload").click()} // Clicking on the image opens file picker
                                    />
                                }

                                {/* Pencil Icon to change the video or image */}
                                <button
                                    type="button"
                                    className="absolute top-0 right-0 bg-bme_white p-2 rounded-full shadow"
                                    onClick={() => document.getElementById("file-upload").click()}
                                >
                                    <FaPencilAlt />
                                </button>
                            </div>
                        )}

                        {/* For newly selected files */}
                        {file && (
                            <div className="relative mt-4 inline-block">
                                {/* Show image if it's an image file */}
                                {file.type.startsWith("image/") ? (
                                    <img
                                        src={URL.createObjectURL(file)}
                                        onContextMenu={(e) => e.preventDefault()}
                                        alt="Selected File"
                                        className=" rounded cursor-pointer"
                                        onClick={() => document.getElementById("file-upload").click()} // Clicking on the image opens file picker
                                    />
                                ) : (
                                    // Show video player if it's a video file
                                    <video controls className=" rounded">
                                        <source src={URL.createObjectURL(file)} type={file.type} />
                                        Your browser does not support the video tag.
                                    </video>
                                )}

                                {/* Pencil Icon to change the file */}
                                <button
                                    type="button"
                                    className="absolute top-0 right-0 bg-bme_white p-2 rounded-full shadow"
                                    onClick={() => document.getElementById("file-upload").click()}
                                >
                                    <FaPencilAlt />
                                </button>

                                {/* Remove Image Button */}
                                <button
                                    type="button"
                                    onClick={clearImage}
                                    className="text-red-500 hover:underline mt-2 block"
                                >
                                    Remove file <i className="fa fa-trash text-red-500" aria-hidden="true"></i>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-center mt-3">
                        <button className="custom-btn" type='submit' disabled={loading}>

                            {loading ? (
                                <div className='flex justify-center items-center'>
                                    <LoaderButton />
                                    Sending ..
                                </div>
                            ) : (
                                <>Send notification</>
                            )}
                        </button>
                    </div>
                </form>
                <CustomToastContainer />
            </div>
        </div>

    );
}

export default AdminCustomNotifications