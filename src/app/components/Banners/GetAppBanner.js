import { useEffect, useState } from "react";
import { FaApple, FaGooglePlay, FaArrowRight } from "react-icons/fa";

const GetAppBanner = () => {
  const [platform, setPlatform] = useState(null);
  const [showBanner, setShowBanner] = useState(false);

  const IOS_LINK = "https://apps.apple.com/in/app/bme-bharat/id6739932413";
  const ANDROID_LINK = "https://play.google.com/store/apps/details?id=com.bmebharat.newapp&hl=en";

  useEffect(() => {
    const ua = navigator.userAgent || navigator.vendor || window.opera;
    if (/iPad|iPhone|iPod/.test(ua) && !window.MSStream) {
      setPlatform("ios");
      setShowBanner(true);
    } else if (/android/i.test(ua)) {
      setPlatform("android");
      setShowBanner(true);
    }
  }, []);

  const handleDownload = () => {
    const link = platform === "ios" ? IOS_LINK : ANDROID_LINK;
    window.open(link, "_blank");
  };

  if (!showBanner) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-bme_blue text-white py-2 px-4">
      <div className="max-w-screen-md mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-white">
            Download our app for exclusive features
          </span>
        </div>

        <button
          onClick={handleDownload}
          className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full transition-all duration-150 group"
        >
          <div className="flex items-center space-x-1">
            {platform === "ios" ? (
              <FaApple className="fill-white" size={14} />
            ) : (
              <FaGooglePlay className="fill-white" size={14} />
            )}
            <span className="text-sm font-semibold text-white">Get app</span>
          </div>
          <div className="flex items-center">
            <FaArrowRight className="ml-1 fill-white group-hover:translate-x-0.5 transition-transform" size={12} />
          </div>
        </button>
      </div>


    </div>
  );
};

export default GetAppBanner;