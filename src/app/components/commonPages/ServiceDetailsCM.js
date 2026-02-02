import React from "react";
import ShareOnly from "@/app/components/commonPages/ShareOnly";
import { FaShareSquare } from "react-icons/fa";

function ServiceDetailsCM() {
  return (
    <div className="h-[200px] flex items-center justify-between px-6 bg-white">
      
      {/* Center Text */}
      <div className="flex-1 text-center text-black text-[20px] font-medium">
        This is common service page to all dashboards
      </div>

      {/* Share Button */}
      <div className="relative group">
        <button className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition">
          <FaShareSquare className="text-gray-600" />
        </button>

        {/* Share Popup */}
        <div
          className="
            absolute right-0 top-full mt-2
            opacity-0 invisible
            group-hover:opacity-100 group-hover:visible
            transition-all duration-200
            bg-white p-2 rounded-lg shadow-lg
            z-10
          "
        >
          <ShareOnly />
        </div>
      </div>

    </div>
  );
}

export default ServiceDetailsCM;
