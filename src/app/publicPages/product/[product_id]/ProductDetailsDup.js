'use client';
import React, { useEffect, useLayoutEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import { FaFilePdf, FaRupeeSign, FaShareSquare } from "react-icons/fa";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FacebookIcon, FacebookShareButton, LinkedinIcon, LinkedinShareButton, TwitterIcon, TwitterShareButton, WhatsappIcon, WhatsappShareButton } from "next-share";
import { toast } from "react-toastify";
import ImagePreviewModal from "@/app/utils/ImagePreviewModal";
import Disclaimer from "@/app/components/Desclimer/Desclimer";
import { useSearchParams } from "next/navigation";


const ProductDetailsDup = () => {
  const router = useRouter();
  const params = useParams();

const searchParams = useSearchParams();
  const product_id = searchParams.get("pid");


  const [imageUrls, setImageUrls] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedProductLoading, setRelatedProductLoading] = useState(false);
  const [filteredRelatedProducts, setFilteredRelatedProducts] = useState([]);
  const [product, setProduct] = useState([])
  const [relatedProductsImageUrls, setRelatedProductsImageUrls] = useState({});
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const isLoggedIn = false; // replace with auth state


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

  useEffect(() => {
    if (!product_id) return;

    fetchproduct(product_id);
  }, [product_id]);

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
  
        setFilteredRelatedProducts((prev) => {
  const combined = [...prev, ...sortedproducts];

  const uniqueMap = new Map();
  combined.forEach(item => {
    uniqueMap.set(item.product_id, item);
  });

  return Array.from(uniqueMap.values());
});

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
      const firstValidMedia = urls.find(
  (url) => isImageFile(url) || isVideoFile(url)
);
      setImageUrls(urls);
      
      setSelectedMedia(firstValidMedia || null);
      fetchRelatedProducts(product);
    } catch (error) {
      console.error("Error fetching image URLs:", error);
      setImageUrls([]);
    } finally {
      setLoading(false);
    }
  };

  const isImageFile = (url = "") =>
  /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(url);

const isVideoFile = (url = "") =>
  /\.(mp4|webm|mov)$/i.test(url);

