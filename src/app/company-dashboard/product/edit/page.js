'use client'
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import { useRouter, useSearchParams } from 'next/navigation';
import LoaderButton from '@/app/components/LoaderButton';
import { FaFilePdf, FaPencilAlt } from 'react-icons/fa';
import compressImage from '@/app/components/ImageCompressor';
import { after_sales_service, applications, availability, certifications, installation_support, operation_mode, power_supply, product_category, product_status, types } from '@/app/constants/Data';
import { BiSolidVideos } from 'react-icons/bi';
import { ImCross } from 'react-icons/im';
import { v4 as uuidv4 } from 'uuid';

const ProductEdit = () => {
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
  
  const searchParams = useSearchParams();
  const productStr = searchParams.get('product_id');
  const product_id = productStr ? JSON.parse(decodeURIComponent(productStr)) : null;

  const [images, setImages] = useState([null, null, null, null]);
  const [video, setVideo] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [productsFileUrls, setProductsFileUrls] = useState({});

  const [filesToDelete, setFilesToDelete] = useState({
    images: [],
    video: null,
    file: null
  });

  const [productData, setProductData] = useState({
    title: '',
    description: '',
    company_id: '',
    price: '',
    discount_price: '',
    offer: '',
    subcategory: '',
    category: '',
    specifications: {
      model_name: '',
      brand: '',
      application: '',
      operation_mode: '',
      types: '',
      weight: '',
      dimensions: '',
      power_supply: '',
      certifications: '',
      warranty: '',
      country_of_origin: '',
      minimum_order_quantity: '',
      package_contents: '',
      regulatory_and_compliance: '',
      delivery_time: '',
      installation_support: '',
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

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await apiClient.post("/getProduct", { command: "getProduct", product_id: product_id });
        if (res.data.status === "success") {
          const product = res.data.response;
          setProductData({
            title: product.title,
            company_id: product?.company_id,
            description: product.description,
            price: product.price,
            discount_price: product.discount_price,
            offer: product.offer,
            subcategory: product.subcategory,
            category: product.category,
            specifications: product.specifications,
            accessories: product.accessories,
            status: product.status,
            tags: product.tags
          });

          setShowOtherInput({
            application: !applications?.some((item) => item.label === product?.specifications?.application) && product?.specifications?.application != "",
            operation_mode: !operation_mode.some((item) => item.label === product.specifications.operation_mode) && product?.specifications?.operation_mode != "",
            types: !types.some((item) => item.label === product.specifications.types) && product?.specifications?.types != "",
            power_supply: !power_supply.some((item) => item.label === product.specifications.power_supply) && product?.specifications?.power_supply != "",
            certifications: !certifications.some((item) => item.label === product.specifications.certifications) && product?.specifications?.certifications != "",
            after_sales_service: !after_sales_service.some((item) => item.label === product.specifications.after_sales_service) && product?.specifications?.after_sales_service != "",
          })

          const imageFiles = await Promise.all(product.images.map(async (fileKey) => {
            try {
              const res = await apiClient.post(
                process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                {
                  command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                  key: fileKey,
                }
              );
              const img_url = await res.data;
              if (img_url) {
                productsFileUrls[fileKey] = img_url
                return fileKey
              }
            } catch (error) {
              console.error("Error fetching image URL:", error);
            }
          }));

          const paddedImages = [...imageFiles, ...new Array(Math.max(0, 4 - imageFiles?.length)).fill(null)];
          setImages(paddedImages.slice(0, 4));

          if (product.videos?.length > 0) {
            try {
              const res = await apiClient.post(
                process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                {
                  command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                  key: product.videos[0],
                }
              );
              const img_url = await res.data;
              if (img_url) {
                productsFileUrls[product.videos[0]] = img_url
                setVideo(product.videos[0])
              }
            } catch (error) {
              console.error("Error fetching image URL:", error);
            }
          }

          if (product.files?.length > 0) {
            try {
              const res = await apiClient.post(
                process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                {
                  command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                  key: product.files[0],
                }
              );
              const img_url = await res.data;
              if (img_url) {
                productsFileUrls[product.files[0]] = img_url
                setFile(product.files[0])
              }
            } catch (error) {
              console.error("Error fetching image URL:", error);
            }
          }
        }
      } catch (error) {
        toast.error("Failed to fetch product data.");
      }
    };

    fetchProduct();

  }, [product_id]);

  const handleImageChange = (index, event) => {
  const file = event.target.files[0];
  if (!file) return;

  // 🚫 BLOCK GIF
  if (file.type === "image/gif") {
    toast.error("GIF images are not allowed");
    event.target.value = "";
    return;
  }

  // ✅ Allow only these formats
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
  setImages(newImages);
};


  const handleVideoChange = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("video/")) {
      toast.error("Please upload a valid video file.");
      return;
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
    if (type?.startsWith("image/")) {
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
      if (images[0] === null & images[1] === null & images[2] === null & images[3] === null) {
        toast.error("Product image is required")
        return setLoading(false)
      }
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
          if (image instanceof Object) {
            return compressFile(image, image.type);
          } else {
            return image
          }
        }).filter(Boolean)
      );

      const compressedVideo = video ? await compressFile(video, video.type) : null;
      const compressedFile = file ? await compressFile(file, file.type) : null;

      const uploadedImageKeys = await Promise.all(compressedImages.map(image => handleUploadFile(image, image.type)));
      const uploadedVideoKey = compressedVideo ? await handleUploadFile(compressedVideo, compressedVideo.type) : null;
      const uploadedFileKey = compressedFile ? await handleUploadFile(compressedFile, compressedFile.type) : null;

      const productPayload = {
        command: "updateProduct",
        product_id: product_id,
        company_id: productData?.company_id,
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
        specifications: {
          model_name: productData.specifications.model_name?.trim(),
          brand: productData.specifications.brand?.trim(),
          application: productData.specifications.application?.trim(),
          operation_mode: productData.specifications.operation_mode?.trim(),
          types: productData.specifications.types?.trim(),
          weight: productData.specifications.weight?.trim(),
          dimensions: productData.specifications.dimensions?.trim(),
          power_supply: productData.specifications.power_supply?.trim(),
          certifications: productData.specifications.certifications?.trim(),
          warranty: productData.specifications.warranty?.trim(),
          country_of_origin: productData.specifications.country_of_origin?.trim(),
          minimum_order_quantity: productData.specifications.minimum_order_quantity?.trim(),
          package_contents: productData.specifications.package_contents?.trim(),
          regulatory_and_compliance: productData.specifications.regulatory_and_compliance?.trim(),
          delivery_time: productData.specifications.delivery_time?.trim(),
          installation_support: productData.specifications.installation_support?.trim(),
          after_sales_service: productData.specifications.after_sales_service?.trim(),
        },
        accessories: productData.accessories?.trim(),
        status: productData.status,
        tags: productData.tags
      };

      const res = await apiClient.post("/updateProduct", productPayload);
      if (res.data.status === "success") {
        await deleteMarkedFiles();
        toast.success(`Product updated successfully.`);

 const cachedProducts = JSON.parse(sessionStorage.getItem("productList")) || [];

// Update the edited product
const updatedProducts = cachedProducts.map(product =>
    product.product_id === product_id
        ? {
            ...product,
            ...productPayload,       // your updated product data
            images: uploadedImageKeys,
            videos: uploadedVideoKey ? [uploadedVideoKey] : [],
            files: uploadedFileKey ? [uploadedFileKey] : []
        }
        : product
);

// Save back to sessionStorage
sessionStorage.setItem("productList", JSON.stringify(updatedProducts));
        setTimeout(() => {
          router.back();
        }, 500);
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

  const deleteMarkedFiles = async () => {
    try {
      // Delete marked images
      await Promise.all(filesToDelete.images.map(key =>
        key && deleteFileFromS3(key)
      ));

      // Delete marked video if exists
      if (filesToDelete.video) {
        await deleteFileFromS3(filesToDelete.video);
      }

      // Delete marked file if exists
      if (filesToDelete.file) {
        await deleteFileFromS3(filesToDelete.file);
      }

      // Clear the deletion queue
      setFilesToDelete({
        images: [],
        video: null,
        file: null
      });
    } catch (error) {
      console.error("Error deleting marked files:", error);
    }
  };

  const deleteFileFromS3 = async (key) => {
    try {
      const response = await apiClient.post("/deleteFileFromS3", {
        command: "deleteFileFromS3",
        key: key,
      });
    } catch (error) {
      console.error("Error deleting file:", error);
      return false;
    }
  };

  const clearImages = () => {
    setImages([]);
    document.getElementById("image-upload").value = '';
  };
  const handleRemoveImage = (index) => {
    const newImages = [...images];
    if (typeof newImages[index] === "string") { // If it's an existing S3 file
      setFilesToDelete(prev => ({
        ...prev,
        images: [...prev.images, newImages[index]]
      }));
    }
    newImages[index] = null;
    setImages(newImages);
  };

  const clearVideo = () => {
    if (video && typeof video === "string") { // If it's an existing S3 file
      setFilesToDelete(prev => ({
        ...prev,
        video: video
      }));
    }
    setVideo(null);
    document.getElementById("video-upload").value = '';
  };

  const clearFile = () => {
    if (file && typeof file === "string") { // If it's an existing S3 file
      setFilesToDelete(prev => ({
        ...prev,
        file: file
      }));
    }
    setFile(null);
    document.getElementById("file-upload").value = '';
  };

  return (
    <div className='max-w-bme w-full py-10 mx-auto'>
      <div className="max-w-3xl w-[90%] md:w-full mx-auto bg-bme_white rounded-xl shadow-sm p-6 md:p-8">
        <h1 className="text-2xl md:text-2xl font-bold mb-6 text-bme_blue">Edit product</h1>
        <hr className="-mt-4 mb-8 border-gray-300" />
        <form className="max-w-3xl w-[90%] md:w-full mx-auto">
          <div className="my-4">
            <label htmlFor="title" className="block mb-2 text-text_grey">
              Product name *
            </label>
            <input
              id="title"
              type="text"
                         autoComplete="off"
              value={productData.title}
              onChange={(e) => setProductData({ ...productData, title: e.target.value })}
              className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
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
              className="bg-gray-50 h-52 border border-gray-300 text-text_grey bme-input rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5"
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
              className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"


            />
          </div>

 

          <div className='flex gap-4 w-full'>
            <div className="my-4 w-full">
              <label htmlFor="category" className="block mb-2 text-text_grey">
                Category *
              </label>
              <select
                id="category"
                value={productData.category}
                onChange={(e) => setProductData({ ...productData, category: e.target.value, subcategory: '' })}
                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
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
                Sub Category *
              </label>
              <select
                id="subcategory"
                type="text"
                value={productData.subcategory}
                onChange={(e) => setProductData({ ...productData, subcategory: e.target.value })}
                className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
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
                  type="text"
                  value={productData.specifications.brand}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, brand: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  placeholder="Brand"
                  required
                />
              </div>

              <div className="my-2">
                <label htmlFor="model_name" className="block mb-2 text-text_grey">
                  Model name *
                </label>
                <input
                  id="model_name"
                  type="text"
                  value={productData.specifications.model_name}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, model_name: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  placeholder="Model name"
                  required
                />
              </div>

              <div className="my-2">
                <label htmlFor="weight" className="block mb-2 text-text_grey">
                  Weight
                </label>
                <input
                  id="weight"
                  type="text"
                  value={productData.specifications.weight}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, weight: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  placeholder="Weight"
                />
              </div>

              <div className="my-2">
                <label htmlFor="dimensions" className="block mb-2 text-text_grey">
                  Dimensions
                </label>
                <input
                  id="dimensions"
                  type="text"
                  value={productData.specifications.dimensions}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, dimensions: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  placeholder="Dimensions (L × W × H in cm) "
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
                  placeholder="Applications"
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
                      type="text"
                      value={productData.specifications.application}
                      onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, application: e.target.value } })}
                      className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5 mt-2"
                      placeholder="Please specify other application" /></>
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
                  placeholder="Operation Mode"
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
                      id='other-operation-mode'
                      value={productData.specifications.operation_mode}
                      onChange={(e) => {
                        setProductData({ ...productData, specifications: { ...productData.specifications, operation_mode: e.target.value } })
                      }}
                      className='bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5'
                      placeholder='Operation mode'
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
                  placeholder="Types"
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
                      type="text"
                      value={productData.specifications.types}
                      onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, types: e.target.value } })}
                      className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5 mt-2"
                      placeholder="Please specify other types" /></>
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
                  placeholder="Power supply"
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
                      placeholder="Please specify other power supply" /></>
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
                  placeholder="Certifications"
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
                      placeholder="Please specify other certifications" /></>
                )}
              </div>

              <div className="my-2">
                <label htmlFor="Warranty" className="block mb-2 text-text_grey">
                  Warranty
                </label>

                <input
                  id="Warranty"
                             autoComplete="off"
                  type="text"
                  value={productData.specifications.warranty}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, warranty: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  placeholder="Warranty (Months/Years) "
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
                  placeholder="Country of origin"
                  required
                />
              </div>


              <div className="my-2">
                <label htmlFor="minimum_order_quantity" className="block mb-2 text-text_grey">
                  Minimum Order Quantity
                </label>

                <input
                  id="minimum_order_quantity"
                  type="text"
                             autoComplete="off"
                  value={productData.specifications.minimum_order_quantity}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, minimum_order_quantity: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  placeholder="Minimum Order Quantity"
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
                  placeholder="Package contents"
                />
              </div>



              <div className="my-2">
                <label htmlFor="after_sales_service" className="block mb-2 text-text_grey">
                  After sales & service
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
                  placeholder="after_sales_services"
                >
                  <option value="">Select after sales & service</option>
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
                      placeholder="Please specify other after sales & service" /></>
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
                  placeholder="Regulatory and compliance"
                />
              </div>



              <div className="my-2">
                <label htmlFor="delivery_time" className="block mb-2 text-text_grey">
                  Package delivery time
                </label>
                <input
                  id="delivery_time"
                  type="text"
                             autoComplete="off"
                  value={productData.specifications.delivery_time}
                  onChange={(e) => setProductData({ ...productData, specifications: { ...productData.specifications, delivery_time: e.target.value } })}
                  className="bg-gray-50 bme-input border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-bme_blue block w-full p-2.5"
                  placeholder="Package delivery time"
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
              type="text"
                         autoComplete="off"
              value={productData.accessories}
              onChange={(e) => setProductData({ ...productData, accessories: e.target.value })}
              className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
            />
          </div>
          {/* <div className="my-4">

          <label htmlFor="status" className="block mb-2 text-text_grey">
            Product Status *
          </label>
          <select
            id="status"
            type="text"
            value={productData.status}
            onChange={(e) => setProductData({ ...productData, status: e.target.value })}
            className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
          >
            <option value="">Select Product status</option>
            {product_status.map((category) => (
              <option key={category.value} value={category.label}>
                {category.label}
              </option>
            ))}
          </select>
        </div> */}


          <div className="my-4">
            <label htmlFor="tags" className="block mb-2 text-text_grey">
              Product keywords *
            </label>
            <input
              id="tags"
              type="text"
                         autoComplete="off"
              value={productData.tags}
              placeholder='Product keywords (comma seperated)'
              onChange={(e) => setProductData({ ...productData, tags: e.target.value })}
              className="bg-gray-50 border border-gray-300 text-text_grey rounded-lg focus:ring-bme_blue focus:border-blue-500 block w-full p-2.5 bme-input"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {images.map((image, index) => {
              let url = typeof image === "string"
                ? productsFileUrls[image]
                : image instanceof File
                  ? URL.createObjectURL(image)
                  : "/assets/images/company-defaultImage.jpg";

              return (
                <div key={index} className="relative border p-4 rounded-lg">
                  <label htmlFor={`image-upload-${index}`} className="cursor-pointer">
                    {image ? (
                      <img
                        src={url}
                        alt={`Selected ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-32 flex items-center justify-center bg-bme_grey rounded-lg">
                        <span className="text-text_grey">Upload Image {index + 1} {index === 0 ? "*" : null}</span>
                      </div>
                    )}
                  </label>
                  <input
                    id={`image-upload-${index}`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleImageChange(index, e)}
                    className="hidden"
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
              )
            })}
          </div>
          <label htmlFor="video-upload" className="block text-text_grey mt-4">
            Upload Catalogues
          </label>
          <div className='flex justify-start gap-2 items-center flex-col md:flex-row '>

            <div className="my-4">
              {/* <label htmlFor="video-upload" className="block text-text_grey">
            Upload Video (Max 1)
          </label> */}
              <input
                id="video-upload"
                type="file"
                           autoComplete="off"
                accept="video/*"
                onChange={handleVideoChange}
                className="hidden"
              />

              <div className="relative border p-4 rounded-lg">

                <div className="flex justify-center">
                  {!video && (
                    <div className="w-72 h-32 flex items-center justify-center bg-bme_grey rounded-lg" onClick={() => document.getElementById("video-upload").click()}>
                      <span className="text-text_grey"><BiSolidVideos className='w-10 h-10' /></span>

                    </div>
                  )}
                  {video && (() => {
                    let url =
                      typeof video === "string"
                        ? productsFileUrls[video]
                        : video instanceof File
                          ? URL.createObjectURL(video)
                          : "/assets/images/company-defaultImage.jpg";

                    return (
                      <div className="relative mt-4 inline-block">
                        <video controls className="w-full h-auto max-h-96 object-contain bg-bme_white">
                          <source src={url} type={video.type || "video/mp4"} />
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
                    );
                  })()}

                </div>
              </div>
            </div>

            <div className="my-4">
              {/* <label htmlFor="file-upload" className="block text-text_grey">
            Upload File (pdf) (max 1)
          </label> */}
              <input
                id="file-upload"
                type="file"
                accept="application/pdf"
                           autoComplete="off"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="relative border p-4 rounded-lg">

                <div className="flex justify-center">
                  {!file && (
                    <div className="w-72 h-32 flex items-center justify-center bg-bme_grey rounded-lg" onClick={() => document.getElementById("file-upload").click()}>
                      <span className="text-text_grey"><FaFilePdf className='w-10 h-10' /></span>

                    </div>
                  )}

                  {file && (
                    <div className="relative mt-4 inline-block ">
                      {(() => {
                        let url =
                          typeof file === "string"
                            ? productsFileUrls[file]
                            : file instanceof File
                              ? URL.createObjectURL(file)
                              : "/assets/images/company-defaultImage.jpg";

                        return url && (
                          <div className="h-40 min-w-80 w-full flex flex-col justify-center items-center">
                            <p className="font-bold">File</p>
                            <a href={url} target="_blank"
                              rel="noopener noreferrer"
                              className=" text-bme_blue underline">Preview</a>
                          </div>
                        );
                      })()}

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

export default ProductEdit;