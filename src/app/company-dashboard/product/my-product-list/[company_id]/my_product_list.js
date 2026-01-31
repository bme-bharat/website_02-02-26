'use client';
import React, { useEffect, useState, useContext } from "react";
import { toast } from "react-toastify";
import { CiSearch } from "react-icons/ci";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { TiInfo } from "react-icons/ti";
import { ImCross } from "react-icons/im";
import { FaEdit, FaRupeeSign } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import { product_category } from "@/app/constants/Data";
import { ChevronDown, ChevronUp } from "lucide-react";
import Loader from "@/app/components/Loader";

const CategoryFilter = ({ product_category_data, selectedCategories, setSelectedCategories }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleCheckboxChange = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleClear = () => {
    setSelectedCategories([]);
  };

  return (
    <div className="my-0 mb-4 md:my-4">
      {/* Small screen toggle button */}
      <div className="md:hidden flex justify-between items-center cursor-pointer gap-5 w-[90vw]" onClick={() => setIsOpen(!isOpen)}>
        <h4 className="flex items-center justify-center gap-2">Filter by category{isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}</h4>

        <button type="button" onClick={(e) => {
          e.stopPropagation()
          handleClear()
          setIsOpen(false)
        }} className="px-3 py-1 custom-btn">
          Clear
        </button>
      </div>

      {/* Large screen header */}
      <div className="hidden md:flex justify-between items-center">
        <h4 className="font-semibold mb-2">Select categories</h4>
        <button onClick={handleClear} className="px-3 py-1 custom-btn">
          Clear
        </button>
      </div>

      {/* Category list, hidden on small screens if closed */}
      <div className={`${isOpen ? "block" : "hidden"} md:block space-y-2 mt-2`}>
        {product_category_data?.map((category) => (
          <div key={category} className="flex items-start">
            <input
              type="checkbox"
              id={category}
              value={category}
                         autoComplete="off"
              checked={selectedCategories.includes(category)}
              onChange={() => handleCheckboxChange(category)}
              className="mr-2 mt-1.5"
            />
            <label htmlFor={category}>{category}</label>
          </div>
        ))}
      </div>
    </div>
  );
};

