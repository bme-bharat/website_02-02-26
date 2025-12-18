// 'use client'

// import { CustomToastContainer } from '@/app/components/CustomToastContainer';
// import LoaderButton from '@/app/components/LoaderButton';
// import UserProfileImage from '@/app/components/UI/UserProfileImage';
// import { AuthContext } from '@/app/context/AuthContext';
// import apiClient from '@/app/utils/apiClient';
// import SearchComponent from '@/app/utils/searchComponent';
// import SearchQueryHighlighter from '@/app/utils/SearchQueryHighlighter';
// import { useRouter } from 'next/navigation';
// import React, { useState, useEffect, useContext, use } from 'react';
// import { ImCross } from 'react-icons/im';
// import { IoAttachSharp } from 'react-icons/io5';
// import { TiInfo } from 'react-icons/ti';
// import { toast } from 'react-toastify';

// const CompanyJobSeekers = () => {
//     const router = useRouter();
//     const { user } = useContext(AuthContext);

//     useEffect(() => {
//         if (!user || (Array.isArray(user) && user?.length === 0)) {
//             router.push('/');
//         }
//     }, [user, router]);

//     if (!user || (Array.isArray(user) && user?.length === 0)) {
//         return null;
//     }
//     const user_id = user?.company_id || user?.user_id;
//     const user_type = user?.user_type

//     const [filteredPost, setFilteredPost] = useState([])
//     const [imageUrls, setImageUrls] = useState([])
//     const [searchQuery, setSearchQuery] = useState("");

//     const [contactDetails, setContactDetails] = useState([])
//     const [openDiv, setOpenDiv] = useState(false)

//     //pagination 
//     const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
//     const [isFetchingMore, setIsFetchingMore] = useState(false);

// const fetchJobs = async () => {
//   if (isFetchingMore) return;
//   setIsFetchingMore(true);

//   try {
//     const response = await apiClient.post('/getAllJobProfiles', {
//       command: 'getAllJobProfiles',
//       limit: 40,
//       lastEvaluatedKey,
//     });

//     if (response.data.status === 'success') {
//         console.log(response.data)
//       const { response: jobs } = response.data;

//       setFilteredPost((prevJobs) => {
//         const existingIds = new Set(prevJobs.map((job) => job.user_id));
//         const newJobs = jobs.filter((job) => !existingIds.has(job.user_id));
//         return [...prevJobs, ...newJobs];
//       });

//       await getImageUrls(jobs);

//       setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
//     }
//   } catch (error) {
//     toast.error('Failed to load more jobs');
//   } finally {
//     setIsFetchingMore(false);
//   }
// };

// // ✅ Fix imageUrls state update
// const getImageUrls = async (profiles) => {
//   let urlsObject = {};
//   await Promise.all(
//     profiles.map(async (profile) => {
//       if (profile?.fileKey) {
//         try {
//           const res = await apiClient.post(
//             process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
//             {
//               command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
//               key: profile?.fileKey,
//             }
//           );
//           const img_url = res.data;
//           if (img_url) {
//             urlsObject[profile.user_id] = img_url;
//           }
//         } catch (error) {
//           console.error('Error fetching image URL:', error);
//         }
//       }
//     })
//   );
//   setImageUrls((prev) => ({ ...prev, ...urlsObject }));
// };

//     useEffect(() => {

//         let timeout;
//         const handleScroll = () => {
//             if (timeout) clearTimeout(timeout);
//             timeout = setTimeout(() => {
//                 if (
//                     !isFetchingMore &&
//                     lastEvaluatedKey &&
//                     !searchQuery.trim() &&
//                     window.innerHeight + document.documentElement.scrollTop + 500 >=
//                     document.documentElement.offsetHeight
//                 ) {
//                     fetchJobs();
//                 }
//             }, 100);
//         };

//         window.addEventListener('scroll', handleScroll);
//         return () => window.removeEventListener('scroll', handleScroll);
//     }, [isFetchingMore, lastEvaluatedKey]);

//     //pagination ends here

//     // getContactDetails

