import React from 'react';

const LogoutLoader = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      {/* Animation container */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 max-w-2xl w-full">
        {/* Logo placeholder - replace with your actual logo */}
        <div className="hidden md:block">
          <img
            src={'/assets/images/logo-crop.png'}
            alt="Logo"
            className="w-auto transition-all duration-300 ease-in-out h-[80px] md:h-[110px] dark:border dark:rounded-xl" />
        </div>

        {/* Divider line - only visible on larger screens */}
        <div className="hidden md:block h-32 w-px bg-gradient-to-b from-transparent via-blue-500 to-transparent -ml-4 mr-4"></div>

        {/* Loading content */}
        <div className="flex flex-col items-center md:items-start">
          <div className="relative">
            {/* Animated spinner */}
            <div className="w-10 h-10 border-4 border-blue-100 rounded-full"></div>
            <div className="absolute top-0 left-0 w-10 h-10 border-4 border-t-blue-600 border-r-blue-600 border-b-transparent border-l-transparent rounded-full animate-spin"></div>
          </div>

          {/* Text with typing animation */}
          <div className="mt-3 text-center md:text-left">
            <h2 className="text-2xl font-bold text-gray-800 mb-1">Signing Out</h2>
            <p className="text-gray-600 text-sm md:text-base max-w-md">
              Securely ending your session. You'll be redirected shortly...
            </p>
          </div>
        </div>
      </div>

      {/* Footer note */}
      <p className="mt-12 text-xs text-gray-400">
        © {new Date().getFullYear()} BME Bharat. All rights reserved.
      </p>
    </div>
  );
};

export default LogoutLoader;