'use client';
import React, { useContext, useEffect, useLayoutEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import { FaEdit, FaFilePdf, FaRupeeSign, FaShareSquare, FaShoppingCart } from "react-icons/fa";
import { AuthContext } from "@/app/context/AuthContext";
import { TiInfo } from "react-icons/ti";
import { ImCross } from "react-icons/im";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import { MdContactPhone, MdDelete } from "react-icons/md";
import LoaderButton from "@/app/components/LoaderButton";
import Disclaimer from "@/app/components/Desclimer/Desclimer";
import ImagePreviewModal from "@/app/utils/ImagePreviewModal";  

const ProductDetails = () => {
  const router = useRouter();
  const params = useParams()
  const product_id =
  typeof window !== "undefined"
    ? sessionStorage.getItem("selected_product_id")
    : null;
  const [imageUrls, setImageUrls] = useState([]);
  const [relatedProductsImageUrls, setRelatedProductsImageUrls] = useState([]);
  const [filteredRelatedProducts, setFilteredRelatedProducts] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedProductLoading, setRelatedProductLoading] = useState(false);

  const [product, setProduct] = useState([])

  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const { user } = useContext(AuthContext)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }

  const user_id = user?.user_id ? user?.user_id : user?.company_id
  const user_type = user?.user_type

  const [contactDetails, setContactDetails] = useState([])
  const [openDiv, setOpenDiv] = useState(false)

  //  read more //
  const [isExpanded, setIsExpanded] = useState(false);
  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const getPreviewText = (text) => {
    const words = text?.split(" ");
    return words?.slice(0, 50)?.join(" ");
  };
  const urlPattern = /https?:\/\/[^\s]+/;

  const fetchproduct = async (product_id) => {
    setLoading(true);
    try {
      let product = [];
      const res = await apiClient.post("/getProduct", { command: "getProduct", product_id });

      if (res.data.status === "success") {
        product = res.data.response;
      } else {
        product = []
      }
      setProduct(product)
      fetchImageUrls(product);
    } catch (error) {
      console.error("Error fetching product data:", error);
      return [];
    } finally {
      // setLoading(false);
    }
  };

  useEffect(() => {
      if (!product_id) {
        router.replace("/user-dashboard/product");
        return;
      }
  
      fetchproduct(product_id);
    }, [product_id]);

  const fetchRelatedProducts = async (product) => {

    if (lastEvaluatedKey) {
      setIsFetchingMore(true);
    } else {
      setRelatedProductLoading(true)
    }

    try {
      const res = await apiClient.post("/getRelatedProductsByProductId", {
        command: "getRelatedProductsByProductId",
        product_id: product?.product_id,
        limit: 8,
        lastEvaluatedKey,

      });
      const productData = res.data.response || [];
      const sortedproducts = productData.sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      });

      setFilteredRelatedProducts((prev) => ([...prev, ...sortedproducts]))
      setLastEvaluatedKey(res.data?.lastEvaluatedKey ? res.data?.lastEvaluatedKey : null);

      const urlsObject = {};

      await Promise.all(
        productData.map(async (product) => {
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
              }

              setRelatedProductsImageUrls((prev) => ({ ...prev, ...urlsObject }));
            } catch (error) {
              console.error("Error fetching image URL:", error);
            }
          }
        })
      );

    } catch (error) {
      console.error("Error fetching products:", error);

    } finally {
      setIsFetchingMore(false);
      setRelatedProductLoading(false)
    }
  };

  const fetchImageUrls = async (product) => {
    // setLoading(true);
    const fileKeys = [...(product.images || []), ...(product.videos || []), ...(product.files || [])];
    try {

      const urls = await Promise.all(
        fileKeys.map(async (key) => {
          try {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key,
            });
            return res.data || key;
          } catch (error) {
            console.error("Error fetching media URL:", error);
            return key;
          }
        })
      );
      setImageUrls(urls);
      setSelectedMedia(urls[0] || null);
      fetchRelatedProducts(product);
    } catch (error) {
      console.error("Error fetching image URLs:", error);
      setImageUrls([]);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    let timeout;
    const handleScroll = () => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (
          !isFetchingMore &&
          lastEvaluatedKey &&
          window.innerHeight + document.documentElement.scrollTop + 500 >=
          document.documentElement.offsetHeight
        ) {
          fetchRelatedProducts(product);
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);


  const SharePost = ({ item }) => {
    const postUrl = `${window.location.origin}/product/${item?.company_id}/${item?.product_id}/${item?.title}`;

    return (
      <div className="flex space-x-2 items-center justify-center">
        <FaShareSquare
          onClick={() => {
            navigator.clipboard.writeText(postUrl).then(() => {
              toast.info("Link copied to clipboard!"); // Toast notification
            }).catch((error) => {
              console.error("Failed to copy link: ", error);
            });
          }}
          className="text-text_grey cursor-pointer w-5 h-5"
        />
            <LinkedinShareButton url={postUrl} title={item?.title}>
          <LinkedinIcon size={22} round />
        </LinkedinShareButton>


      <FacebookShareButton url={postUrl} quote={item?.title}>
          <FacebookIcon size={22} round />
        </FacebookShareButton>

        <WhatsappShareButton url={postUrl} title={item?.title}>
          <WhatsappIcon size={20} round />
        </WhatsappShareButton>
        <TwitterShareButton url={postUrl} title={item?.title}>
          <TwitterIcon size={22} round />
        </TwitterShareButton>
    

      </div>
    );
  };

  const slugify = (text = "") =>
  text.toLowerCase().trim().replace(/\s+/g, "-");


  const navigateToCompanyDetails = (product) => {
    if (!product) return;

      // 🔑 store selected company
      sessionStorage.setItem(
        "admin_selected_company",
        JSON.stringify({
          company_id: product.company_id,
          company_name: product.company_name,
        })
      );

      const slug = slugify(product.company_name);

    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/company/${slug}`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/company/${slug}`)
      } else {
        return router.push(`/admin-dashboard/company/${slug}`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const navigateToProductDetails = (product) => {
  const slug = product.title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");

  sessionStorage.setItem("selected_product_id", product.product_id);

  if (user_type === 'users') {
    router.push(`/user-dashboard/product/${slug}`);
  } else if (user_type === 'company') {
    router.push(`/company-dashboard/product/${slug}`);
  } else {
    router.push(`/admin-dashboard/product/${slug}`);
  }
};

  const navigateToAllProducts = () => {
    if (user_type) {
      if (user_type === 'users') {
        return router.push(`/user-dashboard/product`)
      } else if (user_type === 'company') {
        return router.push(`/company-dashboard/product`)
      } else {
        return router.push(`/admin-dashboard/product`)
      }
    }
    return window.location.href = 'https://bmebharat.com/login';
  };

  const getContactDetails = async (company_id) => {
    if (!user_id) {
      return window.location.href = 'https://bmebharat.com/login';
    }
    try {
      const res = await apiClient.post("/getContactDetails", {
        command: "getContactDetails",
        target_user_id: company_id,
        user_id: user_id
      });

      if (res.data.status === "success") {
        setContactDetails(res.data.response || []);
        setOpenDiv(true);
      } else {
        setContactDetails([]);
        setOpenDiv(false);
      }
    } catch (error) {
      console.error("Error fetching contact details:", error);
    }
  };

  // modal thing
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  useLayoutEffect(() => {
    if (isModalOpen) {
      // Save the current scroll position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Restore the scroll position
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
  }, [isModalOpen]);
      const openModal = (imageUrl) => {
    setModalImage(imageUrl); // or any image URL you want to preview
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalImage('');
  };


  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    return '/assets/images/product-defaultImage.webp'
  };

  if (loading) return <Loader />;

  if (!loading && product?.length === 0) {
    return (
      <div className='flex flex-col justify-center items-center h-[85vh]'>
        <div className="text-center py-3 text-h1 text-text_grey">Product not found😓</div>
        <button className="w-fit py-2 px-4 bg-bme_blue text-white rounded-3xl" onClick={() => navigateToAllProducts()}>All products</button>
      </div>
    )
  }

  return (
    <div className="min-h-screen  max-w-full flex flex-col gap-2 p-2 md:p-4 ">
      <div className="w-full md:flex md:gap-2">
        {/* Left: Image & Media Gallery */}
        <div className="md:w-[40%] w-full flex flex-col md:flex-row justify-center items-start gap-4">
          <div className="flex-col justify-center items-center gap-4 hidden md:flex">
            {imageUrls.map((media, index) => (
              <div
                key={index}
                className={`w-14 h-14 border rounded-md overflow-hidden cursor-pointer ${selectedMedia === media ? "border-blue-500" : "border-none"
                  }`}
                onClick={() => setSelectedMedia(media)}
              >
                {media.endsWith(".mp4") ? (
                  <video src={media} className="w-full h-full object-contain" controlsList="nodownload" onError={(e) => {
                    console.error("Video failed to load:", e.target.error);
                    e.target.style.display = "none";
                  }} />
                ) :

                  media.endsWith(".pdf") ? (
                    null
                  ) : (
                    <img src={media} alt={`Thumbnail ${index}`} onContextMenu={(e) => e.preventDefault()} className="w-full h-full object-contain" onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
                    />
                  )}
              </div>
            ))}
          </div>
          {/* Main Image */}
          <div className="w-full bg-bme_white flex items-center justify-center bme-card-border rounded-md overflow-hidden">
            {/* Swiper for Small Screens */}
            <div className="block sm:hidden w-full h-[200px]">
              <Swiper
                modules={[Pagination]}
                // navigation
                pagination={{ clickable: true }}
                spaceBetween={10}
                slidesPerView={1}
                className="w-full h-full"
              >
                {imageUrls.map((media, index) => (
                  <SwiperSlide key={index} className="outline-none focus:outline-none">
                    {
                      media.endsWith(".pdf") ? (
                        <a
                          href={media}
                          download="brochure.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full h-full flex flex-col gap-2 p-5 items-center justify-center "
                        >
                          <span className="text-sm text-text_grey font-bold"><FaFilePdf className="w-10 h-10" /></span>
                          <span className="text-sm text-text_grey font-bold">Brochure</span>
                        </a>
                      ) : media.endsWith(".mp4") ? (
                        <video src={media} autoPlay muted controls controlsList="nodownload" className="w-full h-full object-contain" onError={(e) => {
                          console.error("Video failed to load:", e.target.error);
                          e.target.style.display = "none";
                        }} />
                      ) : (
                        <img src={media} alt={`Media ${index}`} onContextMenu={(e) => e.preventDefault()} onClick={() => openModal(selectedMedia )} className="w-full h-full object-contain" onError={(e) => e.target.src = '/assets/images/product-defaultImage.jpg'}
                        />
                      )}
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            {/* Static View for Larger Screens */}
            <div className="hidden sm:flex w-full h-[400px]">
              {selectedMedia?.endsWith(".pdf") ? (
                <a
                  href={selectedMedia}
                  download="brochure.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-full flex flex-col gap-2 p-5 items-center justify-center"
                >
                  <span className="text-sm text-text_grey font-bold"><FaFilePdf className="w-10 h-10" /></span>
                  <span className="text-sm text-text_grey font-bold">Brochure</span>
                </a>
              ) : selectedMedia?.endsWith(".mp4") ? (
                <video src={selectedMedia} autoPlay muted controls controlsList="nodownload" className="w-full h-full object-contain" onError={(e) => {
                  console.error("Video failed to load:", e.target.error);
                  e.target.style.display = "none";
                }} />
              ) : (
                <img src={selectedMedia} onContextMenu={(e) => e.preventDefault()} alt="Selected" onClick={() => openModal(selectedMedia)} className="w-full h-full object-contain" onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'} />
              )}
            </div>
          </div>

        </div>

        {/* Right: Product Details */}
        <div className="md:w-[60%] w-full bg-bme_white p-6 shadow rounded-lg h-[80vh] overflow-auto" >
          <div className="flex justify-between items-center">

            <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => {
              navigateToCompanyDetails(product)
            }}>
              <span className="font-bold">{product?.company_name?.slice(0, 35) || "N/A"} {product?.company_name?.length > 35 && ".."}</span>
              <span className="text-sm text-text_grey -mt-1">{product?.company_category}</span>
            </div>
            <div className="relative group">
                  {/* Default Share Icon */}
                  <button className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    <svg
                      className="w-5 h-5 text-gray-600 dark:text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                      />
                    </svg>
                  </button>

                  {/* Hidden SharePost Component that appears on hover */}
                  <div className="absolute right-0 top-full mt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                    <SharePost item={product} />
                  </div>
                </div>
          </div>

          <h1 className="text-h1 font-bold mb-2">{product?.title} <span className=" ">({product.category})</span></h1>
          <p style={{ whiteSpace: "pre-wrap" }} className="text-text_grey my-4">
            {isExpanded ? (
              product?.description?.split(" ").map((word, index) => {
                if (urlPattern.test(word)) {
                  return (
                    <a
                      key={index}
                      href={word}
                      className="cursor-pointer text-bme_blue underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {word}{" "}
                    </a>
                  );
                }
                return word + " ";
              })
            ) : (
              getPreviewText(product.description)?.split(" ").map((word, index) => {
                if (urlPattern.test(word)) {
                  return (
                    <a
                      key={index}
                      href={word}
                      className="cursor-pointer text-bme_blue underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {word}{" "}
                    </a>
                  );
                }
                return word + " ";
              })
            )}

            {/* Read more functionality */}
            {!isExpanded && product?.description?.split(" ")?.length > 50 && (
              <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                {" "}
                .. Read more
              </span>
            )}

            {/* Read less functionality */}
            {/* {isExpanded && (
              <span onClick={toggleExpand} className="cursor-pointer text-bme_blue">
                {" "}
                .. Read less
              </span>
            )} */}
          </p>
          {product?.status === "Available" ? (
            <div className="flex gap-2 items-end">
              {product?.price && (
                <span className="flex font-semibold text-xl items-center justify-center leading-none">
                  <FaRupeeSign /> {product.price}
                </span>
              )}
              {/* 
              {product?.price && (
                <span className="text-sm text-text_grey line-through flex items-center justify-center">
                  <FaRupeeSign className="w-3 h-3 text-text_grey" /> {product.price}
                </span>
              )}

              {product?.offer && <p className="text-sm">({product.offer}% off)</p>} */}
            </div>
          ) : product?.status === "Out of Stock" || product?.status === "Discontinued" ? (
            <p className="text-red-500 font-semibold text-2xl">{product.status}</p>
          ) : null}

          {/* Specifications */}
          <div className="my-4">
            <h3 className="font-semibold mb-2">Specifications:</h3>
            <div className="overflow-hidden rounded-lg border border-gray-300">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {Object.entries(product.specifications || {})
                    .sort(([a], [b]) => {
                      const preferredOrder = [
                        "brand", "model_name", "application", "operation_mode", "types",
                        "weight", "dimensions", "power_supply", "certifications",
                        "warranty", "country_of_origin", "package_contents", "regulatory_and_compliance", "after_sales_service"
                      ];
                      return preferredOrder.indexOf(a) - preferredOrder.indexOf(b);
                    })
                    .filter(([_, value]) => value)
                    .map(([key, value], index) => (
                      <tr key={key + value} className={index % 2 === 0 ? "bg-bme_white" : "bg-bme_grey"}>
                        <td className="px-4 py-2 font-medium border border-gray-300 w-[200px] capitalize">
                          {key
                            .replace(/_/g, " ")
                            .replace(/\b\w/g, (char) => char.toUpperCase())}
                        </td>
                        <td className="px-4 py-2 border border-gray-300 ">
                          {value}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>


          <div className="flex justify-start items-center gap-2">
            {imageUrls.map((media) => (
              media.endsWith('.pdf') ? (
                <a
                  href={media}
                  download="brochure.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit flex flex-col gap-2 p-5 items-center justify-center"
                >
                  <span className="text-sm text-text_grey font-bold"><FaFilePdf className="w-10 h-10" /></span>
                  <span className="text-sm text-text_grey font-bold">Brochure</span>
                </a>
              ) : (
                null
              )

            ))}

            {product?.company_id != user_id && (
              <button
                type="button"
                className={`custom-btn hover:bg-bme_blue hover:text-white`}
                onClick={(e) => {
                  getContactDetails(product?.company_id)
                }}
              >
                Contact supplier
              </button>
            )}
          </div>
          <Disclaimer />

        </div>
      </div>

      {/* related products */}
      <div className="bg-bme_white p-6 shadow rounded-lg" >
        <div className="flex items-center justify-start mb-4">
          <h2 className="text-h1 font-bold">Related products</h2>
        </div>
        {/* <hr className="my-4 border-gray-300" /> */}

        {relatedProductLoading && (
          <Loader />
        )}

        {filteredRelatedProducts?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredRelatedProducts?.map((product) => (
                <div
                  key={product.product_id}
                  className="bg-bme_white bme-input rounded-lg dark:border shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015] cursor-pointer border"
                  onClick={() => {
                    navigateToProductDetails(product)
                  }}
                >
                  <img
                    src={relatedProductsImageUrls[product.product_id] || setDefaultImage(product?.images[0])}
                    alt={product?.title}
                    onContextMenu={(e) => e.preventDefault()}
                    onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
                    className="w-full h-48 object-contain mb-4 p-2"
                  />
                  <div className="p-4">
                    <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => navigateToCompanyDetails(product)}>
                      <span className="font-bold">{product?.company_name?.slice(0, 25) || "N/A"} {product?.company_name?.length > 25 && ".."}</span>
                      <span className="text-sm text-text_grey -mt-1">{product?.company_category}</span>
                    </div>
                    <h4 className="text-h1 font-semibold">{product?.title?.slice(0, 25) || "N/A"} {product?.title?.length > 25 && ".."} </h4>
                    <p className="text-text_grey mb-4">({product.category?.slice(0, 25) || "N/A"} {product.category?.length > 25 && ".."})</p>
                    <p className="text-text_grey mb-4">{product.description.slice(0, 30)}...</p>

                    {product?.status === "Available" ? (
                      <div className="flex gap-2 items-end h-[17px]">
                        {product?.price ? (
                          <span className="flex font-semibold text-xl items-center justify-center leading-none">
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
                      <p className="text-red-500 font-semibold text-xl">{product.status}</p>
                    ) : null}

                    <div className="flex justify-start space-x-3 mt-3">
                      <button
                        className="custom-btn"
                        onClick={() => navigateToProductDetails(product)}
                      >
                        View more
                      </button>
                                            {product?.company_id != user_id && (
                        <button
                          type="button"
                          className={`custom-btn`}
                          onClick={(e) => {
                            e.stopPropagation()
                            getContactDetails(product?.company_id)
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
                <LoaderButton />
                <p className="text-text_grey">Loading more related products...</p>
              </div>
            )}
          </>
        ) : (
          <div className="flex justify-center items-center ">
            {!relatedProductLoading && (
              <p className="text-text_grey">No related products found</p>
            )}
          </div>

        )}

      </div>

      {isModalOpen && (
        <>
          <ImagePreviewModal
            images={imageUrls}
            isOpen={isModalOpen}
            onClose={closeModal}
            initialImage={modalImage}
            productName={product?.title}
          />
        </>
      )}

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
           <div className="w-full flex justify-center mt-4">
  <button
    onClick={() => router.back()}
    className="custom-btn"
  >
    Back
  </button>
</div>
    </div>
  );
};

export default ProductDetails;
