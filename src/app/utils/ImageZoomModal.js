'use client';

import React, { useState } from 'react';
import { GrPowerReset } from 'react-icons/gr';

const ImageZoomModal = ({
  imageUrl,
  isOpen,
  onClose,
  defaultImage = '/assets/images/product-defaultImage.webp',
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  // ONLY allow drag when zoomed in
  const handleMouseDown = (e) => {
    if (zoomLevel <= 1) return; // ❌ No drag at zoom=1

    setIsDragging(true);
    setStartPos({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || zoomLevel <= 1) return;

    setPosition({
      x: e.clientX - startPos.x,
      y: e.clientY - startPos.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleZoom = (increment) => {
    setZoomLevel((prev) => {
      const newZoom = Math.min(Math.max(prev + increment, 1), 3);

      // When zoom resets to 1 → remove drag offset
      if (newZoom === 1) {
        setPosition({ x: 0, y: 0 });
      }

      return newZoom;
    });
  };

  const handleReset = () => {
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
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
      <div className="relative select-none">
        <img
          src={imageUrl || defaultImage}
          alt="Zoom Preview"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          onMouseDown={handleMouseDown}
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${zoomLevel})`,
            cursor: zoomLevel > 1 ? (isDragging ? "grabbing" : "grab") : "default",
            transition: isDragging ? "none" : "transform 0.2s ease-out",
            width: "90vw",
            height: "90vh",
            objectFit: "contain",
          }}
        />

        {/* Close Button */}
        <button
          className="absolute top-4 right-4 text-white text-2xl bg-gray-600 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-700 transition"
          onClick={() => {
            handleReset();
            onClose();
          }}
        >
          &times;
        </button>

        {/* Controls */}
        <div className="md:absolute md:bottom-4 hidden md:left-1/2 md:transform md:-translate-x-1/2 md:flex md:space-x-4">
          <button
            onClick={() => handleZoom(0.2)}
            className="bg-white px-2 py-1 rounded shadow"
          >
            Zoom In +
          </button>

          <button
            onClick={() => handleZoom(-0.2)}
            className="bg-white px-2 py-1 rounded shadow"
          >
            Zoom Out -
          </button>

          <button
            onClick={handleReset}
            className="bg-white px-2 py-1 rounded shadow"
          >
            <GrPowerReset />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageZoomModal;
