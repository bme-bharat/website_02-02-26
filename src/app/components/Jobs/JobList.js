'use client'
import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import LoaderButton from "@/app/components/LoaderButton";
import Loader from "@/app/components/Loader";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import SearchComponent from "@/app/utils/searchComponent";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import UserProfileImage from "@/app/components/UI/UserProfileImage";
import { FiEdit } from "react-icons/fi";
import { MdDeleteOutline } from "react-icons/md";

const JobList = () => {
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

    const user_id = user?.user_id || user?.company_id;
    const user_type = user?.user_type

    const [loading, setLoading] = useState(false)

    // fetchinggg
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [allJobs, setAllJobs] = useState([]);
    const [jobImageUrls, setJobImageUrls] = useState({});

    //pagination
    const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
    const [isFetchingMore, setIsFetchingMore] = useState(false);

    //search query 
    const [searchQuery, setSearchQuery] = useState("");
    const { setIsFetchingMoreContext } = useContext(FetchMoreContext)
    const [searchLoading, setSearchLoading] = useState(false);

    // user side
    const [isApplying, setIsApplying] = useState(false);
    const [appliedJobs, setAppliedJobs] = useState([]);

    // fetch data
    const fetchMoreJobs = async () => {
        if (lastEvaluatedKey) {
            setIsFetchingMore(true);
        } else {
            setLoading(true)
        }
        try {
            const response = await apiClient.post('/getAllJobPosts', {
                command: 'getAllJobPosts',
                limit: 8,
                lastEvaluatedKey,
            });

       if (response.data.status === 'success') {
    const { response: jobs } = response.data;

    setFilteredJobs((prevJobs) => {
        const merged = [...prevJobs, ...jobs];
        return merged.filter(
            (job, index, self) =>
                index === self.findIndex((j) => j.post_id === job.post_id)
        );
    });

    setAllJobs((prevJobs) => {
        const merged = [...prevJobs, ...jobs];
        return merged.filter(
            (job, index, self) =>
                index === self.findIndex((j) => j.post_id === job.post_id)
        );
    });

    await getImageUrls(jobs);
    setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
    setIsFetchingMoreContext(!!response.data.lastEvaluatedKey);
}

        } catch (error) {
            toast.error('Failed to load more jobs');
        } finally {
            setIsFetchingMore(false);
            setLoading(false)

        }
    };

 
    const getImageUrls = async (jobs) => {
        let urlsObject = {};
        await Promise.all(jobs.map(async (job) => {
            if (job?.fileKey) {
                try {
                    const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                        key: job?.fileKey,
                    });
                    const img_url = await res.data;

                    if (img_url) {
                        urlsObject[job.post_id] = img_url;

                    }
                } catch (error) {
                    console.error('Error fetching image URL:', error);
                }
            }
        }));
        setJobImageUrls((prevUrls) => ({
            ...prevUrls,
            ...urlsObject
        }));
    }

    // fetch data ends here

    // pagination starts here
    useEffect(() => {
        let timeout;
        const handleScroll = () => {
            if (timeout) clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (
                    !isFetchingMore &&
                    lastEvaluatedKey &&
                    !searchQuery.trim() &&
                    window.innerHeight + document.documentElement.scrollTop + 1000 >=
                    document.documentElement.offsetHeight
                ) {
                    fetchMoreJobs();
                }
            }, 100);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isFetchingMore, lastEvaluatedKey]);
    //pagination ends here

    // user dash thingss starts..
    const navigateToCreateProfile = () => {
        router.push('/user-dashboard/profile/job-profile/create');
    };

    const getUserAppliedJob = (post_id) => {
        if (filteredJobs && filteredJobs?.length > 0) {
            const job = filteredJobs.find((job) => job?.post_id === post_id);
            setAppliedJobs((prevJobs) => [...prevJobs, job?.post_id]);
        }
    };

    const fetchAppliedJobs = async () => {
        try {
            const response = await apiClient.post(
                '/getUsersAppliedJobs',
                {
                    command: 'getUsersAppliedJobs',
                    user_id: user.user_id,
                }
            );
            if (response.data.status === 'success' && response.data.response?.length > 0) {
                const applied_jobs = response.data.response;
                if (applied_jobs?.length > 0) {
                    applied_jobs?.map((appliedJob) => {
                        getUserAppliedJob(appliedJob.post_id);
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching applied jobs', error);
        }
    };

    useEffect(() => {
        fetchAppliedJobs();
    }, [filteredJobs]);

    const applyForJob = async (job) => {
        if (!user) {
            toast.error("Please log in to apply for the job.");
            return;
        }
        setIsApplying(true);
        try {
            const res = await apiClient.post("/applyJobs", {
                command: "applyJobs",
                company_id: job.company_id,
                user_id: user.user_id,
                post_id: job.post_id,
            });
            if (res.data.status === "success") {
                setAppliedJobs((prev) => [...prev, job.post_id]);
                toast.success("Job application successfull");
            }
            if (res.data.errorMessage === "Job profile doesn't exist. Create one before applying for a job.") {
                toast.error(
                    <div className="flex items-start justify-start flex-col space-y-3">
                        <span>{res.data.errorMessage}</span>
                        <button
                            onClick={navigateToCreateProfile}
                            className="custom-btn"
                        >
                            Create Job Profile
                        </button>
                    </div>
                );
            } else {
                toast.error(res.data.errorMessage);
            }
        } catch (error) {
            toast.error("An error occurred while applying for the job.");
        } finally {
            setIsApplying(false);
        }
    };

    const handleRevoke = async (job) => {
        const userConfirmed = window.confirm("Are you sure you want to revoke this job? ")
        if (!userConfirmed) return
        try {
            const response = await apiClient.post(
                '/revokeJobs',
                {
                    command: 'revokeJobs',
                    company_id: job.company_id,
                    user_id: user.user_id,
                    post_id: job.post_id,
                }
            );
            if (response.data.status === 'success') {
                setAppliedJobs((prevJobs) =>
                    prevJobs.filter((title) => title !== job.post_id)
                );
                toast.success('Job Revoked. The application has been successfully revoked!');
            } else {
                toast.error(`Failed to revoke job: ${response.data.status_message}`);
            }
        } catch (error) {
            toast.error(`Error revoking job: ${error.message}`);
        }
    };
    // user dash thingss ends ..



    // admin dash things starts..
    const handleDelete = async (post) => {
        const confirm = window.confirm("Are you sure you want to delete this job post? Deleting it will remove all job applications,this action cannot be undone")
        if (confirm) {
            try {
                const response = await apiClient.post(
                    "/deleteJobPost",
                    {
                        command: "deleteJobPost",
                        company_id: post.company_id,
                        post_id: post.post_id,
                    }
                );
                if (response.data.status === "success") {
                    toast.success("Job Post Deleted Successfully");
                    setFilteredJobs((prevJobs) =>
                        prevJobs.filter((job) => job.post_id !== post.post_id)
                    );

                } else {
                    toast.error(response.data.errorMessage);
                }
            } catch (error) {
                console.error(error)
                toast.error("Error deleting job post");
            }
        }
    }

    // Handle search things..
    const handleSearchResults = async (results) => {
        setSearchLoading(true);
        setFilteredJobs([]);
        const finalResults = results || [];
        setLastEvaluatedKey(null);
        await getImageUrls(finalResults);
        setFilteredJobs(finalResults);
        setSearchLoading(false);
    };

  useEffect(() => {

    if (searchQuery.trim().length === 0) {
        // ❌ this causes duplication
        // fetchMoreJobs()

        // ✅ instead reset and fetch fresh
        setFilteredJobs([]);
        setAllJobs([]);
        setLastEvaluatedKey(null);
        fetchMoreJobs();
    }
}, [searchQuery]);


    // global navigations

    const handleEditPress = (post) => {
      
        if (user_type) {
            if (user_type === 'company') {
                return router.push(`/company-dashboard/jobs/edit/?post=${encodeURIComponent(JSON.stringify(post))}`);
            } else if (user_type === 'BME_ADMIN') {
                return router.push(`/admin-dashboard/jobs/edit/?post=${encodeURIComponent(JSON.stringify(post))}`);
            }
        }
        return router.push(`/`);

    };

    const navigateToCompanyDetails = (company_id) => {
     
        if (user_type) {
            if (user_type === 'users') {
                return router.push(`/user-dashboard/company/${company_id}`)
            } else if (user_type === 'company') {
                return router.push(`/company-dashboard/company/${company_id}`)
            } else {
                return router.push(`/admin-dashboard/company/${company_id}`)
            }
        }
        return router.push('/login');
    };

    const navigateToDetails = (post_id) => {

        if (user_type) {
            if (user_type === 'users') {
                return router.push(`/user-dashboard/jobs/${post_id}`)
            } else if (user_type === 'company') {
                return router.push(`/company-dashboard/jobs/${post_id}`)
            } else {
                return router.push(`/admin-dashboard/jobs/${post_id}`)
            }
        }
        return router.push('/login');
    };

    return (
        <div className="max-w-bme w-full min-h-screen mx-auto px-4 py-5 bg-bme_grey mb-20 pb-32">
            <div className="flex justify-start mb-0">
                <div className="max-w-xs w-full relative">
                    <SearchComponent
                        searchKeys={['company_name', 'job_title', 'category']}
                        onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                        onSearchResults={handleSearchResults}
                        searchQuery={searchQuery}
                        endpoint='/searchJobPosts'
                        command='searchJobPosts'
                        placeholder='Search jobs ..'
                        showCount={true}
                    />
                </div>
            </div>

            {loading && (<Loader />)}

            {filteredJobs?.length > 0 ? (
                <>
                    {searchLoading ? (
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            <span>Searching jobs...</span>
                        </div>
                    ) : searchQuery && filteredJobs?.length !== undefined ? (
                        <span className="mb-4">{filteredJobs.length} jobs found</span>
                    ) : null}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {filteredJobs.map((job, index) => (
                            <div
                                key={index}
                                className="p-4 bg-bme_white bme-card-border rounded-xl shadow-sm hover:shadow-lg relative cursor-pointer transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
                                onClick={() => {
                                    navigateToDetails(job.post_id);
                                }}
                            >
                                <div className="flex justify-center items-center">
                                    <UserProfileImage fileKey={job.fileKey} imageUrl={jobImageUrls[job.post_id]} list={true} name={job.company_name} size={150} fontSize={70} className="rounded-none" />
                                </div>
                                <div className="flex flex-col">
                                    <h2 className="text-h1 font-semibold text-text_grey mb-2">
                                        <SearchQueryHighlighter text={job.job_title} query={searchQuery} maxLength={25} />
                                    </h2>
                                    <div className="inline-flex w-fit flex-col justify-start mb-2" onClick={(e) => {
                                        e.stopPropagation();
                                        navigateToCompanyDetails(job.company_id);
                                    }}>
                                        <span className="font-bold text-h1">
                                            <SearchQueryHighlighter text={job.company_name} query={searchQuery} maxLength={25} />
                                        </span>
                                        <span className="text-sm text-text_grey -mt-1">
                                            <SearchQueryHighlighter text={job.category} query={searchQuery} />
                                        </span>
                                    </div>
                                    <div className="flex justify-start mb-2">
                                        <span className="font-bold w-28 shrink-0">Package</span>
                                        <span className="mr-1">:</span>
                                        <span> {job.Package?.slice(0, 14) || "N/A"} {job.Package?.length > 14 && ".."}</span>
                                    </div>
                                    <div className="flex justify-start mb-2">
                                        <span className="font-bold w-28 shrink-0">Location</span>
                                        <span className="mr-1">:</span>
                                        <span>
                                            <SearchQueryHighlighter text={job.company_located_city} query={searchQuery} />
                                        </span>
                                    </div>
                                    <div className="flex justify-start mb-2">
                                        <span className="font-bold w-28 shrink-0">Industry type</span>
                                        <span className="mr-1">:</span>
                                        <span> {job.industry_type?.slice(0, 14) || "N/A"} {job.industry_type?.length > 14 && ".."}</span>
                                    </div>
                                    {user_type === 'BME_ADMIN' && (
                                        <div className="flex justify-start space-x-3 mt-3">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    router.push(`/admin-dashboard/jobs/my-jobs-applied/${job.post_id}`)
                                                }}
                                                className="custom-btn"
                                            >
                                                All applications
                                            </button>

                                            {user.user_type === 'BME_ADMIN' && (
                                                <button
                                                    className="custom-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleEditPress(job)
                                                    }
                                                    }
                                                >
                                                    <FiEdit />
                                                </button>
                                            )}

                                            {user.user_type === 'BME_ADMIN' && (
                                                <button
                                                    className="custom-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleDelete(job)
                                                    }}
                                                >
                                                    <MdDeleteOutline />
                                                </button>
                                            )}

                                        </div>
                                    )}

                                    {user_type !== 'BME_ADMIN' && (
                                        <div className="flex justify-start space-x-3 mt-3">
                                            <button
                                                className="custom-btn"
                                                onClick={() => navigateToDetails(job.post_id)}
                                            >
                                                View More
                                            </button>
                                            {user_type === 'users' && (
                                                appliedJobs?.includes(job.post_id) ? (
                                                    <button
                                                        type="button"
                                                        className={`custom-btn`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleRevoke(job);
                                                        }}
                                                    >
                                                        {'Revoke'}
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className={`custom-btn`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            applyForJob(job);
                                                        }}
                                                    >
                                                        {'Apply Job'}
                                                    </button>
                                                )
                                            )}

                                            {user_type === 'company' && job.company_id === user_id && (
                                                <button className="custom-btn" type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleEditPress(job)
                                                    }}>
                                                    Edit
                                                </button>
                                            )}
                                        </div>
                                    )}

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
                !loading && (
                    <p className="text-text_grey">No jobs found</p>
                )
            )}
            <CustomToastContainer />
        </div>
    );
};

export default JobList;
