'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import defaultImage from "../../../../public/assets/images/defaultImage.jpg";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import { FaArrowCircleRight } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import RichTextDisplay from "../textEditor/RichTextDisplay";

function Client_UserHomeForumSection() {
  const router = useRouter();
  const [usertype, setUserType] = useState(null)
  const { user } = useContext(AuthContext)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }


  const [forums, setForums] = useState([])
  const [forumImageUrls, setForumImageUrls] = useState({})

  useEffect(() => {
    fetchForum()
    setUserType(user?.user_type)
  }, [user])

  const fetchForum = async () => {
    let forums = [];
    let forumImageUrls = {};
    try {
      const res = await apiClient.post("/getAllForumPosts", {
        command: "getAllForumPosts",
        limit:7
      });

      forums = res.data.response || [];
      setForums(forums)
      const urlsObject = {};

      await Promise.all(
        forums.map(async (forum) => {
          if (forum.fileKey) {
            const imgRes = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: forum.fileKey,
            });
            const imgUrl = await imgRes.data;
            if (imgUrl) {
              urlsObject[forum.forum_id] = imgUrl;
            }
          }
        })
      );
      forumImageUrls = urlsObject || {};
      setForumImageUrls(forumImageUrls)
    } catch (error) {
      console.error("Error fetching Forums:", error);
    }
  };

  const videoRef = useRef(null);

  const handleVideoClick = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };

    const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/defaultImage.jpg";
  };

  const navigateToForumDetails = (forum_id) => {
  
    const dashboardPath =
      usertype === "users" ? "/user-dashboard" : usertype === "company" ? "/company-dashboard" : "/admin-dashboard";

    router.push(`${dashboardPath}/forums/${forum_id}`);
  };
  const renderForumCard = (item) => {
    const formattedPostedTime = new Date(item.posted_on * 1000).toLocaleDateString("en-GB");

    const imageUrl = forumImageUrls[item?.forum_id];

    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm", ".quicktime"];
    const isVideo = item.fileKey && videoExtensions.some(ext => item.fileKey.endsWith(ext));

    return (
      <div
        className="border rounded-xl p-4 m-2 hover:shadow-lg cursor-pointer bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
        onClick={() => navigateToForumDetails(item.forum_id)}
      >
        {isVideo ? (
          <video
            src={imageUrl || setDefaultImage(item?.fileKey)} className="w-full h-64 object-contain rounded-t-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
            autoPlay
            muted
          />
        ) : (
          <img
            src={imageUrl || setDefaultImage(item?.fileKey)} alt={item.body?.slice(0, 15)}
            onContextMenu={(e) => e.preventDefault()}
            onError={(e) => e.target.src = '/assets/images/defaultImage.jpg'}
            className="w-full h-64 object-contain rounded-t-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
          />
        )}
        <div className="mt-2">
          <div className="flex flex-col justify-start mb-2">
            <span className="font-bold text-h1">
              {item.author?.slice(0, 25) || "N/A"} {item.author?.length > 25 && ".."}
            </span>
            <span className="text-sm text-text_grey -mt-1">{item?.author_category}</span>
          </div>

                
                <p className="text-sm text-text_grey line-clamp-1">
                  {item.forum_body?.replace(/<[^>]+>/g, '') || ''}
                </p>

          <div className="flex justify-start mb-4">
            <span className="font-bold w-20 shrink-0 text-sm text-text_grey">Posted on</span>
            <span className="text-sm text-text_grey">: {formattedPostedTime || "N/A"}</span>
          </div>

          <button className="custom-btn-fill">View more</button>
        </div>
      </div>
    );
  };

  const handleforumClick = () => {
    router.push(
      usertype === "users"
        ? "/user-dashboard/forums"
        : usertype === "company" ? "/company-dashboard/forums"
          : "/admin-dashboard/forums"
    );

  };

  return (
    <>
      <div className="max-w-bme p-[3%] md:p-0   mx-auto bg-bme_grey">
        <hr style={{ border: '1px solid #ccc', height: '1px' }} />

        {/* Forums Title for Cards ✅ */}
        <h1 className="text-h1 font-bold text-bme_blue my-3 text-left ml-3">
          Forum
        </h1>
        {/* Forum Cards Starts Here */}
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Array.isArray(forums) &&
              forums.slice(0, 7).map((forum) => (
                <div key={forum.forum_id} className="company-card">
                  {renderForumCard(forum)}
                </div>
              ))}

            {/* Explore all posts Card */}
            <div className="flex justify-center items-center" onClick={handleforumClick}>
              <div className="company-card flex items-center justify-center p-3 w-[100%] h-[96%] m-2 cursor-pointer bg-bme_grey  transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
                <p

                  className="m-0 flex items-center text-h1 text-bme_blue underline cursor-pointer"
                >
                  Explore all posts <FaArrowCircleRight className="ml-2 text-h1" />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Client_UserHomeForumSection;
