'use client'

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import LoaderButton from '@/app/components/LoaderButton';
import UserProfileImage from '@/app/components/UI/UserProfileImage';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import SearchComponent from '@/app/utils/searchComponent';
import SearchQueryHighlighter from '@/app/utils/SearchQueryHighlighter';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect, useContext, use } from 'react';
import { ImCross } from 'react-icons/im';
import { IoAttachSharp } from 'react-icons/io5';
import { TiInfo } from 'react-icons/ti';
import { toast } from 'react-toastify';

const CompanyJobSeekers = () => {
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
    const user_id = user?.company_id || user?.user_id;
    const user_type = user?.user_type

    const [filteredPost, setFilteredPost] = useState([])
    const [imageUrls, setImageUrls] = useState([])
    const [searchQuery, setSearchQuery] = useState("");

    const [contactDetails, setContactDetails] = useState([])
    const [openDiv, setOpenDiv] = useState(false)

    //pagination 
    const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
    const [isFetchingMore, setIsFetchingMore] = useState(false);

const fetchJobs = async () => {
  if (isFetchingMore) return;
  setIsFetchingMore(true);

  try {
    const response = await apiClient.post('/getAllJobProfiles', {
      command: 'getAllJobProfiles',
      limit: 40,
      lastEvaluatedKey,
    });

    if (response.data.status === 'success') {
        console.log(response.data)
      const { response: jobs } = response.data;

      setFilteredPost((prevJobs) => {
        const existingIds = new Set(prevJobs.map((job) => job.user_id));
        const newJobs = jobs.filter((job) => !existingIds.has(job.user_id));
        return [...prevJobs, ...newJobs];
      });

      await getImageUrls(jobs);

      setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
    }
  } catch (error) {
    toast.error('Failed to load more jobs');
  } finally {
    setIsFetchingMore(false);
  }
};

// ✅ Fix imageUrls state update
const getImageUrls = async (profiles) => {
  let urlsObject = {};
  await Promise.all(
    profiles.map(async (profile) => {
      if (profile?.fileKey) {
        try {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
            {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: profile?.fileKey,
            }
          );
          const img_url = res.data;
          if (img_url) {
            urlsObject[profile.user_id] = img_url;
          }
        } catch (error) {
          console.error('Error fetching image URL:', error);
        }
      }
    })
  );
  setImageUrls((prev) => ({ ...prev, ...urlsObject }));
};

    useEffect(() => {

        let timeout;
        const handleScroll = () => {
            if (timeout) clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (
                    !isFetchingMore &&
                    lastEvaluatedKey &&
                    !searchQuery.trim() &&
                    window.innerHeight + document.documentElement.scrollTop + 500 >=
                    document.documentElement.offsetHeight
                ) {
                    fetchJobs();
                }
            }, 100);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isFetchingMore, lastEvaluatedKey]);

    //pagination ends here

    // getContactDetails

    const handleResume = async (ResumeKey) => {
        try {
            const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: ResumeKey,
            });
            if (response.data) {
                window.open(response.data, '_blank', 'noopener,noreferrer');
            } else {
                console.error("Invalid response data:", response.data);
            }
        } catch (error) {
            console.error("Error fetching Resume URL:", error);
        }
    };


    const navigateToDetails = (candidate) => {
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


    const getContactDetails = async (company_id) => {
        if (!user_id) {
            return window.location.href = 'https://bmebharat.com/login';
        }
        try {
            const res = await apiClient.post("/getContactDetails", {
                command: "getContactDetails",
                user_id: user_id,
                target_user_id: company_id
            });

            if (res.data.status === "success") {
                const contactDetails = res.data.response || [];
                setContactDetails(contactDetails)
                setOpenDiv(true)
            } else {
                setContactDetails([])
                setOpenDiv(false)
            }
        } catch (error) {
            console.error("Error fetching profiles:", error);
        }
    }

 

    const handleSearchResults = async (results) => {
        setFilteredPost([])
        setLastEvaluatedKey(null);
        await getImageUrls(results);
        setFilteredPost(results);
    };

useEffect(() => {
  if (!searchQuery.trim()) {
    setFilteredPost([]); // clear before fresh fetch
    setLastEvaluatedKey(null);
    fetchJobs();
  }
}, [searchQuery]);

    return (
        <div className="mx-4 min-h-screen max-w-bme md:mx-auto px-4 py-6 bg-bme_grey">
            {/* 
      <h1 className="custom-h1 my-5 text-center">
        Job Seekers
      </h1> */}
            <div className='flex justify-start items-start'>
                <SearchComponent
                    searchKeys={['user_category', 'first_name', 'last_name']}
                    onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                    onSearchResults={handleSearchResults}
                    searchQuery={searchQuery}
                    endpoint='/searchJobProfiles'
                    command='searchJobProfiles'
                    placeholder='Search profiles ..'
                    showCount={true}
                />
            </div>

            {filteredPost?.length > 0 ? (
                <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">

                        {filteredPost.map((candidate) => (
                            <div
                                key={candidate.user_id}
                                className="p-4 bg-bme_white bme-card-border rounded-lg shadow-sm hover:shadow-lg  cursor-pointer transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
                                onClick={(e) => {
                                    e.stopPropagation()
                                }
                                }
                            >
                                <div className='flex justify-center items-center mx-auto'>
                                    <div className='flex justify-center items-center mx-auto'>

                                        <UserProfileImage
                                            name={candidate.first_name}
                                            imageUrl={imageUrls[candidate.user_id]}
                                            size={128}
                                            fileKey={candidate?.fileKey}
                                            fontSize={50}
                                            className='my-2'
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <div className="flex flex-col justify-start mb-2">
                                        <span className="font-bold text-lg text-[16px]">
                                            <SearchQueryHighlighter text={candidate.first_name} query={searchQuery} /> {" "}
                                            <SearchQueryHighlighter text={candidate.last_name} query={searchQuery} />
                                        </span>
                                        <span className="text-sm text-text_grey -mt-1">
                                            <SearchQueryHighlighter text={candidate?.user_category} query={searchQuery} />
                                        </span>
                                    </div>
                                    <div className="flex justify-start mb-2">
                                        <span className="font-bold w-28 shrink-0">Expert in</span>
                                        <span className="mr-1">:</span>
                                        <span><SearchQueryHighlighter text={candidate.expert_in} query={searchQuery} maxLength={16} /></span>
                                    </div>
                                    <div className="flex justify-start mb-2">
                                        <span className="font-bold w-28 shrink-0">Experience</span>
                                        <span className="mr-1">:</span>
                                        <span> {candidate.work_experience || 'NULL'}</span>
                                    </div>
                                    <div className="flex justify-start mb-2">
                                        <span className="font-bold w-28 shrink-0">City</span>
                                        <span className="mr-1">:</span>
                                        <span> {candidate.city || 'NULL'}</span>
                                    </div>
                                    <div className=' flex space-x-2 '>
                                        <button
                                            className="custom-btn mt-4"
                                            type='button'
                                            onClick={(e) => {
                                                e.stopPropagation(); // Prevent triggering the parent click event
                                                navigateToDetails(candidate); // Add this line to handle button click
                                            }}
                                        >
                                            View More
                                        </button>
                                        <button
                                            className=" custom-btn mt-4 mr-2"
                                            type='button'
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                getContactDetails(candidate.user_id)
                                            }
                                            }
                                        >
                                            Contact
                                        </button>

                                    </div>


                                </div>
                            </div>
                        ))}

                    </div>
                    {lastEvaluatedKey && isFetchingMore && (
                        <div className="text-center mt-6">
                            <LoaderButton />
                            <p className="text-text_grey">Loading more jobs...</p>
                        </div>
                    )}
                </>
            ) : (
                <p className="text-text_grey">No candidates found</p>
            )}


            {openDiv && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
                    <div className="bg-bme_white w-fit p-6 rounded-lg shadow-lg relative mx-10">

                        <div className="absolute top-0 right-4 p-4 " onClick={() => {
                            setOpenDiv(false)
                        }}>
                            <ImCross />
                        </div>
                        <p className="p-4 px-6 md:p-2 md:px-4 border rounded-full text-text_grey flex mt-6 gap-2 justify-center items-center"><TiInfo className="w-10 h-5 hidden md:flex" />{contactDetails?.successMessage || 'Network Error'}</p>
                        {contactDetails.target_user_phone_number && (

                            <div className="p-3  border rounded-lg mt-3 ">
                                <div className="">
                                    <div className="flex flex-col justify-start mb-2 cursor-pointer" >
                                        <span className="font-bold text-lg">{contactDetails.target_user_name?.slice(0, 25) || "N/A"} {contactDetails.target_user_name?.length > 25 && ".."}</span>
                                        <span className="text-sm text-text_grey -mt-1">{contactDetails?.target_user_category}</span>
                                    </div>
                                </div>
                                {contactDetails.target_user_phone_number && (
                                    <div className="flex justify-start items-center py-1">
                                        <p className="w-48">User contact number</p>

                                        <a href={`tel:${contactDetails?.target_user_phone_number}`} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 ">
                                            : {contactDetails?.target_user_phone_number}
                                        </a>

                                    </div>
                                )}

                                {contactDetails.target_user_resume_key && (

                                    <button className="text-blue-600 hover:underline text-sm flex mt-1" onClick={(e) => {
                                        e.stopPropagation()
                                        handleResume(contactDetails?.target_user_resume_key)

                                    }}>
                                        <IoAttachSharp className="w-5 h-5 " /> Candidate resume
                                    </button>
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

export default CompanyJobSeekers;
