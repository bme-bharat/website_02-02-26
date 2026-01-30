'use client'
import React, { useState, useContext } from 'react';
import { useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { useRouter } from 'next/navigation';
import LoaderButton from '@/app/components/LoaderButton';
import { FaFilePdf } from 'react-icons/fa';
import compressImage from '@/app/components/ImageCompressor';
import { BiSolidVideos } from "react-icons/bi";
import { after_sales_service, applications, certifications, operation_mode, power_supply, product_category, types } from '@/app/constants/Data';
import { ImCross } from 'react-icons/im';
import { v4 as uuidv4 } from 'uuid';

const ProductPostScreen = () => {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }


  const [images, setImages] = useState([null]);
  const [video, setVideo] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);



  const [productData, setProductData] = useState({
    title: '',
    description: '',
    price: '',
    discount_price: '',
    offer: '',
    subcategory: '',
    category: '',
    specifications: {
      model_name: '',
      brand: '',
      weight: '',
      dimensions: '',
      application: '',
      operation_mode: '',
      types: '',
      power_supply: '',
      certifications: '',
      warranty: '',
      country_of_origin: '',
      package_contents: '',
      regulatory_and_compliance: '',
      after_sales_service: '',
    },
    accessories: '',
    status: 'Available',
    tags: ''
  });

  const [showOtherInput, setShowOtherInput] = useState({
    application: false,
    operation_mode: false,
    types: false,
    power_supply: false,
    certifications: false,
    after_sales_service: false,
  });

  const product_category_data = Object.keys(product_category);
  const product_sub_category_data = productData.category ? product_category[productData.category] : [];

  const handleImageChange = (index, event) => {
  const file = event.target.files[0];
  if (!file) return;

  // 🚫 BLOCK GIF explicitly
  if (file.type === "image/gif") {
    toast.error("GIF images are not allowed");
    event.target.value = "";
    return;
  }

  // ✅ Allow only these
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.type)) {
    toast.error("Only JPG, PNG and WEBP images are allowed");
    event.target.value = "";
    return;
  }

  const newImages = [...images];
  newImages[index] = file;

  if (index === images.length - 1 && newImages.length < 4) {
    newImages.push(null);
  }

  setImages(newImages);
};


  // Handle image removal
  const handleRemoveImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    if (!newImages.includes(null)) {
      newImages.push(null);
    }

    setImages(newImages);
  };

  const handleVideoChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("video/")) {
      toast.error("Please upload a valid video file.");
      event.target.value = null;
      return;
    }

    if (selectedFile) {
      const videoElement = document.createElement("video");
      videoElement.preload = "metadata";

      videoElement.onloadedmetadata = () => {
        window.URL.revokeObjectURL(videoElement.src);
        const durationInSeconds = videoElement.duration;

        if (durationInSeconds > 1800) {
          toast.error("Video duration exceeds 30 minutes.");
          setVideo(null)
          event.target.value = null;
          return

        }
      };

      videoElement.onerror = () => {
        toast.error("Invalid video file.");
        event.target.value = null;
        setVideo(null)
        return
      };

      videoElement.src = URL.createObjectURL(selectedFile);
    }

    setVideo(selectedFile);
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;
  // Check size (5 MB = 5 * 1024 * 1024 bytes)
  if (selectedFile.size > 5 * 1024 * 1024) {
       toast.error("File size exceeds 5MB. Please upload a smaller file.");
    event.target.value = ""; // Reset input
    return;
  }

    setFile(selectedFile);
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

    if (!(uploadFile instanceof Object)) {
      return uploadFile;
    }

    const isImage = uploadFileType.startsWith("image");
    const isVideo = uploadFileType.startsWith("video");
    const isDocument =
      uploadFileType === "application/pdf" ||
      uploadFileType === "application/msword" ||
      uploadFileType.startsWith("application/vnd.openxmlformats-officedocument");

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
    if (isVideo) {
      const uuid = uuidv4();

      const VideofileKey = "web-" + uuid + "." + uploadFileType.split("/")[1]
      try {
        // Step 1: Getting preSigned url for video
        const res = await apiClient.post("/uploadFileToS3", {
          command: "uploadFileToS3",
          fileKey: VideofileKey,
          headers: {
            "Content-Type": uploadFileType,
            "Content-Length": uploadFile.size,
          },
        });

        if (res.data.status === "success") {
          let videoFileKey = res.data.fileKey;
          let videoUrl = res.data.url;

          // uploading video to s3 (video uploaded)
          const putResponse = await axios.put(videoUrl, uploadFile, {
            headers: { "Content-Type": uploadFileType },
          });

          if (putResponse.status === 200) {
            return videoFileKey
          }
        } else {
          toast.error(res.data.errorMessage);
        }
      } catch (error) {
        toast.error("An error occurred during file upload.");
      } finally {
        setUploading(false);
      }
    }
    try {
      const res = await apiClient.post("/uploadFileToS3", {
        command: "uploadFileToS3",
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

  const handleProductSubmission = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {

      if (!productData.title?.trim()) {
        toast.error("Product name is required")
        return setLoading(false)
      }

      if (!productData.description?.trim()) {
        toast.error("Product description is required")
        return setLoading(false)

      }

      if (!productData.category?.trim()) {
        toast.error("Product category is required")
        return setLoading(false)
      }

      if (!productData.subcategory?.trim()) {
        toast.error("Product subcategory is required")
        return setLoading(false)
      }

      if (!productData.specifications.brand?.trim()) {
        toast.error("Product brand is required")
        return setLoading(false)
      }
      if (!productData.specifications.model_name?.trim()) {
        toast.error("Product model name is required")
        return setLoading(false)
      }
      if (!productData.specifications.country_of_origin?.trim()) {
        toast.error("Country of origin is required")
        return setLoading(false)
      }

      if (!productData.tags?.trim()) {
        toast.error("Product keywords are required")
        return setLoading(false)
      }

      if (images[0] === null) {
        toast.error("Product image is required")
        return setLoading(false)
      }


      const compressedImages = await Promise.all(
        images.map(image => {
          if (image !== null) {
            return compressFile(image, image.type);
          }
        }).filter(Boolean)
      );

      const compressedVideo = video ? await compressFile(video, video.type) : null;
      const compressedFile = file ? await compressFile(file, file.type) : null;

      const uploadedImageKeys = await Promise.all(compressedImages.map(image => handleUploadFile(image, image.type)));
      const uploadedVideoKey = compressedVideo ? await handleUploadFile(compressedVideo, compressedVideo.type) : null;
      const uploadedFileKey = compressedFile ? await handleUploadFile(compressedFile, compressedFile.type) : null;

      const rawSpecifications = {
        model_name: productData.specifications.model_name?.trim(),
        brand: productData.specifications.brand?.trim(),
        weight: productData.specifications.weight?.trim(),
        dimensions: productData.specifications.dimensions?.trim(),
        application: productData.specifications.application?.trim(),
        operation_mode: productData.specifications.operation_mode?.trim(),
        types: productData.specifications.types?.trim(),
        power_supply: productData.specifications.power_supply?.trim(),
        certifications: productData.specifications.certifications?.trim(),
        warranty: productData.specifications.warranty?.trim(),
        country_of_origin: productData.specifications.country_of_origin?.trim(),
        package_contents: productData.specifications.package_contents?.trim(),
        after_sales_service: productData.specifications.after_sales_service?.trim(),
        regulatory_and_compliance: productData.specifications.regulatory_and_compliance?.trim(),
      };

      const filteredSpecifications = Object.fromEntries(
        Object.entries(rawSpecifications).filter(([_, value]) => value)
      );

      const productPayload = {
        command: "createProduct",
        company_id: user.company_id,
        title: productData.title?.trim(),
        description: productData.description?.trim(),
        price: productData.price.trim(),
        discount_price: productData.discount_price,
        offer: productData.offer,
        category: productData.category,
        subcategory: productData.subcategory,
        images: uploadedImageKeys,
        videos: uploadedVideoKey ? [uploadedVideoKey] : [],
        files: uploadedFileKey ? [uploadedFileKey] : [],
        specifications: filteredSpecifications,
        accessories: productData.accessories?.trim(),
        status: productData.status,
        tags: productData.tags
      };



      const res = await apiClient.post("/createProduct", productPayload);
      if (res.data.status === "success") {
        toast.success("The product has been created.");
        setTimeout(() => {
          router.back();
        }, 100);
      } else {
        toast.error(res.data.message || res.data.errorMessage);
      }
    } catch (error) {
      console.error("Error in handleProductSubmission:", error.message);
      toast.error("An error occurred while submitting the product.");
    } finally {
      setLoading(false);
    }
  };

  const clearImages = () => {
    setImages([]);
    document.getElementById("image-upload").value = '';
  };

  const clearVideo = () => {
    setVideo(null);
    document.getElementById("video-upload").value = '';
  };

  const clearFile = () => {
    setFile(null);
    document.getElementById("file-upload").value = '';
  };

  return (
    <div className='max-w-bme w-full py-10 mx-auto'>
      <div className="max-w-3xl w-[90%] md:w-full mx-auto bg-bme_white rounded-xl shadow-sm p-6 md:p-8">
        <h1 className="text-2xl md:text-2xl font-bold mb-6 text-bme_blue">Add product</h1>
        <hr className="-mt-4 mb-8 border-gray-300" />
        <form className="max-w-3xl w-[90%] md:w-full mx-auto" >
          <div className="my-4">
            <label htmlFor="title" className="block mb-2 text-text_grey">
              Product name *
            </label>
            <input
              id="title"
                         autoComplete="off"
              type="text"
       
              value={productData.title}
              onChange={(e) => setProductData({ ...productData, title: e.target.value })}
              className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
              required
            />
          </div>

          <div className="my-4">
            <label htmlFor="description" className="block mb-2 text-text_grey">
              Description *
            </label>
            <textarea
              id="description"
              value={productData.description}
              onChange={(e) => setProductData({ ...productData, description: e.target.value })}
              className="bg-gray-50 h-52 border border-gray-300 text-text_grey bme-input rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
              required
            />
          </div>

          <div className="my-4">
            <label htmlFor="price" className="block mb-2 text-text_grey">
              Price
            </label>
            <input
              id="price"
              type="number"
                         autoComplete="off"
              value={productData.price}
              onChange={(e) => setProductData({ ...productData, price: e.target.value })}
              className="bg-gray-50 border bme-input appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"

            />
          </div>

          {/* <div className="my-4">
          <label htmlFor="discount_price" className="block mb-2 text-text_grey">
            Discount Price
          </label>
          <input
            id="discount_price"
            type="number"
            value={productData.discount_price}
            onChange={(e) => setProductData({ ...productData, discount_price: e.target.value })}
            className="bg-gray-50 border bme-input appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"

          />
        </div>

        <div className="my-4">
          <label htmlFor="offer" className="block mb-2 text-text_grey">
            Offer (optional)
          </label>
          <input
            id="offer"
            type="number"
            value={productData.offer}
            onChange={(e) => setProductData({ ...productData, offer: e.target.value })}
            className="bg-gray-50 border bme-input appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"

          />
        </div> */}

          <div className='flex gap-4 w-full'>
            <div className="my-4 w-full">
              <label htmlFor="category" className="block mb-2 text-text_grey">
                Category *
              </label>
              <select
                id="category"
                value={productData.category}
                onChange={(e) => setProductData({ ...productData, category: e.target.value, subcategory: '' })}
                className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                required
              >
                <option value="">Select product category</option>
                {product_category_data?.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>


            <div className="my-4 w-full">
              <label htmlFor="subcategory" className="block mb-2 text-text_grey">
                Sub category *
              </label>
              <select
                id="subcategory"
                type="text"
                value={productData.subcategory}
                onChange={(e) => setProductData({ ...productData, subcategory: e.target.value })}
                className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                required
              >
                <option value="">Select product sub category</option>
                {product_sub_category_data?.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

          </div>
          <hr></hr>
          <div className="my-4">
            <label htmlFor="specifications" className="block mb-2 text-text_grey">
              General informations *
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div className="my-2">
                <label htmlFor="brand" className="block mb-2 text-text_grey">
                  Brand *
                </label>
                <input
                  id="brand"
                             autoComplete="off"
                  type="text"
                  value={productData.specifications.brand}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, brand: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  required
                />
              </div>

              <div className="my-2">
                <label htmlFor="model_name" className="block mb-2 text-text_grey">
                  Model name *
                </label>
                <input
                  id="model_name"
                             autoComplete="off"
                  type="text"
                  value={productData.specifications.model_name}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, model_name: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  required
                />
              </div>

              <div className="my-2">
                <label htmlFor="weight" className="block mb-2 text-text_grey">
                  Weight
                </label>
                <input
                  id="weight"
                             autoComplete="off"
                  type="text"
                  value={productData.specifications.weight}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, weight: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                />
              </div>

              <div className="my-2">
                <label htmlFor="dimensions" className="block mb-2 text-text_grey">
                  Dimensions
                </label>
                <input
                  id="dimensions"
                  type="text"
                             autoComplete="off"
                  value={productData.specifications.dimensions}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, dimensions: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                />
              </div>



              <div className="my-2">
                <label htmlFor="application" className="block mb-2 text-text_grey">
                  Application
                </label>
                <select
                  id="application"
                  type="text"
                  value={productData.specifications.application}
                  onChange={(e) => {
                    setShowOtherInput({ ...showOtherInput, application: e.target.value === "Other" });

                    setProductData({
                      ...productData,
                      specifications: {
                        ...productData.specifications,
                        application: e.target.value === "Other" ? "" : e.target.value,
                      },
                    });
                    if (e.target.value === "Other") {
                      setTimeout(() => {
                        document.getElementById('other-application')?.focus()
                      }, 100)
                    }
                  }}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                >
                  <option value="">Select product application</option>
                  {applications.map((item) => (
                    <option key={item.value} value={item.label}>
                      {item.label}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {showOtherInput.application && (
                  <><label htmlFor="application" className="block my-2 text-text_grey text-sm">
                    Specify other application
                  </label><input
                      id="other-application"
                                 autoComplete="off"
                      type="text"
                      value={productData.specifications.application}
                      onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, application: e.target.value } })}
                      className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5 mt-2"

                    /></>
                )}
              </div>

              <div className='my-2'>
                <label htmlFor="application" className="block mb-2 text-text_grey">
                  Operation mode
                </label>
                <select
                  id="operation_mode"
                  type="text"
                  value={productData.specifications.operation_mode}
                  onChange={(e) => {
                    setShowOtherInput({ ...showOtherInput, operation_mode: e.target.value === "Other" })
                    setProductData({ ...productData, specifications: { ...productData.specifications, operation_mode: e.target.value === 'Other' ? "" : e.target.value } })
                    if (e.target.value === "Other") {
                      setTimeout(() => {
                        document.getElementById("other-operation-mode")?.focus()
                      }, 100)
                    }
                  }}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                >
                  <option value="">Select Operation Mode</option>
                  {operation_mode.map((category) => (
                    <option key={category.value} value={category.label}>
                      {category.label}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>

                {showOtherInput.operation_mode && (
                  <>
                    <label htmlFor="application" className="block my-2 text-text_grey text-sm">
                      Specify other operation mode
                    </label>
                    <input
                      type='text'
                                 autoComplete="off"
                      id='other-operation-mode'
                      value={productData.specifications.operation_mode}
                      onChange={(e) => {
                        setProductData({ ...productData, specifications: { ...productData.specifications, operation_mode: e.target.value } })
                      }}
                      className='bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5'
                    />
                  </>
                )}
              </div>


              <div className="my-2">
                <label htmlFor="types" className="block mb-2 text-text_grey">
                  Types
                </label>
                <select
                  id="types"
                  type="text"
                  value={productData.specifications.types}
                  onChange={(e) => {
                    setShowOtherInput({ ...showOtherInput, types: e.target.value === "Other" });

                    setProductData({
                      ...productData,
                      specifications: {
                        ...productData.specifications,
                        types: e.target.value === "Other" ? "" : e.target.value,
                      },
                    });
                    if (e.target.value === "Other") {
                      setTimeout(() => {
                        document.getElementById('other-types')?.focus()
                      }, 100)
                    }
                  }}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                >
                  <option value="">Select types</option>
                  {types.map((item) => (
                    <option key={item.value} value={item.label}>
                      {item.label}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {showOtherInput.types && (
                  <><label htmlFor="types" className="block my-2 text-text_grey text-sm">
                    Specify other types
                  </label><input
                      id="other-types"
                                 autoComplete="off"
                      type="text"
                      value={productData.specifications.types}
                      onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, types: e.target.value } })}
                      className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5 mt-2"
                    /></>
                )}
              </div>

              <div className="my-2">
                <label htmlFor="power_supply" className="block mb-2 text-text_grey">
                  Power supply
                </label>
                <select
                  id="power_supply"
                  type="text"
                  value={productData.specifications.power_supply}
                  onChange={(e) => {
                    setShowOtherInput({ ...showOtherInput, power_supply: e.target.value === "Other" });

                    setProductData({
                      ...productData,
                      specifications: {
                        ...productData.specifications,
                        power_supply: e.target.value === "Other" ? "" : e.target.value,
                      },
                    });
                    if (e.target.value === "Other") {
                      setTimeout(() => {
                        document.getElementById('other-power_supply')?.focus()
                      }, 100)
                    }
                  }}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                >
                  <option value="">Select power supply</option>
                  {power_supply.map((item) => (
                    <option key={item.value} value={item.label}>
                      {item.label}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {showOtherInput.power_supply && (
                  <><label htmlFor="power_supply" className="block my-2 text-text_grey text-sm">
                    Specify other power supply
                  </label><input
                      id="other-power_supply"
                      type="text"
                                 autoComplete="off"
                      value={productData.specifications.power_supply}
                      onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, power_supply: e.target.value } })}
                      className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5 mt-2"
                    /></>
                )}
              </div>

              <div className="my-2">
                <label htmlFor="certifications" className="block mb-2 text-text_grey">
                  Certifications
                </label>
                <select
                  id="certifications"
                  type="text"
                  value={productData.specifications.certifications}
                  onChange={(e) => {
                    setShowOtherInput({ ...showOtherInput, certifications: e.target.value === "Other" });

                    setProductData({
                      ...productData,
                      specifications: {
                        ...productData.specifications,
                        certifications: e.target.value === "Other" ? "" : e.target.value,
                      },
                    });
                    if (e.target.value === "Other") {
                      setTimeout(() => {
                        document.getElementById('other-certifications')?.focus()
                      }, 100)
                    }
                  }}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                >
                  <option value="">Select product certifications</option>
                  {certifications.map((item) => (
                    <option key={item.value} value={item.label}>
                      {item.label}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {showOtherInput.certifications && (
                  <><label htmlFor="certifications" className="block my-2 text-text_grey text-sm">
                    Specify other certifications
                  </label><input
                      id="other-certifications"
                      type="text"
                     autoComplete="off"
                      value={productData.specifications.certifications}
                      onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, certifications: e.target.value } })}
                      className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5 mt-2"
                    /></>
                )}
              </div>

              <div className="my-2">
                <label htmlFor="Warranty" className="block mb-2 text-text_grey">
                  Warranty
                </label>

                <input
                  id="Warranty"
                  type="text"
                autoComplete="off"
                  value={productData.specifications.warranty}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, warranty: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                />
              </div>

              <div className="my-2">
                <label htmlFor="country_of_origin" className="block mb-2 text-text_grey">
                  Country of origin *
                </label>
                <input
                  id="country_of_origin"
                  type="text"
                         autoComplete="off"
                  value={productData.specifications.country_of_origin}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, country_of_origin: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  required
                />
              </div>




              <div className="my-2">
                <label htmlFor="package_contents" className="block mb-2 text-text_grey">
                  Package contents
                </label>
                <input
                  id="package_contents"
                  type="text"
                   autoComplete="off"
                  value={productData.specifications.package_contents}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, package_contents: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                />
              </div>



              <div className="my-2">
                <label htmlFor="after_sales_service" className="block mb-2 text-text_grey">
                  After sale service
                </label>
                <select
                  id="after_sales_service"
                  type="text"
                  value={productData.specifications.after_sales_service}
                  onChange={(e) => {
                    setShowOtherInput({ ...showOtherInput, after_sales_service: e.target.value === "Other" });

                    setProductData({
                      ...productData,
                      specifications: {
                        ...productData.specifications,
                        after_sales_service: e.target.value === "Other" ? "" : e.target.value,
                      },
                    });
                    if (e.target.value === "Other") {
                      setTimeout(() => {
                        document.getElementById('other-after_sales_service')?.focus()
                      }, 100)
                    }
                  }}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                >
                  <option value="">Select after sale service</option>
                  {after_sales_service.map((item) => (
                    <option key={item.value} value={item.label}>
                      {item.label}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {showOtherInput.after_sales_service && (
                  <><label htmlFor="after_sales_service" className="block my-2 text-text_grey text-sm">
                    Specify other after sales & service
                  </label><input
                      id="other-after_sales_service"
                      type="text"
                           autoComplete="off"
                      value={productData.specifications.after_sales_service}
                      onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, after_sales_service: e.target.value } })}
                      className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5 mt-2"
                    /></>
                )}
              </div>

              <div className="my-2">
                <label htmlFor="regulatory_and_compliance" className="block mb-2 text-text_grey">
                  Regulatory and compliance
                </label>

                <input
                  id="regulatory_and_compliance"
                  type="text"
                   autoComplete="off"
                  value={productData.specifications.regulatory_and_compliance}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, regulatory_and_compliance: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                />
              </div>


            </div>
          </div>

          <hr></hr>


          <div className="my-4">
            <label htmlFor="accessories" className="block mb-2 text-text_grey">
              Accessories
            </label>
            <input
              id="accessories"
              autoComplete="off"
              type="text"
              value={productData.accessories}
              onChange={(e) => setProductData({ ...productData, accessories: e.target.value })}
              className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
            />
          </div>




          <div className="my-4">
            <label htmlFor="tags" className="block mb-2 text-text_grey">
              Product keywords *
            </label>
            <input
              id="tags"
              type="text"
             autoComplete="off"
              value={productData.tags}
              onChange={(e) => setProductData({ ...productData, tags: e.target.value })}
              placeholder='Product keywords (comma seperated)'
              className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative border p-4 rounded-lg">
                <label htmlFor={`image-upload-${index}`} className="cursor-pointer">
                  {image ? (
                    typeof image === "object" && image instanceof Blob ? (
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Selected ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-32 flex items-center justify-center bg-bme_grey rounded-lg">
                        <span className="text-text_grey">Invalid image</span>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-32 flex items-center justify-center bg-bme_grey rounded-lg">
                      <span className="text-text_grey">
                        Upload product image {index + 1} {index === 0 ? "*" : null}
                      </span>
                    </div>
                  )}
                </label>
                <input
                  id={`image-upload-${index}`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleImageChange(index, e)}
                  className="hidden"
                  disabled={images?.length === 4 && image !== null} // Disable if max images are reached
                />
                {image && (
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 bg-bme_white border border-black rounded-md p-1 "
                  >
                    <ImCross className='w-3 h-3' />

                  </button>
                )}
              </div>
            ))}
          </div>
          <label htmlFor="video-upload" className="block text-text_grey mt-4 mb-2">
            Upload product catalogue
          </label>
          <div className='flex justify-start gap-2 items-center flex-col md:flex-row '>

            <div className="mb-4">

              <input
                id="video-upload"
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="hidden"
              />

              <div className="relative border p-4 rounded-lg ">

                <div className="flex justify-center">
                  {!video && (
                    <div className="w-72 h-32 flex items-center justify-center bg-bme_grey rounded-lg" onClick={() => document.getElementById("video-upload").click()}>
                      <span className="text-text_grey"><BiSolidVideos className='w-10 h-10' /></span>
                    </div>
                  )}
                  {video && (
                    <div className="relative mt-4 inline-block">
                      <video controls className="w-full h-auto max-h-96 object-contain bg-bme_white">
                        <source src={URL.createObjectURL(video)} type={video.type} />
                        Your browser does not support the video tag.
                      </video>


                      <button
                        type="button"
                        onClick={() => clearVideo()}
                        className="absolute top-2 right-2 bg-bme_white border border-black rounded-md p-1 "
                      >
                        <ImCross className='w-3 h-3' />
                      </button>

                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mb-4">
              {/* <label htmlFor="file-upload" className="block text-text_grey">
            Upload File (pdf) (max 1)
          </label> */}
              <input
                id="file-upload"
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="relative border p-4 rounded-lg ">

                <div className="flex justify-center">
                  {!file && (
                    <div className="w-72 h-32 flex items-center justify-center bg-bme_grey rounded-lg" onClick={() => document.getElementById("file-upload").click()}>
                      <span className="text-text_grey"><FaFilePdf className='w-10 h-10' /></span>
                    </div>
                  )}
                  {file && (
                    <div className="relative mt-4 inline-block">
                      {file.type === "application/pdf" && (
                        <div className='h-40 w-full flex flex-col justify-center items-center '>
                          <p className='font-bold'>File Selected: {file.name}.</p>
                          {/* <p className='text-text_grey'>Preview not available for this file.</p> */}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => clearFile()}
                        className="absolute top-2 right-2 bg-bme_white border border-black rounded-md p-1 "
                      >
                        <ImCross className='w-3 h-3' />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>




          <div className="flex gap-2 mt-5">
            <button
              type="button"
              onClick={(e) => handleProductSubmission(e)}
              className={`custom-btn ${loading || compressing || uploading ? "bg-bme_grey cursor-not-allowed" : ""}`}
              disabled={loading || compressing || uploading}
            >
              <div className="flex justify-center items-center">
                {(compressing || uploading || loading) && <LoaderButton />}
                {compressing ? "Compressing" : uploading ? "Uploading" : loading ? "Posting" : "Post"}
              </div>
            </button>

            <button type="button" className="custom-btn ml-2" onClick={() => {
              const confirmBack = window.confirm("Are you sure you want to go back?");
              if (confirmBack) {
                router.back();
              }
            }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default ProductPostScreen;