'use client';

import {
  FacebookIcon,
  FacebookShareButton,
  LinkedinIcon,
  LinkedinShareButton,
  TwitterIcon,
  TwitterShareButton,
  WhatsappIcon,
  WhatsappShareButton
} from "next-share";
import { FaShareSquare } from "react-icons/fa";
import { toast } from "react-toastify";

const ShareOnly = () => {
  const postUrl =
    typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="flex space-x-2 items-center justify-center">
      <FaShareSquare
        onClick={() => {
          navigator.clipboard.writeText(postUrl)
            .then(() => toast.info("Link copied!"));
        }}
        className="text-text_grey cursor-pointer w-5 h-5"
      />

      <LinkedinShareButton url={postUrl}>
        <LinkedinIcon size={22} round />
      </LinkedinShareButton>

      <FacebookShareButton url={postUrl}>
        <FacebookIcon size={22} round />
      </FacebookShareButton>

      <WhatsappShareButton url={postUrl}>
        <WhatsappIcon size={20} round />
      </WhatsappShareButton>

      <TwitterShareButton url={postUrl}>
        <TwitterIcon size={22} round />
      </TwitterShareButton>
    </div>
  );
};

export default ShareOnly;
