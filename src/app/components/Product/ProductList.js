'use client';
import React, { useEffect, useState, useContext } from "react";
import { toast } from "react-toastify";
import apiClient from "@/app/utils/apiClient";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { TiInfo } from "react-icons/ti";
import { ImCross } from "react-icons/im";
import { FaEdit, FaRupeeSign } from "react-icons/fa";
import { MdContactPhone, MdDelete } from "react-icons/md";
import { product_category } from "@/app/constants/Data";
import { ChevronDown, ChevronUp } from "lucide-react";
import Loader from "@/app/components/Loader";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import SearchComponent from "@/app/utils/searchComponent";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";

// CategoryFilter
const CategoryFilter = ({ product_category_data, selectedCategories, setSelectedCategories, onClear }) => {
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
    if (onClear) onClear();   // 🔑 trigger refresh on clear
  };

  return (
    <div className="my-0 mb-4 md:my-4">
      {/* Small screen toggle button */}
      <div
        className="md:hidden flex justify-between items-center cursor-pointer gap-5 w-[90vw]"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h4 className="flex items-center justify-center gap-2">
          Filter by category {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </h4>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClear();
            setIsOpen(false);
          }}
          className="px-3 py-1 custom-btn"
        >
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

      <div className={`${isOpen ? "block" : "hidden"} md:block space-y-2 mt-2`}>
        {product_category_data?.map((category) => (
          <div key={category} className="flex items-start">
            <input
              type="checkbox"
              id={category}
              value={category}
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

  const { setIsFetchingMoreContext } = useContext(FetchMoreContext)

  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const router = useRouter();
  const { user, productSearchQuery, setProductSearchQuery } = useContext(AuthContext);
const handleClearCategories = () => {
  setFilteredProducts([]);
  setAllProducts([]);
  setLastEvaluatedKey(null);
  fetchMoreProducts();   // 🔑 fetch initial products again
};

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const user_id = user.user_id || user.company_id
  const user_type = user.user_type

  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const product_category_data = Object.keys(product_category);



  // FOR FILTERS
  useEffect(() => {
    const filterProducts = async () => {
      setLastEvaluatedKey(null)
            if (selectedCategories.length === 0) {

 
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
  const products = response.data.response;
  
               const uniqueProducts = [...new Set(products)];
       
      setFilteredProducts(uniqueProducts);
       await getImageUrls(uniqueProducts);
   }
else 
  {
          setFilteredProducts([]);
        }


      } catch (error) {
        console.error('Error searching products:', error);
        toast.error('Error fetching products');
      }
    };

    filterProducts();
  }, [selectedCategories]);

  const fetchMoreProducts = async () => {
    if (lastEvaluatedKey) {
      setIsFetchingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await apiClient.post('/getAllProducts', {
        command: 'getAllProducts',
       limit: 8,
        lastEvaluatedKey,
      });

      if (response.data.status === 'success') {
        const products = response.data.response;

              const merged = [...allProducts, ...products];
                    const uniqueProducts = Array.from(
        new Map(merged.map(s => [s.product_id, s])).values()
      );

        setAllProducts(uniqueProducts);
        setFilteredProducts(uniqueProducts);
        await getImageUrls(uniqueProducts)
        setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
        
      setIsFetchingMoreContext(!!response.data.lastEvaluatedKey);
      }
    } catch (error) {
      console.error(error);
      toast.error('Error fetching more products');
    } finally {
      setIsFetchingMore(false);
      setLoading(false);
    }
  };

  // as searchQuery.length === 0 only fetches once again
  // useEffect(() => {
  //   fetchMoreProducts()
  // }, [])

  useEffect(() => {
    const handleScroll = () => {
      if (
        !isFetchingMore &&
        lastEvaluatedKey &&
        !searchQuery.trim() &&
        window.innerHeight + document.documentElement.scrollTop + 500 >=
        document.documentElement.offsetHeight
      ) {
        fetchMoreProducts();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);

  const navigateToProductDetails = (product_id) => {
    

    if (user_type === 'company') {
      router.push(`/company-dashboard/product/${product_id}`);
    } else if (user_type === 'users') {
      router.push(`/user-dashboard/product/${product_id}`);
    } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
      router.push(`/admin-dashboard/product/${product_id}`);
    }
  };

  const navigateToCompanyDetails = (company_id) => {
 

    if (user_type === 'company') {
      router.push(`/company-dashboard/company/${company_id}`);
    } else if (user_type === 'users') {
      router.push(`/user-dashboard/company/${company_id}`);
    } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
      router.push(`/admin-dashboard/company/${company_id}`);
    }
  };

  const handleEditPress = (product_id) => {
   

    if (user_type === 'company') {
      router.push(`/company-dashboard/product/edit/?product_id=${encodeURIComponent(JSON.stringify(product_id))}`);
    } else if (user_type === 'users') {
      router.push(`/user-dashboard/product/edit/?product_id=${encodeURIComponent(JSON.stringify(product_id))}`);
    } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
      router.push(`/admin-dashboard/product/edit/?product_id=${encodeURIComponent(JSON.stringify(product_id))}`);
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

  const handleDelete = async (product) => {
    const product_id = product.product_id;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (confirmDelete) {
      try {
        const response = await apiClient.post('/deleteProduct', {
          command: "deleteProduct",
          user_id: product.company_id,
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

  // get if scrolled
  const [scrolled, setScrolled] = useState(false);
  const toggleVisibility = () => {
    if (window.scrollY > 50) {
      setScrolled(true);
    } else {
      setScrolled(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", toggleVisibility);
    return () => {
      window.removeEventListener("scroll", toggleVisibility);
    };
  }, []);

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/product-defaultImage.webp";
  };


const getImageUrls = async (services) => {
  let urlsObject = {};

  await Promise.all(
    services.map(async (service) => {
      if (service?.images?.[0]) {
        try {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
            {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: service.images[0],
            }
          );

          const img_url = res.data;

          if (img_url) {
            urlsObject[service.product_id] = img_url;
          }
        } catch (error) {
          console.error("Error fetching image URL:", error);
        }
      }
    })
  );

  // ✅ Merge new image urls with existing
  setProductImageUrls((prev) => ({ ...prev, ...urlsObject }));

  // 🐞 Debug log
  console.log("Fetched image URLs:", urlsObject);
};




  const handleSearchResults = async (results) => {
    setLastEvaluatedKey(null);
  

await getImageUrls(results);
setFilteredProducts(results);

  };

useEffect(() => {


  if (searchQuery.trim().length === 0) {
    // 🔑 Reset before fetching
    setFilteredProducts([]);
    setAllProducts([]);
    setLastEvaluatedKey(null);

    fetchMoreProducts();
  }
}, [searchQuery]);


  return (
    <div className="flex flex-col md:flex-row min-h-screen max-w-bme mx-auto bg-bme_grey relative">
      {/* Left Sidebar (Filters) */}
      <div
        className={`md:w-1/4 pt-4 md:p-4 bg-bme_white border-r max-h-[80vh] h-full flex flex-col md:block gap-2 items-center justify-center md:h-screen md:overflow-y-auto md:sticky ${scrolled ? 'md:top-24' : 'md:top-32'
          } rounded-md md:ml-1/4 transition-all duration-300 ease-in-out`}
      >

        <h3 className="text-lg font-semibold mb-4 hidden md:block">Filters</h3>

        {/* Search Bar */}
        <div className="relative mb-1 md:mb-4 w-[90vw] md:w-auto ">
          <SearchComponent
            searchKeys={['company_name', 'title', 'category']}
            onQueryChange={(setQuery) => setSearchQuery(setQuery)}
            onSearchResults={handleSearchResults}
            manualSearchQuery={searchQuery}
            endpoint='/searchProducts'
            command='searchProducts'
            placeholder='Search products ..'
            showCount={true}
            
          />
          {searchQuery && (
            <p className="mb-6 -mt-3 text-text_grey">
              {filteredProducts?.length} products found
            </p>
          )}
        </div>

        {/* Category Filter */}
        <CategoryFilter
          product_category_data={product_category_data}
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
onClear={handleClearCategories}

        />
      </div>

      {/* Right Section (Product Listings) */}
      <div className="md:w-3/4 p-4 mb-20 pb-32">
        {loading && (<Loader />)}
        {filteredProducts?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {filteredProducts?.map((product) => (
                <div
                  key={product.product_id}
                  className="bg-bme_white bme-input rounded-lg dark:border shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015] cursor-pointer"
                  onClick={() => navigateToProductDetails(product.product_id)}
                >
                  <img
                    src={productImageUrls[product.product_id] || setDefaultImage(product?.images[0])}
                    alt={product.title}
                    onContextMenu={(e) => e.preventDefault()}
                    onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
                    className="w-full h-48 object-contain mb-4 p-2"
                  />
                  <div className="p-4">
                    <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => navigateToCompanyDetails(product?.company_id)}>
                      <span className="font-bold">
                        <SearchQueryHighlighter text={product?.company_name} query={searchQuery} maxLength={25} />
                      </span>
                      <span className="text-sm text-text_grey -mt-1">
                        <SearchQueryHighlighter text={product?.company_category} query={searchQuery} />
                      </span>
                    </div>
                    <h4 className="text-h1 font-semibold">
                      <SearchQueryHighlighter text={product.title} query={searchQuery} maxLength={25} />
                    </h4>
                    <p className="text-text_grey mb-4">({product.category?.slice(0, 25) || "N/A"} {product.category?.length > 25 && ".."})</p>
                    <p className="text-text_grey mb-4"><SearchQueryHighlighter text={product.description} query={searchQuery} maxLength={30} /></p>

                    {product?.status === "Available" ? (
                      <div className="flex gap-2 items-end h-[17px]">
                        {product?.price ? (
                          <span className="flex font-semibold  items-center justify-center leading-none text-h1">
                            <FaRupeeSign /> {product.price}
                          </span>
                        ) : (
                          <button type="button" onClick={(e) => {
                            e.stopPropagation()
                            getContactDetails(product?.company_id)
                          }} className="flex items-center justify-center gap-1 hover:underline"><MdContactPhone className="w-5 h-5" /> Contact supplier </button>
                        )
                        }
                      </div>
                    ) : product?.status === "Out of Stock" || product?.status === "Discontinued" ? (
                      <p className="text-red-500 font-semibold text-lg">{product.status}</p>
                    ) : null}

                    <div className="flex justify-start space-x-3 mt-3">
                      <button
                        className="custom-btn"
                        onClick={() => navigateToProductDetails(product.product_id)}
                      >
                        View more
                      </button>
                      {(user.user_type === 'BME_ADMIN' || product.company_id === user_id) ? (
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

          <div className="flex justify-center items-center h-[70vh]">
            {!loading && (
              <p className="text-text_grey">No products found</p>
            )}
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