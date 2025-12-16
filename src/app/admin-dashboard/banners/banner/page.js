'use client';

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import React, { useState, useEffect, useContext, useLayoutEffect } from 'react';
import { RiDeleteBin5Line, RiEdit2Line } from "react-icons/ri";
import { toast } from 'react-toastify';
import { AuthContext } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import ImageZoomModal from '@/app/utils/ImageZoomModal';

const bannerOptions = [
    { id: 'home-banner', label: 'Home banner Website', banner_id: '00000' },
    { id: 'ads-banner', label: 'Down banner Website', banner_id: '12345' },
    { id: 'productAd01', label: 'productAd App', banner_id: 'productAd01' },
    { id: 'serviceAd01', label: 'ServiceAd App', banner_id: 'serviceAd01' },
    { id: 'banner01', label: 'Home banner App', banner_id: 'ban01' },
    { id: 'adbanner01', label: 'Middle banner App', banner_id: 'adban01' },
    { id: 'adbanner02', label: 'Down banner App', banner_id: 'adban02' },
    {id:'productAdWeb',label:'productAd Web',banner_id:'webProductAd01'},
    {id:'serviceAdWeb',label:'serviceAd Web',banner_id:'webServiceAd01'}
]

const Banners = () => {
    const [bannerImages, setBannerImages] = useState([]);
    const [loadingbtn, setLoadingbtn] = useState(false);
    const [fetchAgain, setFetchAgain] = useState(false);
    const { user } = useContext(AuthContext);
    const router = useRouter();
    const [selectedBanner, setSelectedBanner] = useState(bannerOptions[0]);

    // New state for URLs and additional fields
    const [targetUrl, setTargetUrl] = useState('');
    const [backupUrl, setBackupUrl] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');

    // Edit state
    const [editingBanner, setEditingBanner] = useState(null);
    const [isEditMode, setIsEditMode] = useState(false);

    // modal thing
    const [isModalOpen, setModalOpen] = useState(false);
    const [modalImage, setModalImage] = useState('');
    
    useLayoutEffect(() => {
        if (isModalOpen) {
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';
        } else {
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
        setModalImage(imageUrl);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setModalImage('');
    };

    useEffect(() => {
        if (!user || (Array.isArray(user) && user?.length === 0)) {
            router.push('/');
        }
    }, [user, router]);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return null;
    }

    const [file, setFile] = useState(null);
    const [fileType, setFileType] = useState('');
    const [fileKey, setFileKey] = useState(null);
    const [loading, setLoading] = useState(false);
    const [compressing, setCompressing] = useState(false);
    const [uploading, setUploading] = useState(false);

    const fetchBannerImages = async () => {
        setLoading(true);
        try {
            const response = await apiClient.post(
                'getBannerImages',
                { command: 'getBannerImages', banners_id: selectedBanner.banner_id }
            );

            if (response.data.status === 'success') {
                console.log(response.data)
                const bannerData = response.data.response;
                const urlsObject = {};

                await Promise.all(
                    bannerData.map(async (banner) => {
                        const files = banner.files || [];
                        await Promise.all(
                            files.map(async (fileObj) => {
                                const fileKey = fileObj?.fileKey;
                                const redirect = fileObj.redirect || {};
                                const title = fileObj.title || '';
                                const description = fileObj.description || '';
                                const category = fileObj.category || '';

                                try {
                                    const res = await apiClient.post(
                                        process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                                        {
                                            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                            bucket_name: 'bme-app-admin-data',
                                            key: fileKey
                                        }
                                    );

                                    const img_url = res.data;
                                    if (img_url) {
                                        urlsObject[fileKey] = {
                                            url: img_url,
                                            target_url: redirect.target_url || '',
                                            backup_url: redirect.backup_url || '',
                                            title: title,
                                            description: description,
                                            category: category,
                                            fileKey: fileKey
                                        };
                                    }
                                } catch (error) {
                                    console.error('Error getting signed URL for banner:', error);
                                }
                            })
                        );
                    })
                );

                setBannerImages(urlsObject);
            } else {
                console.error('API Error:', response.data.status_message);
            }
        } catch (error) {
            toast.error('Error fetching banner images:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBannerImages();
        setFetchAgain(false);
        // Reset edit mode when banner type changes
        setIsEditMode(false);
        setEditingBanner(null);
    }, [fetchAgain, selectedBanner]);

    const deleteFileFromS3 = async (key) => {
        setLoading(true);
        try {
            const response = await apiClient.post('/deleteFileFromS3', {
                command: 'deleteFileFromS3',
                key: key,
                bucket_name: 'bme-app-admin-data',
            });
        } catch (error) {
            console.error('Error deleting file:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteBannerImage = async (key) => {
        setLoadingbtn(true);
        if (window.confirm('Are you sure you want to delete this banner image?')) {
            try {
                const response = await apiClient.post('deleteBannerImageFromS3', {
                    command: 'deleteBannerImageFromS3',
                    banners_id: selectedBanner.banner_id,
                    key: key,
                });

                if (response.data.statusCode === 200) {
                    deleteFileFromS3(key);
                    setBannerImages((prevImages) => {
                        const newImages = { ...prevImages };
                        delete newImages[key];
                        return newImages;
                    });
                    toast.success('Banner image deleted successfully!');
                } else {
                    alert('Failed to delete banner image.');
                }
            } catch (error) {
                console.error('Error deleting banner image:', error);
                alert('An error occurred while deleting the image.');
            } finally {
                setLoadingbtn(false);
            }
        }
    };

    // Edit banner function
    const handleEditBanner = (bannerKey) => {
        const banner = bannerImages[bannerKey];
        setEditingBanner(banner);
        setIsEditMode(true);
        
        // Populate form fields with existing data
        setTargetUrl(banner.target_url || '');
        setBackupUrl(banner.backup_url || '');
        setTitle(banner.title || '');
        setDescription(banner.description || '');
        setCategory(banner.category || '');
        
        // Scroll to upload section
        document.getElementById('upload-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    // Cancel edit function
    const handleCancelEdit = () => {
        setIsEditMode(false);
        setEditingBanner(null);
        clearImage();
    };

    // Update banner function
    const handleUpdateBanner = async () => {
        setLoading(true);

        try {
            let uploadedFileKey = editingBanner.fileKey;

            // If a new file is selected, upload it first
            if (file) {
                const finalFile = await compressFile(file, fileType);
                if (!finalFile) return;
                
                uploadedFileKey = await handleUploadFile(finalFile, finalFileType);
                if (!uploadedFileKey) {
                    toast.error('Failed to upload new file');
                    return;
                }
            }

            const updatePayload = {
                command: "updateBanner",
                banners_id: selectedBanner.banner_id,
                oldFileKey: editingBanner.fileKey,
                newFileKey: uploadedFileKey,
                target_url: targetUrl,
                backup_url: backupUrl,
                title: title,
                description: description,
                category: category
            };

            const res = await apiClient.post("/updateBanner", updatePayload);
            if (res.data.statusCode === 200) {
                toast.success("Banner updated successfully!");
                setFetchAgain(true);
                handleCancelEdit();
            } else {
                toast.error(res.data.message || res.data.errorMessage);
            }
        } catch (error) {
            console.error("Error in handleUpdateBanner:", error.message);
            toast.error("An error occurred while updating the banner.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        const fileType = selectedFile.type;
        const isImage = fileType.startsWith("image");
        const isVideo = fileType.startsWith("video");

        // Home banner App - only videos allowed
        if (selectedBanner.id === 'banner01' && isImage) {
            toast.error("Only video files are allowed for Home banner App");
            setFile(null);
            document.getElementById("file-upload").value = '';
            return;
        }

        // Middle banner App & Down banner App - only images allowed
        if ((selectedBanner.id === 'adbanner01' || selectedBanner.id === 'adbanner02') && isVideo) {
            toast.error("Only image files are allowed for this banner type");
            setFile(null);
            document.getElementById("file-upload").value = '';
            return;
        }

        const sizeLimit = isImage ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;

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
                toast.error("Failed to compress image.");
                return null;
            } finally {
                setCompressing(false);
            }
        }
        return originalFile;
    };

    const handleUploadFile = async (uploadFile, uploadFileType) => {
        if (!uploadFile) return null;

        const isImage = uploadFileType.startsWith("image");
        const isVideo = uploadFileType.startsWith("video");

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

        setUploading(true);
        try {
            const res = await apiClient.post("/uploadFileToS3", {
                command: "uploadFileToS3",
                bucket_name: 'bme-app-admin-data',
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
                    return res.data.fileKey;
                }
            } else {
                toast.error(res.data.errorMessage);
            }
        } catch (error) {
            toast.error("An error occurred during file upload.");
        } finally {
            setUploading(false);
        }
        return null;
    };

    const clearImage = () => {
        setFile(null);
        setFileKey(null);
        setTitle('');
        setDescription('');
        setCategory('');
        setTargetUrl('');
        setBackupUrl('');
        document.getElementById("file-upload").value = '';
    };

    const handleSubmit = async () => {
        setLoading(true);

        let finalFile = file;
        let finalFileType = fileType;

        try {
            if (file && fileType.startsWith("image/")) {
                // finalFile = await compressFile(file, fileType);
                // if (!finalFile) return;
                finalFileType = finalFile.type;
                finalFile = file;
            }

            const uploadedFileKey = await handleUploadFile(finalFile, finalFileType);

            const postPayload = {
                command: "storeBannerFileKey",
                banners_id: selectedBanner.banner_id,
                fileKey: uploadedFileKey,
                target_url: targetUrl,
                backup_url: backupUrl,
                title: title,
                description: description,
                category: category
            };

            const res = await apiClient.post("/storeBannerFileKey", postPayload);
            if (res.data.statusCode === 200) {
                toast.success("The banner has been uploaded.");
                setFetchAgain(true);
                clearImage();
            } else {
                toast.error(res.data.message || res.data.errorMessage);
            }
        } catch (error) {
            console.error("Error in handleSubmit:", error.message);
            toast.error("An error occurred while submitting the file.");
        } finally {
            setLoading(false);
        }
    };

    const isProductOrServiceAd = (selectedBanner) => {
        return selectedBanner.id === 'productAd01' || selectedBanner.id === 'serviceAd01';
    };

    return (
        <div className="flex h-screen max-w-bme mx-auto mt-5 gap-2 bg-gray-50 dark:bg-bme_grey">
            {/* Sidebar */}
            <div className="w-64 bg-bme_white shadow-md">
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold ">Banner Types</h2>
                </div>
                <nav className="p-2">
                    <ul className="space-y-1">
                        {bannerOptions.map((option) => (
                            <li key={option.id}>
                                <button
                                    onClick={() => {
                                        setSelectedBanner(option)
                                        setBannerImages([])
                                    }}
                                    className={`w-full text-left px-4 py-2 rounded-md transition-colors ${selectedBanner.id === option.id
                                        ? 'bg-indigo-100 text-indigo-700 font-medium'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-white dark:hover:text-black'
                                        }`}
                                >
                                    {option.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
            {/* <div className='bg-white'>
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold ">Dimensions</h2>
                </div>
                <div>
                    <nav className="p-2">
                        <ul className="space-y-1 w-10">
                            <li></li>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors '>1</button>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors'>1</button>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors'>1</button>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors'>1</button>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors'>1</button>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors'>1</button>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors'>1</button>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors'>1</button>
                                <button className='w-full text-left px-2 py-2 rounded-md transition-colors'>1</button>
                            <li></li>
                        </ul>
                    </nav>
                </div>
            </div> */}
            

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold mb-2">{selectedBanner.label}</h1>
                    <p className="text-gray-600 dark:text-white">Upload and manage banner images/videos</p>
                    <div className="border-b border-gray-200 mt-4"></div>
                </div>

                {loading && (
                    <Loader />
                )}

                {/* Current Banners Section */}
                <div className="mb-12">
                    <h2 className="text-lg font-semibold  mb-4">Current Banners</h2>

                    {Object.keys(bannerImages).length === 0 ? (
                        <div className="bg-gray-50 rounded-lg p-8 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No banners uploaded</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-white">Upload your first banner to get started</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {Object.keys(bannerImages).map((fileKey) => {
                                const banner = bannerImages[fileKey];
                                const isVideo = banner.fileKey.toLowerCase().endsWith('.mp4') || 
                                                banner.fileKey.toLowerCase().endsWith('.mov') ||
                                                banner.fileKey.toLowerCase().endsWith('.webm'); 

                                const isImage = !isVideo;
                                return (
                                    <div key={fileKey} className="relative group rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                                        {/* Media Display */}
                                        <div className="relative aspect-[16/9] bg-gray-100">
                                            {isImage ? (
                                                <img
                                                    src={banner.url}
                                                    onClick={() => {
                                                        openModal(banner.url, fileKey);
                                                    }}
                                                    alt="Banner"
                                                    className="w-full h-full object-cover cursor-pointer"
                                                />
                                            ) : (
                                                <video
                                                    src={banner.url}
                                                    controls
                                                    className="w-full h-full object-cover"
                                                />
                                            )}

                                            {/* Admin Actions */}
                                            {user.user_type === 'BME_ADMIN' && (
                                                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-2">
                                                    {/* <button
                                                        onClick={() => handleEditBanner(fileKey)}
                                                        className="p-2 bg-blue-500 rounded-full text-white shadow-md hover:bg-blue-600 transition-colors"
                                                        title="Edit banner"
                                                    >
                                                        <RiEdit2Line className="w-5 h-5" />
                                                    </button> */}
                                                    <button
                                                        onClick={() => deleteBannerImage(fileKey)}
                                                        className="p-2 bg-red-500 rounded-full text-white shadow-md hover:bg-red-600 transition-colors"
                                                        title="Delete banner"
                                                    >
                                                        <RiDeleteBin5Line className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Banner Info */}
                                        <div className="p-4 bg-bme_white">
                                            {/* Title, Description, Category */}
                                            <div className="mb-3">
                                                <h3 className="font-semibold text-lg text-gray-900 mb-1">{banner.title || 'Untitled Banner'}</h3>
                                                {banner.description && (
                                                    <p className="text-sm text-gray-600 mb-2">{banner.description}</p>
                                                )}
                                                {banner.category && (
                                                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                                        {banner.category}
                                                    </span>
                                                )}
                                            </div>

                                            {/* URL Info */}
                                            <div className="border-t pt-3">
                                                <div className="mb-2">
                                                    <label className="block text-xs font-medium text-gray-500 dark:text-white mb-1">Target URL</label>
                                                    {banner.target_url ? (
                                                        <a
                                                            href={banner.target_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:underline text-sm truncate block"
                                                        >
                                                            {banner.target_url}
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400 text-sm">Not set</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 dark:text-white mb-1">Backup URL</label>
                                                    {banner.backup_url ? (
                                                        <a
                                                            href={banner.backup_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:underline text-sm truncate block"
                                                        >
                                                            {banner.backup_url}
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400 text-sm">Not set</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Upload/Edit Section */}
                <div id="upload-section" className="bg-bme_white rounded-xl shadow-md p-6">
                    <h2 className="text-lg font-semibold mb-6">
                        {isEditMode ? `Edit Banner - ${editingBanner?.title || 'Untitled'}` : 'Upload New Banner'}
                    </h2>

                    <div className="space-y-6">
                        {/* File Upload */}
                        <div>
                            <div className="mt-1 flex items-center">
                                <label
                                    htmlFor="file-upload"
                                    className="relative cursor-pointer rounded-md bg-bme_white font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none"
                                >
                                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-gray-400 transition-colors">
                                        {file ? (
                                            <div className="relative">
                                                {file.type.startsWith("video/") ? (
                                                    <video
                                                        controls
                                                        className="max-h-48 rounded-md"
                                                    >
                                                        <source src={URL.createObjectURL(file)} type={file.type} />
                                                    </video>
                                                ) : (
                                                    <img
                                                        src={URL.createObjectURL(file)}
                                                        alt="Preview"
                                                        className="max-h-48 rounded-md object-contain"
                                                    />
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={clearImage}
                                                    className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 text-white hover:bg-red-600"
                                                >
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                            </div>
                                        ) : isEditMode && editingBanner ? (
                                            <div className="relative">
                                                {editingBanner.url.endsWith('.mp4') ? (
                                                    <video
                                                        controls
                                                        className="max-h-48 rounded-md"
                                                    >
                                                        <source src={editingBanner.url} type="video/mp4" />
                                                    </video>
                                                ) : (
                                                    <img
                                                        src={editingBanner.url}
                                                        alt="Current banner"
                                                        className="max-h-48 rounded-md object-contain"
                                                    />
                                                )}
                                                <div className="mt-2 text-sm text-gray-500">
                                                    Current banner - select a new file to replace
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <svg
                                                    className="mx-auto h-12 w-12 text-gray-400"
                                                    stroke="currentColor"
                                                    fill="none"
                                                    viewBox="0 0 48 48"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                                        strokeWidth={2}
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                                <span className="mt-2 block text-sm font-medium text-gray-900">
                                                    Click to upload
                                                </span>
                                                <p className="mt-1 text-xs text-gray-500 dark:text-white">
                                                    {selectedBanner.id === 'banner01' 
                                                        ? 'MP4 videos up to 25MB' 
                                                        : (selectedBanner.id === 'adbanner01' || selectedBanner.id === 'adbanner02')
                                                        ? 'PNG, JPG, GIF up to 5MB'
                                                        : 'PNG, JPG, GIF up to 5MB or MP4 up to 25MB'
                                                    }
                                                </p>
                                            </>
                                        )}
                                    </div>
                                    <input
                                        id="file-upload"
                                        name="file-upload"
                                        type="file"
                                        autoComplete="off"
                                        accept={
                                            selectedBanner.id === 'banner01' ? "video/*" : 
                                            (selectedBanner.id === 'adbanner01' || selectedBanner.id === 'adbanner02') ? "image/*" : 
                                            "image/*,video/*"
                                        }
                                        onChange={handleFileChange}
                                        className="sr-only"
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Additional Fields - Conditionally shown for productAd and ServiceAd only */}
                        {isProductOrServiceAd(selectedBanner) && (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                                            Title {!isEditMode && '*'}
                                        </label>
                                        <input
                                            type="text"
                                            id="title"
                                            autoComplete="off"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border dark:bg-black dark:text-white"
                                            placeholder="Enter banner title"
                                            required={!isEditMode}
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                                            Category
                                        </label>
                                        <input
                                            type="text"
                                            id="category"
                                            autoComplete="off"
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border dark:bg-black dark:text-white"
                                            placeholder="e.g., medical, promotion, event"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                                        Description
                                    </label>
                                    <textarea
                                        id="description"
                                        autoComplete="off"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        rows={3}
                                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border dark:bg-black dark:text-white"
                                        placeholder="Enter banner description"
                                    />
                                </div>
                            </>
                        )}

                        {/* URL Inputs - Always shown for all banner types */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="targetUrl" className="block text-sm font-medium text-gray-700 mb-1">
                                    Target URL
                                </label>
                                <input
                                    type="url"
                                    id="targetUrl"
                                    autoComplete="off"
                                    value={targetUrl}
                                    onChange={(e) => setTargetUrl(e.target.value)}
                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border dark:bg-black dark:text-white"
                                    placeholder="https://example.com/landing-page"
                                />
                            </div>

                            <div>
                                <label htmlFor="backupUrl" className="block text-sm font-medium text-gray-700 mb-1">
                                    Backup URL
                                </label>
                                <input
                                    type="url"
                                    id="backupUrl"
                                    autoComplete="off"
                                    value={backupUrl}
                                    onChange={(e) => setBackupUrl(e.target.value)}
                                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border dark:bg-black dark:text-white"
                                    placeholder="https://example.com/fallback-page"
                                />
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-start space-x-3 pt-4">
                            {isEditMode ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-bme_white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:hover:text-black"
                                    >
                                        Cancel Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleUpdateBanner}
                                        disabled={loading || compressing || uploading || (isProductOrServiceAd(selectedBanner) && !title)}
                                        className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 ${(loading || compressing || uploading || (isProductOrServiceAd(selectedBanner) && !title)) ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    >
                                        {(compressing || uploading || loading) ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Updating...
                                            </>
                                        ) : (
                                            'Update Banner'
                                        )}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            clearImage();
                                            const confirmBack = window.confirm("Are you sure you want to cancel? Any unsaved changes will be lost.");
                                            if (confirmBack) {
                                                router.back();
                                            }
                                        }}
                                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-bme_white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:hover:text-black"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSubmit}
                                        disabled={loading || compressing || uploading || !file || (isProductOrServiceAd(selectedBanner) && !title)}
                                        className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${(loading || compressing || uploading || !file || (isProductOrServiceAd(selectedBanner) && !title)) ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    >
                                        {(compressing || uploading || loading) ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Processing...
                                            </>
                                        ) : (
                                            'Upload Banner'
                                        )}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <CustomToastContainer />
            </div>

            {/* modal sec */}
            {isModalOpen && (
                <>
                    <ImageZoomModal
                        imageUrl={modalImage}
                        isOpen={isModalOpen}
                        onClose={closeModal}
                        defaultImage={'/assets/images/defaultImage1.jpg'}
                    />
                </>
            )}
        </div>
    );
};

export default Banners;