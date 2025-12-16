'use client';
import React, { useState } from "react";
import { FiZoomIn, FiZoomOut } from "react-icons/fi";

const ImagePreviewModal = ({
  images = [],
  isOpen,
  onClose,
  defaultImage = '/assets/images/product-defaultImage.webp',
  initialImage,
  productName
}) => {

  const [selectedImage, setSelectedImage] = useState(initialImage);
  const [zoom, setZoom] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const containerRef = React.useRef(null);

  if (!isOpen) return null;

  const resetAll = () => {
    setZoom(1);
    setPos({ x: 0, y: 0 });
    setDragging(false);
    setIsZoomed(false);
  };

  const handleImageClick = (e) => {
    const rect = containerRef.current.getBoundingClientRect();

    if (!isZoomed) {
      setZoom(2.5);
      setIsZoomed(true);

      setPos({
        x: (rect.width / 2 - (e.clientX - rect.left)) * 2,
        y: (rect.height / 2 - (e.clientY - rect.top)) * 2,
      });
    } else {
      resetAll();
    }
  };

  const handleZoomMove = (e) => {
    if (!isZoomed) return;

    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const offsetX = (rect.width / 2 - mouseX) * (zoom - 1);
    const offsetY = (rect.height / 2 - mouseY) * (zoom - 1);

    setPos({ x: offsetX, y: offsetY });
  };

  const handleScrollZoom = (e) => {
    if (!isZoomed) return;
    e.preventDefault();

    let newZoom = zoom + (e.deltaY > 0 ? -0.2 : 0.2);
    newZoom = Math.max(1, Math.min(newZoom, 3));

    setZoom(newZoom);
  };

  const handleZoomIn = () => {
    setIsZoomed(true);
    setZoom(2.5);
  };

  const handleZoomOut = () => resetAll();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">

      {/* MAIN MODAL */}
      <div className="
        bg-white w-[100vw] h-[100vh] md:w-[90vw] md:h-[90vh]
        rounded-lg shadow-xl 
        flex flex-col md:flex-row 
        overflow-hidden relative
      ">

        {/* LEFT IMAGE AREA */}
        <div className="
          w-full md:w-[60%]
          h-[50vh] md:h-full
          flex items-center justify-center
          relative overflow-hidden
          border-0 md:border-4 border-blue-300 rounded-lg
        ">
          <div
            ref={containerRef}
            className="w-full h-full flex items-center justify-center overflow-hidden relative"
          >
            <img
              src={selectedImage || defaultImage}
              onClick={handleImageClick}
              onMouseMove={handleZoomMove}
              onWheel={handleScrollZoom}
              className="max-w-[70%] max-h-[70%] select-none"
              style={{
                transform: `translate(${pos.x}px, ${pos.y}px) scale(${zoom})`,
                transformOrigin: "center center",
                cursor: zoom > 1 ? "zoom-out" : "zoom-in",
                transition: dragging ? "none" : "transform 0.15s ease-out",
                objectFit: "contain",
              }}
            />
          </div>
        </div>

        {/* RIGHT DETAILS PANEL */}
        <div className="
          w-full md:w-[40%]
          h-[50vh] md:h-full
          bg-white p-4 md:p-6
          overflow-y-auto flex flex-col gap-4
        ">

          {/* DESKTOP HEADER */}
          <div className="hidden md:flex justify-between items-start">
            <h2 className="text-xl font-bold text-gray-900 leading-tight w-[80%]">
              {productName || "Product Name"}
            </h2>

            <button
              className="text-gray-700 text-2xl pb-1 bg-gray-200 hover:bg-gray-300 
              w-10 h-10 rounded-full flex items-center justify-center"
              onClick={() => {
                resetAll();
                onClose();
              }}
            >
              &times;
            </button>
          </div>

          {/* 🌟 MOBILE HEADER MOVED BELOW IMAGE */}
          <div className="flex md:hidden justify-between items-center px-1 py-2 bg-white">
            <h2 className="text-lg font-bold text-gray-900 truncate w-[80%]">
              {productName || "Product Name"}
            </h2>

            <button
              className="text-gray-700 text-2xl bg-gray-200 hover:bg-gray-300
              w-10 h-10 rounded-full flex items-center justify-center"
              onClick={() => {
                resetAll();
                onClose();
              }}
            >
              &times;
            </button>
          </div>

          {/* THUMBNAILS */}
          <div className="grid grid-cols-4 gap-3 mt-2 md:mt-0 md:grid-cols-3">
            {images.map((img, i) => (
              <div
                key={i}
                className={`border rounded-md p-1 cursor-pointer ${
                  selectedImage === img ? "border-blue-500" : "border-gray-300"
                }`}
                onClick={() => {
                  setSelectedImage(img);
                  resetAll();
                }}
              >
                <img
                  src={img}
                  className="w-full h-24 object-contain rounded"
                  onError={(e) => (e.target.src = defaultImage)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ZOOM CONTROLS */}
      {/* <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-4">
        <button
          onClick={handleZoomIn}
          className="bg-white shadow-md hover:shadow-lg border p-3 rounded-full"
        >
          <FiZoomIn className="w-6 h-6 text-gray-700" />
        </button>

        <button
          onClick={handleZoomOut}
          className="bg-white shadow-md hover:shadow-lg border p-3 rounded-full"
        >
          <FiZoomOut className="w-6 h-6 text-gray-700" />
        </button>
      </div> */}

    </div>
  );
};

export default ImagePreviewModal;
