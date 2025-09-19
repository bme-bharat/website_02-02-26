'use client';

import React, { useState, useRef } from 'react';
import { GrPowerReset } from 'react-icons/gr';

const ImageZoomModal = ({
  imageUrl,
  isOpen,
  onClose,
  defaultImage = '/assets/images/product-defaultImage.webp',
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [imagePosition, setImagePosition] = useState({ top: 0, left: 0 });

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartCoords({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const deltaX = e.clientX - startCoords.x;
      const deltaY = e.clientY - startCoords.y;
      setImagePosition((prev) => ({
        top: prev.top + deltaY,
        left: prev.left + deltaX,
      }));
      setStartCoords({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoom = (increment) => {
    setZoomLevel((prev) => Math.min(Math.max(prev + increment, 1), 3));
  };

  const handleReset = () => {
    setZoomLevel(1);
    setImagePosition({ top: 0, left: 0 });
    setIsDragging(false);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="relative">
        <img
          src={imageUrl || defaultImage}
          alt="Zoom Preview"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          onMouseDown={handleMouseDown}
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
        />
<button
  className="absolute top-4 right-4 text-white text-2xl bg-gray-600 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-700 transition"
  onClick={() => {
    handleReset();
    onClose();
  }}
>
  &times;
</button>



        <div className="md:absolute md:bottom-4 hidden md:left-1/2 md:transform md:-translate-x-1/2 md:flex md:space-x-4">
          <button
            onClick={() => handleZoom(0.2)}
            className="bg-bme_white px-2 py-1 rounded shadow"
          >
            Zoom In +
          </button>
          <button
            onClick={() => handleZoom(-0.2)}
            className="bg-bme_white px-2 py-1 rounded shadow"
          >
            Zoom Out -
          </button>
          <button
            onClick={handleReset}
            className="bg-bme_white px-2 py-1 rounded shadow"
          >
            <GrPowerReset />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageZoomModal;
