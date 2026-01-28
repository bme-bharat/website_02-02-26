'use client';

import { useEffect } from 'react';
import { ExclamationTriangleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { HomeIcon } from 'lucide-react';

export default function DashboardError({ error, reset }) {
  useEffect(() => {
    console.error('Dashboard Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f5f5f5] p-6">
      <div className="w-full max-w-md bg-bme_white rounded-xl shadow-lg p-8 text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-black">
          <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
        </div>

        <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">Network Connection Error</h2>

        <p className="mt-2 text-gray-600 dark:text-gray-400">
          We couldn’t load this page’s data. Please check your internet connection and try again.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
          {/* <button
            onClick={() => reset()}
            href="https://bmebharat.com/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-bme_blue to-bme_blue text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 "
          >
            <ArrowPathIcon className="h-5 w-5" stroke="white" />
            Retry
          </button> */}

          <a
            href="https://bmebharat.com/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-bme_blue to-bme_blue text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 "
          >
            <ArrowPathIcon className="h-5 w-5" stroke="white" />
            Retry
          </a>

          <a
            href="https://bmebharat.com/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-bme_blue to-bme_blue text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 "
          >
            <HomeIcon className="h-5 w-5" stroke="white" />
            Home
          </a>
        </div>

        {process.env.NODE_ENV === 'development' && (
          <details className="mt-6 text-left text-sm text-gray-500 border-t pt-4">
            <summary className="cursor-pointer font-medium">Error details</summary>
            <pre className="mt-2 p-2 bg-gray-100 dark:bg-black rounded overflow-x-auto">
              {error.message}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}