'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import Loader from "../Loader";
import RichTextDisplay from "../textEditor/RichTextDisplay";

function UserForums({ user_id }) {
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
  const [loading, setLoading] = useState(true)
  const [forumImageUrls, setForumImageUrls] = useState({})

  useEffect(() => {
    fetchForum()
    setUserType(user?.user_type)
  }, [user])

  const fetchForum = async () => {
    let forums = [];
    let forumImageUrls = {};
    try {
      const res = await apiClient.post(
        "/getUsersAllForumPosts",
        { command: "getUsersAllForumPosts", user_id: user_id }
      );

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
    } finally {
      setLoading(false)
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

  const navigateToForumDetails = (forum_id) => {
    if (!user || !usertype) {
      return router.push('/login')
    }

    const dashboardPath =
      usertype === "users" ? "/user-dashboard" : usertype === "company" ? "/company-dashboard" : "/admin-dashboard";

    router.push(`${dashboardPath}/forums/${forum_id}`);
  };

  if (loading) {
    <Loader />
  }

  if (!loading && forums?.length === 0) {
  return (
    <div className="min-h-[450px] flex items-center justify-center">
    <div className="max-w-bme mx-auto mt-4 p-8 text-center">
      <div >

        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No forums posted yet
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          No forum discussions have been posted yet.
        </p>
      </div>
    </div>
    </div>
  );
}

  const setDefaultImage = (fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }

    return "/assets/images/defaultImage.jpg";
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
            src={imageUrl || setDefaultImage(item?.fileKey)} 
            className="w-full h-64 object-contain rounded-t-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
            autoPlay
            muted
          />
        ) : (
          <img
            src={imageUrl || setDefaultImage(item?.fileKey)} 
            alt={item.body?.slice(0, 15)}
            onContextMenu={(e) => e.preventDefault()}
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

                <RichTextDisplay
                content={
                  item.forum_body
                }
                limit={25}
              />
          <div className="flex justify-start mb-4">
            <span className="font-bold w-20 shrink-0 text-sm text-text_grey">Posted on</span>
            <span className="text-sm text-text_grey">: {formattedPostedTime || "N/A"}</span>
          </div>

          <button className="custom-btn-fill">View more</button>
        </div>
      </div>
    );
  };

  return (
    <>
    <div className="min-h-[450px]">
      <div className="max-w-bme  mx-auto">
        {/* Forum Cards Starts Here */}
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {Array.isArray(forums) &&
              forums.map((forum) => (
                <div key={forum.forum_id} className="company-card">
                  {renderForumCard(forum)}
                </div>
              ))}

          </div>
        </div>
      </div>
    </div>
    </>
  );
}

export default UserForums;
