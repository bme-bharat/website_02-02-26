
'use client'
import { AuthContext } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import "swiper/css";
import "swiper/css/pagination";

function Client_UserHomeLoginPage() {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  
    useEffect(() => {
      if (!user || (Array.isArray(user) && user?.length === 0)) {
        router.push('/');
      }
    }, [user, router]);
  
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      return <>Not authorised :)</>;
    }
  
  const videoRef = useRef(null);
  //zoom view of vdo
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });
  useLayoutEffect(() => {
    if (isModalOpen) {
      // Save the current scroll position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Restore the scroll position
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
  }, [isModalOpen]);
  const handleVideoClick = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };

  // modal for image preview with zoom in and out starts here ✅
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
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false);
  };

  const resetbtn = () => {
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false)
  }

  const handleZoom = (increment) => {
    setZoomLevel(prevZoom => Math.min(Math.max(prevZoom + increment, 1), 3));
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartCoords({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const deltaX = e.clientX - startCoords.x;
      const deltaY = e.clientY - startCoords.y;
      setImagePosition(prevPosition => ({
        top: prevPosition.top + deltaY,
        left: prevPosition.left + deltaX,
      }));
      setStartCoords({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };
   useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      {
        threshold: 0.5, // 50% visible ayithe autoplay
      }
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div className=" mx-auto py-5 bg-bme_white">
        <div className="App-Intro-Home max-w-[1155px] flex flex-col flex-wrap justify-center items-center p-2 mt-5 width-[80%] md:w-11/12 mx-auto md:flex-row">
          <div className="flex-1 text-center mx-2">
            <img
              src={`/assets/images/logo_title.png`}
              alt="logo"
              className=" max-w-[248px] w-3/3 md:w-2/3 mx-auto dark:border dark:rounded-xl"
            />

            <h2 className="text-[14px] text-text_grey mt-4">
              Your Gateway to the Future of Biomedical Engineering
            </h2>
            <p className="mt-6 text-text_grey w-full  mx-auto">
              At BME Bharat, we are dedicated to fostering innovation,
              collaboration, and knowledge-sharing in the field of biomedical
              engineering. Our mission is to inspire the next generation of
              biomedical engineers and contribute to a healthier and more advanced
              world{" "}
        
            </p>
            <div className="mx-0 mt-5 relative">
              <img
                src={`/assets/images/app_download.jpg`}
                alt="logo"
                className="sm:max-w-[400px] mx-auto dark:border dark:rounded-xl"
              />

              {/* link for play store */}
              <a href='https://play.google.com/store/apps/details?id=com.bmebharat.newapp&hl=en' target='_blank' >
                <div className="absolute top-0 left-0  w-[50%] h-full">
                </div>
              </a>

              {/* link for app store */}
              <a href='https://apps.apple.com/in/app/bme-bharat/id6739932413' target='_blank' >
                <div className="absolute top-0 right-0 w-[50%] h-full">
                </div>
              </a>

            </div>
          </div>

          <div className="flex-1 text-center mx-3 ">
            <video
              ref={videoRef}
              preload="none" // ⭐ VERY IMPORTANT
              muted
              playsInline
              loop
              poster="/assets/videos/poster.webp"
              onContextMenu={(e) => e.preventDefault()}
              controlsList="nodownload"
              className="sm:max-w-[75%] md:max-w-[95%] mx-auto w-auto h-auto rounded-lg cursor-pointer mt-12 md:mt-0"
            >
              <source
                src="/assets/videos/introVideo01.mp4"
                type="video/mp4"
              />
            </video>
          </div>
        </div>


        {/* modal for image preview with zoom in and out starts here ✅ */}

        {isModalOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div className="relative">
              <video
                src={modalImage}
                alt="Enlarged view"
                style={{
                  transform: `scale(${zoomLevel})`,
                  transition: 'transform 0.3s',
                  width: '90vw',
                  height: '90vh',
                  objectFit: 'contain',
                  position: 'relative',
                  top: imagePosition.top,
                  left: imagePosition.left,
                }}
                className="cursor-pointer"
                controls
              onContextMenu={e => e.preventDefault()}

                controlsList="nodownload"
                autoPlay
              />
              <button
                className="absolute top-4 right-4 text-[35px] text-white  text-2xl"
                onClick={closeModal}
              >
                &times;
              </button>
              {/* <div className="md:absolute md:bottom-4 hidden md:left-1/2 md:transform md:-translate-x-1/2 md:flex md:space-x-4">
                      <button
                        onClick={() => handleZoom(0.2)}
                        className="bg-bme_white  px-2 py-1 rounded shadow"
                      >
                        Zoom In +
                      </button>
                      <button
                        onClick={() => handleZoom(-0.2)}
                        className="bg-bme_white  px-2 py-1 rounded shadow"
                      >
                        Zoom Out -
                      </button>
                      <button
                        onClick={() => resetbtn()}
                        className="bg-bme_white  px-2 py-1 rounded shadow"
                      >
                        <GrPowerReset />
                      </button>
                    </div> */}
            </div>
          </div>
        )}
        {/* modal for image preview with zoom in and out starts here ✅ */}
      </div>
    </>
  );
}

export default Client_UserHomeLoginPage;