// ProductList Component
const ProductList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [productImageUrls, setProductImageUrls] = useState({});
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [loading, setLoading] = useState(false)

  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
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
  const user_id = user.company_id;
  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const product_category_data = Object.keys(product_category);


  useEffect(() => {
    const filterProducts = async () => {
      if (!searchQuery.trim() && selectedCategories?.length === 0) {
        setFilteredProducts(allProducts);
        return;
      }

      try {
        const response = await apiClient.post('/searchProducts', {
          command: 'searchProducts',
          searchQuery: searchQuery.trim(),
          categories: selectedCategories,
          limit: 100,
        });

        if (response.data.status === 'success') {
          const uniqueFilteredProducts = [...new Set(response.data.response)];
          setFilteredProducts(uniqueFilteredProducts);
        } else {
          setFilteredProducts([]);
        }
      } catch (error) {
        console.error('Error searching products:', error);
        toast.error('Error fetching products');
      }
    };

    filterProducts();
  }, [searchQuery, selectedCategories]);

  const fetchProducts = async () => {
    if (lastEvaluatedKey) {
      setIsFetchingMore(true);
    } else {
      setLoading(true);
    }

    let urlsObject = {};
    try {
      const response = await apiClient.post("/getProductsByCompanyId", {
        command: "getProductsByCompanyId",
        company_id: user_id,
        limit: 40
      });
      if (response.data.status === 'success') {
        const products = response.data.response;

        const uniqueProducts = [...new Set([...allProducts, ...products])];
        setAllProducts(uniqueProducts);
        setFilteredProducts(uniqueProducts);

        setLastEvaluatedKey(response.data.lastEvaluatedKey || null);

        await Promise.all(
          products.map(async (product) => {
            if (product.images[0]) {
              try {
                const res = await apiClient.post(
                  process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                  {
                    command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                    key: product.images[0],
                  }
                );
                const img_url = await res.data;
                if (img_url) {
                  urlsObject[product.product_id] = img_url;
                  setProductImageUrls((prev) => ({
                    ...prev,
                    [product.product_id]: img_url,
                  }));
                }
              } catch (error) {
                console.error("Error fetching image URL:", error);
              }
            }
          })
        );
      }
    } catch (error) {
      console.error(error);
      toast.error('Error fetching more products');
    } finally {
      setIsFetchingMore(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      if (
        !isFetchingMore &&
        lastEvaluatedKey &&
        !searchQuery.trim() &&
        window.innerHeight + document.documentElement.scrollTop + 500 >=
        document.documentElement.offsetHeight
      ) {
        fetchProducts();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);

  const slugify = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");


  const navigateToProductDetails = (product) => {
  if (!product) return;

  const slug = slugify(product.title);

  router.push(
    `/company-dashboard/product/${slug}?pid=${product.product_id}`
  );
};


  const navigateToCompanyDetails = (product) => {
  if (!product?.company_id) return;

  sessionStorage.setItem(
    "admin_selected_company",
    JSON.stringify({
      company_id: product.company_id,
      company_name: product.company_name,
    })
  );

  const slug = slugify(product.company_name);

  if (user.user_type === "users") {
    router.replace(`/user-dashboard/company/${slug}`);
  } else if (user.user_type === "company") {
    router.replace(`/company-dashboard/company/${slug}`);
  } else {
    router.replace(`/admin-dashboard/company/${slug}`);
  }
};


  const getContactDetails = async (company_id) => {

    try {
      const res = await apiClient.post("/getContactDetails", {
        command: "getContactDetails",
        target_user_id: company_id,
        user_id: user_id
      });

      if (res.data.status === "success") {
        const contactDetails = res.data.response || [];
        setContactDetails(contactDetails);
        setOpenDiv(true);
      } else {
        setContactDetails([]);
        setOpenDiv(false);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const handleEditPress = (product_id) => {
    router.push(`/company-dashboard/product/edit/?product_id=${encodeURIComponent(JSON.stringify(product_id))}`);

  };

  const handleDelete = async (product) => {
    const product_id = product.product_id;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteProduct', {
          command: "deleteProduct",
          user_id: user.company_id,
          product_id: product_id,
        });

        const deleteRequests = [];

        if (product?.images) {
          deleteRequests.push(
            ...product.images.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        if (product?.files) {
          deleteRequests.push(
            ...product.files.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        if (product?.videos) {
          deleteRequests.push(
            ...product.videos.map((fileKey) =>
              apiClient.post("/deleteFileFromS3", { command: "deleteFileFromS3", key: fileKey })
            )
          );
        }

        await Promise.all(deleteRequests);

        if (response.data.status === 'success') {
          setFilteredProducts(filteredProducts.filter(post => post.product_id !== product_id));
          toast.success("Product has been successfully deleted.");
        } else {
          toast.error(response.data.status_message);
        }
      } catch (error) {
        toast.error("Error deleting post");
      }
    }
  };

  if (loading) {
    return <Loader />
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen relative max-w-bme mx-auto">


      {/* Right Section (Product Listings) */}
      <div className="p-4 mx-auto">
        {filteredProducts?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {filteredProducts?.map((product) => (
                <div
                  key={product.product_id}
                  className="bg-bme_white bme-input rounded-lg dark:border shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015] cursor-pointer"
                  onClick={(e) => {
  e.stopPropagation();
  navigateToProductDetails(product);
}}

                >
                  <img
                    src={productImageUrls[product.product_id] || setDefaultImage(product?.images[0])}
                    alt={product.title}
                    onContextMenu={(e) => e.preventDefault()}
                    onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
                    className="w-full h-48 object-contain p-2"
                  />
                  <div className="p-4">
                    <div className="flex flex-col justify-start -mt-4 mb-2 cursor-pointer" onClick={(e) => {
  e.stopPropagation();
  navigateToCompanyDetails(product);
}}
>
                      <span className="font-bold text-sm">{product?.company_name?.slice(0, 25) || "N/A"} {product?.company_name?.length > 25 && ".."}</span>
                      <span className="text-xs text-text_grey -mt-1">{product?.company_category}</span>
                    </div>
                    <h4 className="text-xl font-semibold">{product.title?.slice(0, 25) || "N/A"} {product.title?.length > 25 && ".."} </h4>
                    <p className="text-text_grey mb-4">({product.category?.slice(0, 25) || "N/A"} {product.category?.length > 25 && ".."})</p>
                    <p className="text-text_grey mb-4">{product.description.slice(0, 35)}...</p>

                    {product?.status === "Available" ? (
                      <div className="flex gap-2 items-end h-[17px]">
                        {product?.price && (
                          <span className="flex font-semibold text-2xl items-center justify-center leading-none">
                            <FaRupeeSign /> {product.price}
                          </span>
                        )}
                      </div>
                    ) : product?.status === "Out of Stock" || product?.status === "Discontinued" ? (
                      <p className="text-red-500 font-semibold text-xl">{product.status}</p>
                    ) : null}

                    <div className="flex justify-start space-x-3 ">
                      <button
                        className="custom-btn p-1 text-sm"
                        onClick={(e) => {
  e.stopPropagation();
  navigateToProductDetails(product);
}}

                      >
                        View More
                      </button>
                      {product?.company_id === user_id ? (
                        <>
                          <button
                            className="custom-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditPress(product.product_id);
                            }}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="custom-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(product);
                            }}
                          >
                            <MdDelete />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className={`custom-btn`}
                          onClick={(e) => {
                            e.stopPropagation();
                            getContactDetails(product?.company_id);
                          }}
                        >
                          Contact
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {lastEvaluatedKey && isFetchingMore && (
              <div className="text-center mt-6">
                <p className="text-text_grey">Loading more products...</p>
              </div>
            )}
          </>
        ) : (
          <div className="flex min-h-screen flex-col items-center justify-center bg-bme_white">
            <p className="text-center mb-2">No products found.</p>
            <button
              onClick={() => {
                router.push('/company-dashboard/product/post')
              }}
              className="custom-btn"
            >
              Add products
            </button>
          </div>
        )}
      </div>

      {openDiv && user_id != contactDetails.target_user_id && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">

            <div className="absolute top-0 right-4 p-4 " onClick={() => {
              setOpenDiv(false)
            }}>
              <ImCross />
            </div>
            <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center"><TiInfo className="w-10 h-5 hidden md:flex" />{contactDetails?.successMessage || ''}</p>
            {contactDetails.target_user_phone_number && (

              <div className="p-3  border rounded-lg mt-3 ">
                <div className="">
                  <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => {
                    // navigateToCompanyDetails(contactDetails.company_id)
                  }}>
                    <span className="font-bold text-lg">{contactDetails.target_user_name?.slice(0, 25) || "N/A"} {contactDetails.company_name?.length > 25 && ".."}</span>
                    <span className="text-sm text-text_grey -mt-1">{contactDetails?.target_user_category}</span>
                  </div>
                </div>
                {contactDetails.target_user_phone_number && (
                  <div className="flex justify-start items-center py-1">
                    <p className="w-48 shrink-0">company contact number</p>
                    <span className="mr-1">:</span>
                    <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
                      {contactDetails?.target_user_phone_number}
                    </a>

                  </div>
                )}
                {/* {contactDetails.company_email_id && (
                   <div className="flex justify-start items-center pt-1">
                     <p className="w-48">company email id</p>
 
 
                     <a href={`mailto:${contactDetails?.company_email_id}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
                       : {" "} {contactDetails?.company_email_id || "Not specified"}
                     </a>
 
                   </div>
                 )} */}
              </div>
            )}
          </div>
        </div>
      )}

      <CustomToastContainer />
    </div>
  );
};

export default ProductList;