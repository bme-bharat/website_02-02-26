'use client'
import React, { useState, useEffect, useContext, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LoaderButton from "@/app/components/LoaderButton";
import { AuthContext } from "@/app/context/AuthContext";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import apiClient from "@/app/utils/apiClient";
import Highlighter from "@/app/utils/SearchQueryHighlighter";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import { CustomToastContainer } from "../CustomToastContainer";
import { FaSearch } from "react-icons/fa";
import { FaArrowDown, FaArrowUp, FaTrash } from "react-icons/fa6";
import { ImCross } from "react-icons/im";
import { TiInfo } from "react-icons/ti";
import Loader from "../Loader";
import { RiDeleteBin5Line } from "react-icons/ri";

const CompanyList = () => {
  const { user } = useContext(AuthContext);
  const user_type = user?.user_type;

  const user_id = user?.company_id || user?.user_id;
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const router = useRouter();
  const searchParams = useSearchParams();
    const [contactDetails, setContactDetails] = useState([]);
    const [openDiv, setOpenDiv] = useState(false);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [companyImageUrls, setCompanyImageUrls] = useState({});
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [resultCount, setResultCount] = useState(0); // ✅ NEW: store count
  const isMounted = useRef(false);
   const [userId, setUserId] = useState("");
   const [totalCompanyCount, setTotalCompanyCount] = useState(0);

    useEffect(() => {
        if (user) {
            setUserId(user.company_id || user.user_id);
        }
        setFilteredCompanies([]);
    }, [user]);

  // Navigate to company details
  const navigateToCompanyDetails = (company_id) => {
    sessionStorage.setItem("companyList", JSON.stringify(filteredCompanies));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("companyListScroll", window.scrollY);
    sessionStorage.setItem("companyImageUrls", JSON.stringify(companyImageUrls));

    if (user_type) {
      if (user_type === "company") router.push(`/company-dashboard/company/${company_id}`);
      else if (user_type === "users") router.push(`/user-dashboard/company/${company_id}`);
      else if (user_type === "BME_ADMIN" || user_type === "BME_EDITOR")
        router.push(`/admin-dashboard/company/${company_id}`);
      else console.error("User type not recognized");
    }
  };


    // Delete functionality for BME_ADMIN
  const handleReject = (company) => {
    // Show confirmation dialog
    const confirmReject = window.confirm(`Are you sure you want to reject ${company.company_name}?`);

    if (confirmReject) {
      setLoading(true);
      apiClient.post('https://5kh43xmxxl.execute-api.ap-south-1.amazonaws.com/dev/approveOrRejectCompany', {
        command: "approveOrRejectCompany",
        bme_Admin_email_id: "bmebharat@gmail.com",
        company_id: company.company_id,
        admin_approval: "Rejected",
      })
        .then((res) => {
          if (res.data.status === "success") {
            handleDelete(company);
               fetchCompanies(true);
          } else {
            handleDelete(company);
            toast.error(res.data.errorType, res.data.errorMessage);
          }
        });
    }
  };

 const handleDelete = async (company) => {
  const fullPhoneNumber = company.company_contact_number;
  try {
    const res = await apiClient.post('/delete_account_dev', {
      command: 'delete_account_dev',
      user_phone_number: fullPhoneNumber,
    });

    if (res.data.status === 'success') {
      toast.success(res.data.status_message);
      
   fetchCompanies(true);
    } else {
      toast.error(res.data.errorMessage);
    }
  } catch (error) {
    console.error('Error in handleDelete:', error);
    toast.error('An error occurred while deleting your account.');
  } finally {
    setLoading(false);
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

  // Fetch companies
  const fetchCompanies = async (reset = false, query = "") => {
    if (!reset && !lastEvaluatedKey) return;

    reset ? setLoading(true) : setIsFetchingMore(true);
    

    try {
      const trimmedQuery = query.trim();
      const isSearch = trimmedQuery.length > 0;

      let params = {};
      let endpoint = "";

      if (isSearch) {
        params = { searchQuery: trimmedQuery, command: "searchCompanies" };
        endpoint = "/searchCompanies";
      } else {
        params = {
          command: "listAllCompanies",
          limit: 20,
          lastEvaluatedKey: reset ? null : lastEvaluatedKey,
        };
        endpoint = "/listAllCompanies";
      }

      if (user_type === "BME_ADMIN") params.access = "BME_ADMIN";

      const response = await apiClient.post(endpoint, params);

      if (response.data.status === "success") {
       
        const companies = response.data.response || [];
        const nextKey = response.data.lastEvaluatedKey || null;
        const updatedCompanies = reset ? companies : [...filteredCompanies, ...companies];

        setFilteredCompanies(updatedCompanies);
        setLastEvaluatedKey(nextKey);
        setIsFetchingMoreContext(!!nextKey);

        // ✅ update count from API only when reset
        if (reset) {
          // When NOT searching → set total company count
          if (!isSearch) {
            setTotalCompanyCount(response.data.count || companies.length);
          }

          // Search & normal both update result count
          setResultCount(response.data.count || companies.length);
        }

       

        getImageUrls(updatedCompanies);
  } else if (response.data.status === "error" && reset) {
      
         
          setFilteredCompanies([]);
          setResultCount(0);
                setIsFetchingMoreContext(false);
        
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
    } finally {
      reset ? setLoading(false) : setIsFetchingMore(false);
     
    }
  };

  // Fetch images
  const getImageUrls = async (companies) => {
    const newUrls = { ...companyImageUrls };
    await Promise.all(
      companies.map(async (company) => {
        if (company?.fileKey && !newUrls[company.company_id]) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: company.fileKey,
              }
            );
            const img_url = res.data;
            if (img_url) newUrls[company.company_id] = img_url;
          } catch (error) {
            console.error("Error fetching image URL:", error);
          }
        }
      })
    );
    setCompanyImageUrls(newUrls);
  };

  // Restore session storage OR reset based on query param
  useEffect(() => {
    const shouldReset = searchParams.get("reset") === "true";

    if (shouldReset) {
      sessionStorage.clear();
      setFilteredCompanies([]);
      setCompanyImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      fetchCompanies(true);

      window.scrollTo({ top: 0, behavior: "smooth" });

      const newUrl = window.location.pathname;
      window.history.replaceState(null, "", newUrl);

      return;
    }

    const cachedCompanies = sessionStorage.getItem("companyList");
    const cachedKey = sessionStorage.getItem("lastEvaluatedKey");
    const cachedScroll = sessionStorage.getItem("companyListScroll");
    const cachedImages = sessionStorage.getItem("companyImageUrls");

    if (cachedCompanies) {
      const companies = JSON.parse(cachedCompanies);
      setFilteredCompanies(companies);
      setLastEvaluatedKey(cachedKey || null);
      setCompanyImageUrls(cachedImages ? JSON.parse(cachedImages) : {});
      setResultCount(companies.length);

      if (cachedScroll) {
        setTimeout(() => {
          window.scrollTo({ top: parseInt(cachedScroll), behavior: "smooth" });
        }, 50);
      }
      getImageUrls(companies);
    } else {
      fetchCompanies(true);
    }

    isMounted.current = true;
  }, [user_type, user_id, searchParams]);



  useEffect(() => {
    const handleFocus = () => {
      sessionStorage.removeItem("companyList"); // clear cached list
      fetchCompanies(true); // fetch fresh jobs from API
    };
  
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);
  
  // Save before unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem("companyList", JSON.stringify(filteredCompanies));
      sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
      sessionStorage.setItem("companyListScroll", window.scrollY);
      sessionStorage.setItem("companyImageUrls", JSON.stringify(companyImageUrls));
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [filteredCompanies, lastEvaluatedKey, companyImageUrls]);

  // Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 &&
        !isFetchingMore &&
        lastEvaluatedKey
      ) {
        fetchCompanies(false, searchQuery);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFetchingMore, lastEvaluatedKey, filteredCompanies, searchQuery]);

