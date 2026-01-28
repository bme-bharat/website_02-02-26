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
  const [sliceCount, setSliceCount] = useState(8);

  useEffect(() => {
  const updateSliceCount = () => {
    if (window.innerWidth >= 1536) {
      setSliceCount(7); // ✅ 2xl
    } else {
      setSliceCount(8); // ✅ others
    }
  };

  updateSliceCount(); // initial run
  window.addEventListener("resize", updateSliceCount);

  return () => window.removeEventListener("resize", updateSliceCount);
}, []);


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
        limit: 8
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
    const formattedPostedTime = new Date(
      item.posted_on * 1000
    ).toLocaleDateString("en-GB");

    const imageUrl = forumImageUrls[item?.forum_id];

    const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv", ".flv", ".webm"];
    const isVideo =
      item?.fileKey &&
      videoExtensions.some((ext) => item.fileKey.toLowerCase().endsWith(ext));

    const hasMedia = Boolean(item?.fileKey && imageUrl);

    return (
      <div
        onClick={() => navigateToForumDetails(item.forum_id)}
        className="
        w-full
        border
        rounded-xl
        p-4
        bg-bme_white
        transition-transform duration-300
        hover:scale-[1.02]
        cursor-pointer
      "
      >
        <div className="flex gap-3">

          {/* LEFT */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg truncate">
              {item.author || "N/A"}
            </h3>
            <p className="text-sm text-text_grey -mt-1 mb-1">
              {item.author_category || ""}
            </p>

            <p className="text-md text-text_grey line-clamp-3 min-h-[60px]">
              {item.forum_body
                ?.replace(/<[^>]+>/g, "")   // remove tags
                .replace(/&nbsp;/g, " ")   // 🔥 fix this
                .trim() || ""}
            </p>
          </div>

          {/* RIGHT MEDIA */}
          {hasMedia && (
            <div className="w-20 h-20 rounded-lg overflow-hidden border shrink-0">
              {isVideo ? (
                <video src={imageUrl} muted className="w-full h-full object-cover" />
              ) : (
                <img src={imageUrl} className="w-full h-full object-cover" />
              )}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-text_grey">
            Posted on : {formattedPostedTime}
          </span>
          <span className="text-sm text-bme_blue font-medium">
            View more...
          </span>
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
      <div className="w-full px-4 pb-4 bg-bme_grey">
        {/* <hr style={{ border: '1px solid #ccc', height: '1px' }} /> */}

        {/* Forums Title for Cards ✅ */}
        <h1 className="text-h1 font-bold text-bme_blue my-3 text-left ml-3">
          Forum
        </h1>
        {/* Forum Cards Starts Here */}
        <div className="relative">
          <div
            className="
              grid
              gap-2
              grid-cols-1
              sm:grid-cols-2
              md:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-3
              2xl:grid-cols-4
            "
          >
            {Array.isArray(forums) &&
              forums.slice(0, sliceCount).map((forum) => (
                <div key={forum.forum_id} className="company-card">
                  {renderForumCard(forum)}
                </div>
              ))}

            {/* Explore all posts Card */}
            <div className="flex justify-center items-center group" onClick={handleforumClick}>
              <div className="company-card flex items-center justify-center p-6 w-[100%] h-[96%] m-2 cursor-pointer ">
                <div className="flex flex-col items-center justify-center">
                  <div className="p-4 bg-bme_blue/10 rounded-full group-hover:bg-bme_blue/20 transition-all duration-300 group-hover:shadow-md">
                    <FaArrowCircleRight className="text-3xl text-bme_blue group-hover:rotate-90 group-hover:scale-110 transition-all duration-500" />
                  </div>
                  <div className="text-center">
                    <p className="m-0 text-2xl font-semibold text-bme_blue tracking-wide">
                      View
                    </p>
                    <p className="m-0 text-xl font-semibold text-bme_blue">
                      All Posts
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Client_UserHomeForumSection;
