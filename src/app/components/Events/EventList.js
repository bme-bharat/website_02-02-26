'use client'
import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import LoaderButton from "@/app/components/LoaderButton";
import { MdOutlineDateRange } from "react-icons/md";
import { IoMdTime } from "react-icons/io";
import { FaLocationDot } from "react-icons/fa6";
import Loader from "@/app/components/Loader";
import SearchComponent from "@/app/utils/searchComponent";
import SearchQueryHighlighter from "@/app/utils/SearchQueryHighlighter";
import ImageZoomModal from "@/app/utils/ImageZoomModal";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import Image from "next/image";

const imageCache = new Map();

const getSignedUrl = async (key) => {
    if (imageCache.has(key)) return imageCache.get(key);

    const res = await apiClient.post(
        process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
        {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key,
        }
    );

    imageCache.set(key, res.data);
    return res.data;
};


const EventList = () => {
    const router = useRouter();
    const [eventImageUrls, seteventImageUrls] = useState({});
    const { user } = useContext(AuthContext);

    useEffect(() => {
        if (!user || (Array.isArray(user) && user?.length === 0)) {
            router.push('/');
        }
    }, [user, router]);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return null;
    }

    const [filteredevents, setFilteredevents] = useState([]);

    // for search and count
    const [allevents, setAllevents] = useState([]);
    const [loading, setLoading] = useState([]);
    const [expiredEvents, setExpiredEvents] = useState([])
    const [searchQuery, setSearchQuery] = useState('')

    const { setIsFetchingMoreContext } = useContext(FetchMoreContext)
    //search ends here 🏳️🏳️
    const getExpiredEvents = (events) => {
        const today = Math.floor(new Date().getTime() / 1000) // to unix
        for (let event of events) {
            const dateString = event?.end_date ? event?.end_date : event?.start_date
            const date = Math.floor(new Date(dateString).getTime() / 1000)
            if (date < today) {
                setExpiredEvents((prev) => [...prev, event.event_id])
            }
        }
    }

    //pagination 
    const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
    const [isFetchingMore, setIsFetchingMore] = useState(false);


    const getEventLastDate = (event) => {
        return new Date(event.end_date || event.start_date).getTime();
    };

    const isExpired = (event) => {
        const today = Date.now();
        return getEventLastDate(event) < today;
    };


    const sortEvents = (events) => {
        return [...events].sort((a, b) => {
            const aExpired = isExpired(a);
            const bExpired = isExpired(b);

            // Active events first
            if (aExpired !== bExpired) {
                return aExpired ? 1 : -1;
            }

            // Both expired → latest expired first
            if (aExpired && bExpired) {
                return getEventLastDate(b) - getEventLastDate(a);
            }

            // Both active → upcoming first (optional)
            return getEventLastDate(a) - getEventLastDate(b);
        });
    };



    const fetchMoreEvents = async () => {
        if (lastEvaluatedKey) {
            setIsFetchingMore(true);
        } else {
            setLoading(true)
        }
        try {
            const response = await apiClient.post('/getAllEvents', {
                command: 'getAllEvents',
                limit: 40,
                lastEvaluatedKey,
            });
            if (response.data.status === 'success') {
                const { response: events } = response.data;
                setAllevents((prevevents) => {
                    const unique = events.filter(
                        (event) => !prevevents.some((e) => e.event_id === event.event_id)
                    );
                    return [...prevevents, ...unique];
                });

                setFilteredevents((prevevents) => {
                    const unique = events.filter(
                        (event) => !prevevents.some((e) => e.event_id === event.event_id)
                    );

                    const merged = [...prevevents, ...unique];
                    return sortEvents(merged);
                });
                await getImageUrls(events)
                getExpiredEvents(events)
                setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
                setIsFetchingMoreContext(!!response.data.lastEvaluatedKey);
            }
        } catch (error) {
            toast.error('Failed to load more events');
        } finally {
            if (lastEvaluatedKey) {
                setIsFetchingMore(false);
            } else {
                setLoading(false)
            }
        }
    };

    // useEffect(() => {
    //   fetchMoreEvents()
    // }, [user])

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
                    fetchMoreEvents();
                }
            }, 100);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isFetchingMore, lastEvaluatedKey]);

    //pagination ends here

    const formatDateWithOrdinal = (raw_date) => {
        const date = new Date(raw_date)
        const day = date?.getDate();
        const month = date?.toLocaleString('default', { month: 'long' });
        const year = date?.getFullYear();

        let suffix = 'th';
        if (day === 1 || day === 21 || day === 31) suffix = 'st';
        if (day === 2 || day === 22) suffix = 'nd';
        if (day === 3 || day === 23) suffix = 'rd';

        return `${day}${suffix} ${month} ${year}`;
    };

    const formatDateWithOrdinalStart = (raw_date) => {
        const date = new Date(raw_date)
        const day = date?.getDate();

        let suffix = 'th';
        if (day === 1 || day === 21 || day === 31) suffix = 'st';
        if (day === 2 || day === 22) suffix = 'nd';
        if (day === 3 || day === 23) suffix = 'rd';

        return `${day}${suffix} `;
    };
    const handleDelete = async (post) => {
        const confirm = window.confirm("Are you sure you want to delete this event post? this action cannot be undone")
        if (confirm) {
            try {
                const response = await apiClient.post(
                    "/deleteEvent",
                    {
                        command: "deleteEvent",
                        user_id: user.user_id,
                        event_id: post.event_id,
                    }
                );
                if (response.data.status === "success") {
                    toast.success("Event Post Deleted Successfully");
                    setFilteredevents((prevevents) =>
                        prevevents.filter((event) => event.event_id !== post.event_id)
                    );

                } else {
                    toast.error(response.data.errorMessage);
                }
            } catch (error) {

                toast.error("Error deleting event post");
            }
        }

    };


    const handleEditPress = (post) => {
        router.push(`/admin-dashboard/events/edit/?event_id=${encodeURIComponent(JSON.stringify(post.event_id))}`);

    };


    const getImageUrls = async (events) => {
        let urlsObject = {};

        await Promise.all(
            events.map(async (event) => {
                if (event?.fileKey) {
                    const img_url = await getSignedUrl(event.fileKey);
                    if (img_url) {
                        urlsObject[event.event_id] = img_url;
                    }
                }
            })
        );

        seteventImageUrls((prev) => ({ ...prev, ...urlsObject }));
    };


    const handleSearchResults = async (results) => {
        setLastEvaluatedKey(null);
        setFilteredevents([])
        await getImageUrls(results);
        setFilteredevents(results);
    };

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        })
        if (searchQuery.trim().length === 0) {
            fetchMoreEvents()
        }
    }, [searchQuery]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.trim().length === 0) {
                fetchMoreEvents();
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [searchQuery]);


    // modal thing
    const [isModalOpen, setModalOpen] = useState(false);
    const [modalImage, setModalImage] = useState('');
    useEffect(() => {
        if (isModalOpen) {
            // Save the current scroll position
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
        } else {
            // Restore the scroll position
            const scrollY = document.body.style.top;
            document.body.style.position = '';
            document.body.style.top = '';
            window.scrollTo(0, parseInt(scrollY || '0') * -1);
        }
    }, [isModalOpen]);
    const openModal = (imageUrl, fileKey) => {
        if (!imageUrl || !fileKey) {
            return
        }
        setModalImage(imageUrl);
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

        return "/assets/images/company-defaultImage.jpg";
    };

    return (
        <div className="w-full mx-auto min-h-screen px-4 py-6 bg-[#f5f5f5]">
            <div className="flex justify-center mb-0">
                <div className="relative flex flex-col md:flex-row justify-between items-center w-full">

                    <div className="max-w-xs w-full relative">
                        <SearchComponent
                            searchKeys={['title']}
                            onQueryChange={(setQuery) => setSearchQuery(setQuery)}
                            onSearchResults={handleSearchResults}
                            searchQuery={searchQuery}
                            endpoint='/searchEvents'
                            command='searchEvents'
                            placeholder='Search events ..'
                            showCount={true}
                        />
                        {searchQuery && (
                            <p className="mb-6 -mt-3 text-text_grey">
                                {filteredevents?.length} events found
                            </p>
                        )}
                    </div>

                </div>
            </div>

            {loading && (<Loader />)}

            {filteredevents?.length > 0 ? (
                <>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {filteredevents.map((event, index) => (
                            <div
                                key={index}
                                className={`p-4 flex flex-col justify-between ${expiredEvents.includes(event.event_id) ? 'bg-gray-300 cursor-not-allowed opacity-50' : 'bg-bme_white'} bme-card-border rounded-lg shadow-sm hover:shadow-lg  cursor-pointer transition-transform duration-500 ease-in-out transform md:hover:scale-[1.015]`}
                            >
                                <div>
                                    <div className="relative w-full h-48">
                                        <Image
                                            src={eventImageUrls[event.event_id] || setDefaultImage(event.fileKey)}
                                            alt={event.event_title}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 25vw"
                                            className="object-contain"
                                            loading="lazy"
                                            onClick={() => openModal(eventImageUrls[event.event_id], event.fileKey)}
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <div className="flex justify-start items-center mb-2 gap-2">
                                            <span className="font-semibold text-h1">
                                                <SearchQueryHighlighter text={event.title} query={searchQuery} />
                                            </span>
                                        </div>

                                        <div className="flex justify-start items-center mb-2 gap-2">
                                            <span className="font-bold "><MdOutlineDateRange /></span>
                                            <span>
                                                {event.end_date ? (
                                                    `${formatDateWithOrdinalStart(event.start_date)} to ${formatDateWithOrdinal(event.end_date)}`
                                                ) : (
                                                    formatDateWithOrdinal(event.start_date)
                                                )}</span>
                                        </div>
                                        <div className="flex justify-start items-center mb-2 gap-2">
                                            <span className="font-bold "><IoMdTime /></span>
                                            <span>{event.time}</span>
                                        </div>
                                        <div className="flex justify-start items-center mb-2 gap-2">
                                            <span className="font-bold"><FaLocationDot /></span>
                                            <span>
                                                <SearchQueryHighlighter text={event.location} query={searchQuery} />
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-start space-x-2 mt-3">
                                    {!expiredEvents.includes(event.event_id) && (
                                        <a href={event.registration_link} target="_blank">
                                            <button
                                                className="custom-btn"
                                                onClick={() => navigateToRegistration(event.registration_link)}
                                            >
                                                Explore
                                            </button>
                                        </a>
                                    )}
                                    {user.user_type === 'BME_ADMIN' && (

                                        <button
                                            className="custom-btn "
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleEditPress(event)
                                            }
                                            }
                                        >
                                            Edit
                                        </button>
                                    )}
                                    {user.user_type === 'BME_ADMIN' && (
                                        <button
                                            className="custom-btn"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleDelete(event)
                                            }}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    {lastEvaluatedKey && isFetchingMore && (
                        <div className="text-center mt-6">
                            <LoaderButton />
                            <p className="text-text_grey">Loading more events...</p>
                        </div>
                    )}
                </>
            ) : (
                <p className="text-text_grey">No events found</p>
            )}

            {isModalOpen && (
                <ImageZoomModal
                    imageUrl={modalImage}
                    isOpen={isModalOpen}
                    onClose={closeModal}
                />
            )}
            <CustomToastContainer />
        </div>
    );
};

export default EventList;