const handleSearchResults = async (query) => {
  setSearchQuery(query);

  if (query.trim() === "") {
    // If search box cleared, reset list
    setFilteredCompanies([]);
    setLastEvaluatedKey(null);
    setResultCount(0);
    fetchCompanies(true, "");
  } else {
    await fetchCompanies(true, query);
  }
};


  // Detect scroll for floating button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll button
  const handleScrollButton = () => {
    if (showScrollTop) {
      sessionStorage.clear();
      setFilteredCompanies([]);
      setCompanyImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      fetchCompanies(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  };


    const handleEditProfile = (companyId) => {
            sessionStorage.setItem("companyList", JSON.stringify(filteredCompanies));
      sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
      sessionStorage.setItem("companyListScroll", window.scrollY);
      sessionStorage.setItem("companyImageUrls", JSON.stringify(companyImageUrls));
        if (companyId === userId) {
            router.push(`/company-dashboard/profile`);
        } else {
            toast.error("You can only edit your own company profile.");
        }
        
    };


    
  return (
    <div className=" w-full min-h-screen mx-auto px-4 py-6 bg-bme_grey mb-20 pb-32 relative">
{/* Search */}
<div className="relative mb-4 w-full md:w-80"> {/* md:w-80 makes it 20rem on medium screens */}
  <input
    type="text"
    placeholder="Search companies..."
    value={searchQuery}
    onChange={(e) => handleSearchResults(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Enter") handleSearchResults(searchQuery);
      if (e.key === "Escape") handleSearchResults(""); // clear and reset
    }}
    className="p-2 pl-10 border rounded w-full"
  />
  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
</div>


      {loading && <Loader />}

      {/* ✅ Search result count */}
              {user_type !== "BME_ADMIN" && user_type !== "company" && user_type !== "users" &&  searchQuery && !loading && (
        <p className="mb-4 text-text_grey">
          {resultCount > 0 ? `${resultCount} companies found` : "No companies found"}
        </p>
      )}
   {!loading && (
  <>
    {/* Before SEARCH → show TOTAL companies */}
    {!searchQuery && totalCompanyCount > 0 && (
      <p className="mb-4 text-text_grey">
        {totalCompanyCount} companies available
      </p>
    )}

    {/* During SEARCH → show SEARCH RESULT count */}
    {searchQuery && (
      <p className="mb-4 text-text_grey">
        {resultCount > 0
          ? `${resultCount} companies found`
          : "No companies found"}
      </p>
    )}
  </>
)}



      {/* Company list */}
      {filteredCompanies?.length > 0 ? (
    
          <div className="
            grid
            grid-cols-1        
            md:grid-cols-2     
            lg:grid-cols-4
            xl:grid-cols-5
            2xl:grid-cols-6   
            gap-2 sm:gap-3 md:gap-2
          ">

            {filteredCompanies.map((company, index) => (
             <div
  key={company.company_id}
  className="p-4 bg-bme_white bme-card-border rounded-lg shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015] min-h-[400px]"
>

  {user_type === "BME_ADMIN" && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReject(company);
                  }}
   className="absolute top-0 right-0"
                  title="Delete Company"
                >
                 <RiDeleteBin5Line className="w-7 h-7 text-red-500" />
                </button>
              )}

                <div className="flex justify-center items-center cursor-pointer" onClick={() => navigateToCompanyDetails(company.company_id)}>
                  <UserProfileImage
                    list={true}
                    fileKey={company.fileKey}
                    imageUrl={companyImageUrls[company.company_id]}
                    name={company.company_name}
                    size={150}
                    fontSize={70}
                    className="rounded-none"
                  />
                </div>

                <div className="flex flex-col cursor-pointer" onClick={() => navigateToCompanyDetails(company.company_id)}>
                  <div className="flex flex-col justify-start mb-2 cursor-pointer">
                    <span className="font-bold text-h1">
                      <Highlighter text={company.company_name} query={searchQuery} maxLength={25} />
                    </span>
                    <span className="text-sm text-text_grey -mt-1">
                      <Highlighter text={company.category} query={searchQuery} />
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-start truncate ">
                      <span className="font-bold w-20 shrink-0">Website</span>
                      <span className="mr-1">:</span>
                      <span>
                        {company.Website?.slice(0, 22) || "N/A"}{" "}
                        {company.Website?.length > 22 && ".."}
                      </span>
                    </div>

                    {user_type === "BME_ADMIN" && (
                      <>
                        <div className="flex justify-start ">
                          <span className="font-bold w-20 shrink-0">Contact</span>
                          <span className="mr-1">:</span>
                          <span>{company?.company_contact_number}</span>
                        </div>
                        <div className="flex justify-start ">
                          <span className="font-bold w-20 shrink-0">Email</span>
                          <span className="mr-1">:</span>
                          <span>
                            {company.company_email_id?.slice(0, 22) || "N/A"}{" "}
                            {company.company_email_id?.length > 22 && ".."}
                          </span>
                        </div>
                      </>
                    )}

                    <div className="flex justify-start ">
                      <span className="font-bold w-20 shrink-0">City</span>
                      <span className="mr-1">:</span>
                      <span>
                        <Highlighter
                          text={company.company_located_city}
                          query={searchQuery}
                          maxLength={22}
                        />
                      </span>
                    </div>
                    <div className="flex justify-start mb-2">
                      <span className="font-bold w-20 shrink-0">State</span>
                      <span className="mr-1">:</span>
                      <span>
                        <Highlighter
                          text={company.company_located_state}
                          query={searchQuery}
                          maxLength={22}
                        />
                      </span>
                    </div>
                  </div>

                  <p className="text-text_grey mb-2">
                    {company?.company_description?.slice(0, 25) ||
                      "Description not available .. "}
                    {company.company_description?.length > 25 && ".."}
                  </p>

                  <div className="">
                    <button
                      className="custom-btn mt-4 mr-2"
                      onClick={() => navigateToCompanyDetails(company.company_id)}
                    >
                      View more
                    </button>


                                                            {company.company_id === userId && (
                                            <button
                                                className="custom-btn mt-2"
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEditProfile(company.company_id);
                                                }}
                                            >
                                                Edit
                                            </button>
                                        )}

                                        {(user_type !== 'BME_ADMIN' && user_type !== 'BME_EDITOR' && company.company_id != userId) && (
                                            <button
                                                className="custom-btn mt-4 mr-2"
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    getContactDetails(company.company_id);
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

   
    
      ) : (
        !loading && !searchQuery && <p className="text-text_grey">No companies found</p>
      )}

      {/* Floating reset/scroll button */}
{showScrollTop && (
  <button
          onClick={handleScrollButton}
          className="fixed z-[100]  rounded-full bg-gray-100 shadow-lg hover:scale-105 transition cursor-pointer 
           bottom-16 right-4 md:bottom-6 md:right-4"
          title="Scroll to Top"
        >
          <div className="relative w-12 h-12 flex items-center justify-center">
            {/* Outer circular progress ring */}
            <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 36 36">
              <path
                d="M18 2 
           a 16 16 0 1 1 0 32 
           a 16 16 0 1 1 0 -32"
                fill="none"
                stroke="#1f1f27"
                strokeWidth="2"
              />
              <path
                d="M18 2 
           a 16 16 0 1 1 0 32"
                fill="none"
                stroke="#1f1f27"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="80"
                strokeDashoffset="20"
              />
            </svg>

            {/* Up Arrow */}
            <svg width="26" height="26" viewBox="0 0 24 24">
              <path
                d="M6 14 L12 8 L18 14"
                fill="none"
                stroke="#075cab"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="100%" stopColor="#1e40af" />
                </linearGradient>
              </defs>
            </svg>


          </div>
        </button>
)}

 

            {openDiv && user_id !== contactDetails.target_user_id && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
                    <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">
                        <div className="absolute top-0 right-4 p-4 " onClick={() => { setOpenDiv(false) }}>
                            <ImCross />
                        </div>
                        <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center"><TiInfo className="w-10 h-5 hidden md:flex" />{contactDetails?.successMessage || ''}</p>
                        {contactDetails.target_user_phone_number && (
                            <div className="p-3  border rounded-lg mt-3 ">
                                <div className="cursor-pointer">
                                    <div className="flex flex-col justify-start mb-2 cursor-pointer">
                                        <span className="font-bold text-lg">{contactDetails.target_user_name?.slice(0, 25) || "N/A"} {contactDetails.company_name?.length > 25 && ".."}</span>
                                        <span className="text-sm text-text_grey -mt-1">{contactDetails?.target_user_category}</span>
                                    </div>
                                </div>
                                <div className="flex justify-start items-center border-b py-1">
                                    <p className="w-48 shrink-0">company contact number</p>
                                    <span className="mr-1">:</span>
                                    <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
                                        {contactDetails?.target_user_phone_number}
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
      <CustomToastContainer />
    </div>
  );
};

export default CompanyList;
