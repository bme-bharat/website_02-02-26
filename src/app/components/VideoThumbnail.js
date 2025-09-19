"use client"; // This makes it a client component

import { useState, useEffect } from "react";

const VideoThumbnail = ({ videoUrl }) => {
  const [thumbnail, setThumbnail] = useState(null);
  useEffect(() => {
    if (!videoUrl) return;

    const getThumbnailFromVideoURL = (videoUrl, seekTime = 2) => {
      return new Promise((resolve, reject) => {
        const video = document.createElement("video");
        video.crossOrigin = "anonymous"; // Allows fetching from different origins
        video.src = videoUrl;
        video.muted = true;
        video.playsInline = true;

        video.onloadeddata = () => {
          video.currentTime = seekTime; // Seek to a timestamp (e.g., 2 sec)
        };

        video.onseeked = () => {
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const thumbnail = canvas.toDataURL("image/png"); // Convert to base64
          resolve(thumbnail);
        };

        video.onerror = () => {
          reject("Error loading video");
        };
      });
    };

    getThumbnailFromVideoURL(videoUrl)
      .then((thumbnail) => {
        setThumbnail(thumbnail)
      })
      .catch((err) => console.error(err));
  }, [videoUrl]);

  return (
    <div>
      {thumbnail ? (
        <img src={thumbnail} alt="Video Thumbnail" />
      ) : (
        <p>Generating thumbnail...</p>
      )}
    </div>
  );
};

export default VideoThumbnail;