//     const handleResume = async (ResumeKey) => {
//         try {
//             const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
//                 command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
//                 key: ResumeKey,
//             });
//             if (response.data) {
//                 window.open(response.data, '_blank', 'noopener,noreferrer');
//             } else {
//                 console.error("Invalid response data:", response.data);
//             }
//         } catch (error) {
//             console.error("Error fetching Resume URL:", error);
//         }
//     };


// const navigateToDetails = (candidate) => {
//     const user_id = candidate.user_id

//     if (user_type) {
//         if (user_type === 'company') {
//             router.push(`/company-dashboard/job-seekers/${user_id}`);
//             return;
//         } else if (user_type === 'users') {
//             router.push(`/user-dashboard/job-seekers/${user_id}`);
//             return;
//         } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
//             router.push(`/admin-dashboard/job-seekers/${user_id}`);
//             return;
//         }
//     }
//     return null
// }


//     const getContactDetails = async (company_id) => {
//         if (!user_id) {
//             return window.location.href = 'https://bmebharat.com/login';
//         }
//         try {
//             const res = await apiClient.post("/getContactDetails", {
//                 command: "getContactDetails",
//                 user_id: user_id,
//                 target_user_id: company_id
//             });

//             if (res.data.status === "success") {
//                 const contactDetails = res.data.response || [];
//                 setContactDetails(contactDetails)
//                 setOpenDiv(true)
//             } else {
//                 setContactDetails([])
//                 setOpenDiv(false)
//             }
//         } catch (error) {
//             console.error("Error fetching profiles:", error);
//         }
//     }



//     const handleSearchResults = async (results) => {
//         setFilteredPost([])
//         setLastEvaluatedKey(null);
//         await getImageUrls(results);
//         setFilteredPost(results);
//     };

// useEffect(() => {
//   if (!searchQuery.trim()) {
//     setFilteredPost([]); // clear before fresh fetch
//     setLastEvaluatedKey(null);
//     fetchJobs();
//   }
// }, [searchQuery]);

//     return (
//         <div className="mx-4 min-h-screen max-w-bme md:mx-auto px-4 py-6 bg-bme_grey">
//             {/* 
//       <h1 className="custom-h1 my-5 text-center">
//         Job Seekers
//       </h1> */}
//             <div className='flex justify-start items-start'>
//                 <SearchComponent
//                     searchKeys={['user_category', 'first_name', 'last_name']}
//                     onQueryChange={(setQuery) => setSearchQuery(setQuery)}
//                     onSearchResults={handleSearchResults}
//                     searchQuery={searchQuery}
//                     endpoint='/searchJobProfiles'
//                     command='searchJobProfiles'
//                     placeholder='Search profiles ..'
//                     showCount={true}
//                 />
//             </div>

//             {filteredPost?.length > 0 ? (
//                 <>
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">

//                         {filteredPost.map((candidate) => (
//                             <div
//                                 key={candidate.user_id}
//                                 className="p-4 bg-bme_white bme-card-border rounded-lg shadow-sm hover:shadow-lg  cursor-pointer transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
//                                 onClick={(e) => {
//                                     e.stopPropagation()
//                                 }
//                                 }
//                             >
//                                 <div className='flex justify-center items-center mx-auto'>
//                                     <div className='flex justify-center items-center mx-auto'>

