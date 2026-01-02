'use client';

import React, { useEffect, useState } from "react";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import AdminUserDetails from "./UserDetails";

const Page = () => {
  const [profile, setProfile] = useState(null);
  const [imgUrl, setImgUrl] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user_id = localStorage.getItem("USER_PROFILE_ID");

    if (!user_id) {
      setLoading(false);
      return;
    }

    const fetchUserData = async () => {
      try {
        const response = await apiClient.post("/getUserDetails", {
          command: "getUserDetails",
          user_id,
        });

        const profileData = response.data.status_message;
        setProfile(profileData);

        const profileKey = profileData?.fileKey;
        if (profileKey) {
          const res = await apiClient.post(
            process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
            {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: profileKey,
            }
          );
          setImgUrl(res.data || "");
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) return <Loader />;
  if (!profile) return <div>User not found</div>;

  return <AdminUserDetails profile={profile} imgurl={imgUrl} />;
};

export default Page;