const isPdfFile = (url = "") =>
  /\.pdf$/i.test(url);

  const mediaForSlides = imageUrls.filter(
  (url) => isImageFile(url) || isVideoFile(url)
);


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
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetchingMore, lastEvaluatedKey]);

  const handleShareClick = (e) => {
  e.preventDefault();
  e.stopPropagation();
  router.push("/login");
};



  const SharePost = ({ item }) => {
    const postUrl = `${window.location.origin}/publicPages/product/${item?.product_id}/${product?.title}`;


    return (
      <div className="flex space-x-2 items-center justify-center">
  <FaShareSquare
    onClick={() => router.push("/login")}
    className="text-text_grey cursor-pointer w-5 h-5"
  />

  {isLoggedIn ? (
    <>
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
    </>
  ) : (
    <>
      <LinkedinIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
      <FacebookIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
      <WhatsappIcon size={20} round onClick={() => router.push("/login")} className="cursor-pointer"/>
      <TwitterIcon size={22} round onClick={() => router.push("/login")} className="cursor-pointer"/>
    </>
  )}
</div>

    );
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
        <button className="w-fit py-2 px-4 bg-bme_blue text-white rounded-3xl" >All products</button>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 max-w-full bg-[#f5f5f5] flex flex-col gap-2 p-2 md:p-4 overscroll-none">
    <div
  className="
    mx-auto
    bg-bme_white
    rounded-2xl
    shadow-lg
    border
    p-4 md:p-6
    flex flex-col gap-6
    w-full max-w-[1800px]
    min-h-[calc(100vh-64px)]
    relative
  "
>
      <div className="w-full md:flex md:gap-2">
        {/* Left: Image & Media Gallery */}
        <div className="md:w-[40%] w-full flex flex-col md:flex-row justify-center sticky top-20 self-start items-start gap-4">
          <div className="flex-col justify-center items-center gap-4 hidden md:flex">
            {mediaForSlides.map((media, index) => (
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
                    <img
                      width={400}
                      height={400}
                      loading="lazy"
                      decoding="async"
                      src={media} alt={`Thumbnail ${index}`} onContextMenu={(e) => e.preventDefault()} className="w-full h-full object-contain" onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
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
                {mediaForSlides.map((media, index) => (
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
                        <img
                          width={400}
                          height={400}
                          loading="lazy"
                          decoding="async"
                          src={media} alt={`Media ${index}`} onContextMenu={(e) => e.preventDefault()} onClick={() => router.push("/login")} className="w-full h-full object-contain" onError={(e) => e.target.src = '/assets/images/product-defaultImage.jpg'}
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
                <img
                  width={400}
                  height={400}
                  loading="lazy"
                  decoding="async"
                  src={selectedMedia} onContextMenu={(e) => e.preventDefault()} alt="Selected" onClick={() => router.push("/login")} className="w-full h-full object-contain" onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'} />
              )}
            </div>
          </div>

        </div>

        {/* Right: Product Details */}
        <div
  className="
    md:w-[60%]
    w-full
    bg-bme_white
    p-6
    rounded-lg
  "
>


          <div className="flex justify-between items-center">

            <div className="flex flex-col justify-start mb-2 cursor-pointer"onClick={() => router.push("/login")}>
              <h1 className="text-[28px] font-bold mb-2">{product?.title} <span className="text-[20px] ">({product.category})</span></h1>

              <span className="hover:text-[#075cab]">{product?.company_name || "N/A"} </span>
              {/* <span className="text-sm text-text_grey -mt-1">{product?.company_category}</span> */}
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
          <hr className="border-0 h-[1px] bg-gray-300 my-4" />

          {product?.status === "Available" ? (
            <div className="flex gap-2 items-end my-2">
              <div className="flex items-center gap-2 my-4">
                <span className="text-2xl font-bold">Price:</span>

                {product?.price ? (
                  <div className="flex items-center gap-1">
                    <span className="text-[20px] font-semibold text-black">₹</span>
                    <span className="text-black font-semibold text-[20px]">
                      {product.price}
                    </span>
                  </div>
                ) : (
                  <span
                    className="text-[14px] px-6 border border-blue rounded-3xl p-2 mt-1 font-medium text-bme_blue cursor-pointer"
                    onClick={() => router.push("/login")}
                  >
                    Get Price
                  </span>
                )}
              </div>
            </div>
          ) : product?.status === "Out of Stock" ||
            product?.status === "Discontinued" ? (
            <p className="text-red-500 font-semibold text-2xl">
              {product.status}
            </p>
          ) : null}


          <div className="mt-2">
            {product?.company_id && (
              <button
                type="button"
                onClick={(e) => {
                  router.push("/login")
                }}
                className="
              
              flex items-center justify-center gap-2
              bg-[#006ca5]
              text-white text-[18px] font-medium
              px-6 py-2
              rounded-md w-[190px]
              hover:bg-[#064a8c]
              transition
            "
              >
                Contact Supplier
              </button>
            )}
          </div>

          <p style={{ whiteSpace: "pre-wrap" }} className="text-text_grey text-[16px] my-4">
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
              <span onClick={toggleExpand} className="cursor-pointer text-bme_blue ">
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


          </div>
          <div className="flex float-left">
                <Disclaimer />

              </div>

        </div>
      </div>

      {/* related products */}
      <div className="bg-bme_white p-6 rounded-lg" >
        <div className="flex items-center justify-start mb-4">
          <h2 className="text-2xl font-semi-bold">Related products</h2>
        </div>
        {/* <hr className="my-4 border-gray-300" /> */}

        {relatedProductLoading && (
          <Loader />
        )}

        {filteredRelatedProducts?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 xl:grid-cols-6 gap-2">
              {filteredRelatedProducts?.map((product) => (
                <div
                  key={product.product_id}
                  className="bg-bme_white bme-input rounded-lg dark:border  transition-transform duration-500 ease-in-out transform cursor-pointer border"
                  onClick={() => {
                    router.push(`/login`)
                  }}
                >
                  <img
                    width={300}
                    height={200}
                    loading="lazy"
                    decoding="async"
                    src={relatedProductsImageUrls[product.product_id] || setDefaultImage(product?.images[0])}
                    alt={product?.title}
                    onContextMenu={(e) => e.preventDefault()}
                    onError={(e) => e.target.src = '/assets/images/product-defaultImage.webp'}
                    className="w-full h-48 object-contain mb-4 p-2"
                  />
                  <div className="p-4">
                    <h4
                      className="
                        text-h1 
                        font-semibold 
                        line-clamp-2 
                        leading-snug
                        min-h-[2.6em] text-[13px]
                      "
                    >
                      {product?.title || "N/A"}
                    </h4>

                    <div className="flex items-center justify-between mb-2">
                      {product?.price ? (
                  <div className="flex items-center gap-1">
                    <span className="text-[16px] font-semibold text-black">₹</span>
                    <span className="text-black font-semibold text-[16px]">
                      {product.price}
                    </span>
                  </div>
                ) : (
                  <span
                    className="text-[12px] px-4 border border-blue rounded-3xl p-1 font-medium text-bme_blue cursor-pointer"
                    onClick={() => router.push("/login")}
                  >
                    Get Price
                  </span>
                )}



                    </div>

                    <div className="flex flex-col justify-start mb-2 cursor-pointer" onClick={() => router.push("/login")}>
                      <span className="
                        text-h1  
                        line-clamp-2 
                        leading-snug
                        min-h-[2.6em] text-[11px]
                      ">{product?.company_name}</span>
                    </div>
                    <button
                         onClick={() => {
                    router.push("/login");
                  }}
                      className="
                        w-full
                        flex items-center justify-center gap-2
                        bg-[#006ca5]
                        text-white text-sm font-medium
                        px-3 py-2
                        rounded-md
                        hover:bg-[#064a8c]
                        transition
                      "
                    >
                     
                      View More
                    </button>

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
            images={imageOnlyUrls}
            isOpen={isModalOpen}
            onClose={closeModal}
            initialImage={modalImage}
            productName={product?.title}
          />
        </>
      )}


      <CustomToastContainer />
    </div>
    </div>
    </div>
  );
};

export default ProductDetailsDup;