//                                         <UserProfileImage
//                                             name={candidate.first_name}
//                                             imageUrl={imageUrls[candidate.user_id]}
//                                             size={128}
//                                             fileKey={candidate?.fileKey}
//                                             fontSize={50}
//                                             className='my-2'
//                                         />
//                                     </div>
//                                 </div>
//                                 <div className="flex flex-col">
//                                     <div className="flex flex-col justify-start mb-2">
//                                         <span className="font-bold text-lg text-[16px]">
//                                             <SearchQueryHighlighter text={candidate.first_name} query={searchQuery} /> {" "}
//                                             <SearchQueryHighlighter text={candidate.last_name} query={searchQuery} />
//                                         </span>
//                                         <span className="text-sm text-text_grey -mt-1">
//                                             <SearchQueryHighlighter text={candidate?.user_category} query={searchQuery} />
//                                         </span>
//                                     </div>
//                                     <div className="flex justify-start mb-2">
//                                         <span className="font-bold w-28 shrink-0">Expert in</span>
//                                         <span className="mr-1">:</span>
//                                         <span><SearchQueryHighlighter text={candidate.expert_in} query={searchQuery} maxLength={16} /></span>
//                                     </div>
//                                     <div className="flex justify-start mb-2">
//                                         <span className="font-bold w-28 shrink-0">Experience</span>
//                                         <span className="mr-1">:</span>
//                                         <span> {candidate.work_experience || 'NULL'}</span>
//                                     </div>
//                                     <div className="flex justify-start mb-2">
//                                         <span className="font-bold w-28 shrink-0">City</span>
//                                         <span className="mr-1">:</span>
//                                         <span> {candidate.city || 'NULL'}</span>
//                                     </div>
//                                     <div className=' flex space-x-2 '>
//                                         <button
//                                             className="custom-btn mt-4"
//                                             type='button'
//                                             onClick={(e) => {
//                                                 e.stopPropagation(); // Prevent triggering the parent click event
//                                                 navigateToDetails(candidate); // Add this line to handle button click
//                                             }}
//                                         >
//                                             View More
//                                         </button>
//                                         <button
//                                             className=" custom-btn mt-4 mr-2"
//                                             type='button'
//                                             onClick={(e) => {
//                                                 e.stopPropagation()
//                                                 getContactDetails(candidate.user_id)
//                                             }
//                                             }
//                                         >
//                                             Contact
//                                         </button>

//                                     </div>


//                                 </div>
//                             </div>
//                         ))}

//                     </div>
//                     {lastEvaluatedKey && isFetchingMore && (
//                         <div className="text-center mt-6">
//                             <LoaderButton />
//                             <p className="text-text_grey">Loading more jobs...</p>
//                         </div>
//                     )}
//                 </>
//             ) : (
//                 <p className="text-text_grey">No candidates found</p>
//             )}


//             {openDiv && (
//                 <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
//                     <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">

//                         <div className="absolute top-0 right-4 p-4 " onClick={() => {
//                             setOpenDiv(false)
//                         }}>
//                             <ImCross />
//                         </div>
//                         <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center"><TiInfo className="w-10 h-5 hidden md:flex" />{contactDetails?.successMessage || 'Network Error'}</p>
//                         {contactDetails.target_user_phone_number && (

//                             <div className="p-3  border rounded-lg mt-3 ">
//                                 <div className="">
//                                     <div className="flex flex-col justify-start mb-2 cursor-pointer" >
//                                         <span className="font-bold text-lg">{contactDetails.target_user_name?.slice(0, 25) || "N/A"} {contactDetails.target_user_name?.length > 25 && ".."}</span>
//                                         <span className="text-sm text-text_grey -mt-1">{contactDetails?.target_user_category}</span>
//                                     </div>
//                                 </div>
//                                 {contactDetails.target_user_phone_number && (
//                                     <div className="flex justify-start items-center py-1">
//                                         <p className="w-48">User contact number</p>

//                                         <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
//                                             : {contactDetails?.target_user_phone_number}
//                                         </a>

//                                     </div>
//                                 )}

//                                 {contactDetails.target_user_resume_key && (

//                                     <button className="text-blue-600 hover:underline text-sm flex mt-1" onClick={(e) => {
//                                         e.stopPropagation()
//                                         handleResume(contactDetails?.target_user_resume_key)

//                                     }}>
//                                         <IoAttachSharp className="w-5 h-5 " /> Candidate resume
//                                     </button>
//                                 )}

//                             </div>
//                         )}
//                     </div>
//                 </div>
//             )}
//             <CustomToastContainer />
//         </div>
//     );
// };

// export default CompanyJobSeekers;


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
import { FaSearch, FaArrowDown, FaArrowUp } from "react-icons/fa";
import { ImCross } from "react-icons/im";
import { TiInfo } from "react-icons/ti";

const JobSeekersList = () => {
  const { user } = useContext(AuthContext);
  const user_type = user?.user_type;
  const user_id = user?.company_id || user?.user_id;
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [candidates, setCandidates] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [contactDetails, setContactDetails] = useState({});
  const [imageUrls, setImageUrls] = useState({});
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const isMounted = useRef(false);

  // ------------------------
  // Fetch candidates
  // ------------------------
  const fetchCandidates = async (reset = false, query = "") => {
    if (!reset && !lastEvaluatedKey) return [];

    reset ? setLoading(true) : setIsFetchingMore(true);


    try {
      const trimmedQuery = query.trim();
      const isSearch = trimmedQuery.length > 0;

      let params = {};
      let endpoint = "";

      if (isSearch) {
        params = { searchQuery: trimmedQuery, command: "searchJobProfiles" };
        endpoint = "/searchJobProfiles";
      } else {
        params = {
          command: "getAllJobProfiles",
          limit: 20,
          lastEvaluatedKey: reset ? null : lastEvaluatedKey,
        };
        endpoint = "/getAllJobProfiles";
      }

      if (user_type === "BME_ADMIN") params.access = "BME_ADMIN";

      console.log("[API] Request Params:", endpoint, params);

      const response = await apiClient.post(endpoint, params);

      console.log("[API] Response:", response);

      if (response?.data?.status === "success") {
        const newCandidates = response.data.response || [];
        const nextKey = response.data.lastEvaluatedKey || null;



        const updatedCandidates = reset ? newCandidates : [...candidates, ...newCandidates];

        setCandidates(updatedCandidates);
        setLastEvaluatedKey(nextKey);
        setIsFetchingMoreContext(!!nextKey);
        if (reset) setResultCount(response.data.count || newCandidates.length);

        fetchImages(newCandidates);

      } else if (response?.data?.status === "error" && reset) {
        console.log("[FetchCandidates] API returned error");
        setCandidates([]);
        setResultCount(0);
        setIsFetchingMoreContext(false);
      }
    } catch (error) {
      console.error("[FetchCandidates] Error fetching candidates:", error);
      return { candidates: [], nextKey: null, count: 0 };
    } finally {
      reset ? setLoading(false) : setIsFetchingMore(false);

    }
  };



  const navigateToDetails = (candidate) => {

    sessionStorage.setItem("candidateList", JSON.stringify(candidates));
    sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
    sessionStorage.setItem("candidateListScroll", window.scrollY);
    sessionStorage.setItem("candidateImageUrls", JSON.stringify(imageUrls));
    const user_id = candidate.user_id

    if (user_type) {
      if (user_type === 'company') {
        router.push(`/company-dashboard/job-seekers/${user_id}`);
        return;
      } else if (user_type === 'users') {
        router.push(`/user-dashboard/job-seekers/${user_id}`);
        return;
      } else if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
        router.push(`/admin-dashboard/job-seekers/${user_id}`);
        return;
      }
    }
    return null
  }
  // ------------------------
  // Fetch profile images
  // ------------------------
  const fetchImages = async (profiles) => {
    if (!Array.isArray(profiles) || profiles.length === 0) return;

    let urlsObject = {};
    await Promise.all(
      profiles.map(async (profile) => {
        if (profile?.fileKey) {
          try {
            console.log("[FetchImages] Fetching image for:", profile.user_id || profile.profile_created_on);
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: profile?.fileKey,
              }
            );
            const img_url = res.data;
            console.log("[FetchImages] Image URL:", img_url);
            if (img_url) urlsObject[profile.user_id || profile.profile_created_on] = img_url;
          } catch (error) {
            console.error('[FetchImages] Error fetching image URL:', error);
          }
        }
      })
    );
    setImageUrls((prev) => ({ ...prev, ...urlsObject }));
  };

  // ------------------------
  // Get contact details
  // ------------------------
  const getContactDetails = async (candidateId) => {
    try {
      const res = await apiClient.post("/getContactDetails", {
        command: "getContactDetails",
        target_user_id: candidateId,
        user_id: user_id,
      });

      console.log("[GetContactDetails] Response:", res);

      if (res.data.status === "success") {
        setContactDetails(res.data.response || {});
        setOpenDiv(true);
      }
    } catch (error) {
      console.error("[GetContactDetails] Error:", error);
    }
  };

  // ------------------------
  // Handle search
  // ------------------------
  const handleSearchResults = async (query) => {
    setSearchQuery(query);
    setCandidates([]);
    setLastEvaluatedKey(null);
    setResultCount(0);
    fetchCandidates(true, query);
  };

  // ------------------------
  // Infinite scroll
  // ------------------------
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200);

      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 &&
        !isFetchingMore &&
        lastEvaluatedKey
      ) {
        fetchCandidates(false, searchQuery);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFetchingMore, lastEvaluatedKey, searchQuery]);

  // ------------------------
  // Session storage restore & fetch on mount
  // ------------------------
  useEffect(() => {
    if (searchParams.get("reset") === "true") {
      sessionStorage.clear();
      fetchCandidates(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    const cached = sessionStorage.getItem("candidateList");
    const cachedKey = sessionStorage.getItem("lastEvaluatedKey");
    const cachedScroll = sessionStorage.getItem("candidateListScroll");
    const cachedImages = sessionStorage.getItem("candidateImageUrls");

    if (cached) {
      const savedCandidates = JSON.parse(cached);
      console.log("[Session] Restoring candidates:", savedCandidates.length);
      setCandidates(savedCandidates);
      setLastEvaluatedKey(cachedKey || null);
      setImageUrls(cachedImages ? JSON.parse(cachedImages) : {});
      setResultCount(savedCandidates.length);
      if (cachedScroll) window.scrollTo({ top: parseInt(cachedScroll), behavior: "smooth" });
      fetchImages(savedCandidates);
    } else {
      fetchCandidates(true);
    }

    isMounted.current = true;
  }, [user_type, user_id, searchParams]);

  // ------------------------
  // Save to session storage before unload
  // ------------------------
  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem("candidateList", JSON.stringify(candidates));
      sessionStorage.setItem("lastEvaluatedKey", lastEvaluatedKey);
      sessionStorage.setItem("candidateListScroll", window.scrollY);
      sessionStorage.setItem("candidateImageUrls", JSON.stringify(imageUrls));
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [candidates, lastEvaluatedKey, imageUrls]);

  // ------------------------
  // Scroll button
  // ------------------------
  const handleScrollButton = () => {
    if (showScrollTop) {
      sessionStorage.clear();
      setCandidates([]);
      setImageUrls({});
      setLastEvaluatedKey(null);
      setSearchQuery("");
      setResultCount(0);
      fetchCandidates(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  };

  // ------------------------
  // Render
  // ------------------------
  return (
    <div className=" w-full min-h-screen mx-auto px-4 py-6 bg-bme_grey mb-20 pb-32 relative">
      {/* Search */}
      <div className="relative mb-4 w-full md:w-80">
        <input
          type="text"
          placeholder="Search candidates..."
          value={searchQuery}
          onChange={(e) => handleSearchResults(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearchResults(searchQuery);
            if (e.key === "Escape") handleSearchResults("");
          }}
          className="p-2 pl-10 border rounded w-full"
        />
        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>

      {loading && <LoaderButton />}

      {user_type !== "BME_ADMIN" && searchQuery && !loading && (
        <p className="mb-4 text-text_grey">
          {resultCount > 0 ? `${resultCount} candidates found` : "No candidates found"}
        </p>
      )}


      {user_type === "BME_ADMIN" && !loading && (
        <p className="mb-4 text-text_grey">
          {resultCount > 0 ? `${resultCount} candidates found` : "No candidates found"}
        </p>
      )}
      {/* Candidate list */}
      {candidates.length > 0 ? (
        <div className="
          grid
          grid-cols-1       
          sm:grid-cols-2     
          md:grid-cols-3     
          lg:grid-cols-4    
          xl:grid-cols-5     
          gap-4
        ">

          {candidates.map((candidate) => {
            const candidateKey = candidate.user_id || candidate.profile_created_on;
            return (
              <div
                key={candidateKey}
                onClick={() => navigateToDetails(candidate)}
                className="p-4 cursor-pointer bg-bme_white bme-card-border rounded-lg shadow-md hover:shadow-lg transition-transform transform hover:scale-[1.015] min-h-[400px]"
              >
                <div className="flex justify-center mb-4">
                  <UserProfileImage
                    name={(candidate.first_name || "") + " " + (candidate.last_name || "")}
                    imageUrl={imageUrls[candidateKey]}
                    fileKey={candidate.fileKey}
                    size={150}
                    fontSize={50}
                  />
                </div>

                <div className="flex flex-col text-left">
                  <div className="mb-2">
                    <span className="font-bold text-lg block">
                      <Highlighter text={candidate.first_name || ""} query={searchQuery} />{" "}
                      <Highlighter text={candidate.last_name || ""} query={searchQuery} />
                    </span>
                    <span className="text-sm text-text_grey">
                      <Highlighter text={candidate.user_category || ""} query={searchQuery} />
                    </span>
                  </div>

                  <div className="flex justify-start mb-2">
                    <span className="font-bold w-28 shrink-0">Expert in</span>
                    <span>:</span>
                    <span className="truncate max-w-[150px] block">
                      <Highlighter text={candidate.expert_in || ""} query={searchQuery} />
                    </span>
                  </div>

                  <div className="flex justify-start mb-2">
                    <span className="font-bold w-28 shrink-0">Experience</span>
                    <span>:</span>
                    <span>{candidate.work_experience || "N/A"}</span>
                  </div>

                  <div className="flex justify-start mb-2">
                    <span className="font-bold w-28 shrink-0">City</span>
                    <span>:</span>
                    <span>{candidate.city || "N/A"}</span>
                  </div>

                  <div className="flex space-x-2 mt-4">
                    <button
                      className="custom-btn"
                      onClick={(e) => {
                        e.stopPropagation(); // Stop event bubbling
                        navigateToDetails(candidate);
                      }}
                    >
                      View More
                    </button>
                    <button
                      className="custom-btn"
                      onClick={(e) => {
                        e.stopPropagation(); // Stop event bubbling
                        getContactDetails(candidateKey);
                      }}
                    >
                      Contact
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        !loading && !searchQuery && <p className="text-text_grey">No candidates found</p>
      )}

      {/* {lastEvaluatedKey && isFetchingMore && (
        <div className="text-center mt-6">
          <LoaderButton />
          <p className="text-text_grey">Loading more candidates...</p>
        </div>
      )} */}
      {showScrollTop && (
        <button
          onClick={handleScrollButton}
          className="fixed z-[100] p-4 rounded-full bg-blue-500 text-white text-2xl shadow-lg hover:bg-blue-600 transition cursor-pointer 
               bottom-16 right-4 md:bottom-6 md:right-4"
          title="Scroll to Top"
        >
          <FaArrowUp />
        </button>
      )}


      {/* Contact Modal */}
      {openDiv && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">
            <div className="absolute top-0 right-4 p-4 cursor-pointer" onClick={() => setOpenDiv(false)}>
              <ImCross />
            </div>
            <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center">
              <TiInfo className="w-10 h-5 hidden md:flex" /> {contactDetails?.successMessage || ""}
            </p>

            {contactDetails.target_user_phone_number && (
              <div className="p-3 border rounded-lg mt-3">
                <div className="flex flex-col justify-start mb-2">
                  <span className="font-bold text-lg">{contactDetails.target_user_name || "N/A"}</span>
                  <span className="text-sm text-text_grey">{contactDetails.target_user_category || ""}</span>
                </div>
                <div className="flex justify-start items-center border-b py-1">
                  <p className="w-48 shrink-0">Company Contact Number</p>
                  <span>:</span>
                  <a href={`tel:${contactDetails.target_user_phone_number}`} className="hover:text-blue-500">
                    {contactDetails.target_user_phone_number}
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

export default JobSeekersList;
