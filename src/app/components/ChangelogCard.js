// app/changelog/page.tsx
"use client"
import { changelogData } from '../constants/Data';
import { useRouter } from 'next/navigation';

export default function Changelog() {
    const router = useRouter()
    return (
        <div className="min-h-screen bg-bme_white">
            <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center">
                {/* Header */}
                <div className=" flex justify-center items-center gap-6 text-center mb-6">
                    <div className="hidden md:block" onClick={() => router.push('/')}>
                        <img
                            src={'/assets/images/logo-crop.png'}
                            alt="Logo"
                            className="w-auto transition-all duration-300 ease-in-out h-[90px] dark:border dark:rounded-xl" />
                    </div>
                    {/* Divider line - only visible on larger screens */}
                    <div className="hidden md:block h-32 w-px bg-gradient-to-b from-transparent via-blue-500 to-transparent"></div>
                    <div>
                        <h1 className="text-xl text-left font-bold text-gray-900 dark:text-white mb-">Release note</h1>
                        {/* <p className="text-gray-600 dark:text-white text-sm">
                            Version history following <a href="https://semver.org" className="text-bme_blue hover:underline font-medium text-sm">Semantic Versioning</a>
                        </p> */}

                    </div>
                </div>

                {/* Changelog entries */}
                <div className="space-y-8">
                    {changelogData.map((release, index) => (
                        <div key={index} className="bg-bme_white dark:bg-bme_grey rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            {/* Version header */}
                            <div className={`px-6 py-4 dark:text-white border-b ${index === 0
                                ? 'bg-yellow-50 text-yellow-800' // Highlight latest version
                                : 'bg-gray-50 text-gray-500'     // Muted color for older versions
                                }`}>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`inline-flex items-center justify-center h-8 px-3 rounded-full text-sm font-medium ${index === 0
                                                ? 'bg-yellow-100 text-yellow-800' // Highlight latest version
                                                : 'bg-gray-50 text-gray-500'     // Muted color for older versions
                                                }`}
                                        >
                                            v{release.version}
                                        </span>

                                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            Release {release.version}
                                        </h2>
                                    </div>
                                    <span className="text-sm text-gray-500 dark:text-white ">
                                        {release.date}
                                    </span>
                                </div>
                            </div>

                            {/* Changes container */}
                            <div className="divide-y divide-gray-200">
                                {/* MAJOR changes */}
                                {release.major && release.major.length > 0 && (
                                    <div className="p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="flex items-center justify-center w-8 h-8 bg-green-100 dark:bg-transparent dark:border rounded-lg text-green-600 dark:text-black">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Major changes</h3>
                                        </div>
                                        <ul className="space-y-3 ml-11">
                                            {release.major.map((item, i) => (
                                                <li key={`patch-${i}`} className="relative pl-6 text-gray-700 dark:text-white">
                                                    <span className="absolute left-0 top-1.5 flex items-center justify-center w-3 h-3">
                                                        <span className="absolute w-full h-full bg-green-200 rounded-full"></span>
                                                        <span className="relative w-1.5 h-1.5 bg-green-600 rounded-full"></span>
                                                    </span>
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* MINOR changes */}
                                {release.minor && release.minor.length > 0 && (
                                    <div className="p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="flex items-center justify-center w-8 h-8 bg-green-100 dark:bg-transparent dark:border rounded-lg text-green-600">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Minor changes</h3>
                                        </div>
                                        <ul className="space-y-3 ml-11">
                                            {release.minor.map((item, i) => (
                                                <li key={`patch-${i}`} className="relative pl-6 text-gray-700 dark:text-white">
                                                    <span className="absolute left-0 top-1.5 flex items-center justify-center w-3 h-3">
                                                        <span className="absolute w-full h-full bg-green-200 rounded-full"></span>
                                                        <span className="relative w-1.5 h-1.5 bg-green-600 rounded-full"></span>
                                                    </span>
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* PATCH changes */}
                                {release.patch && release.patch.length > 0 && (
                                    <div className="p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="flex items-center justify-center w-8 h-8 bg-green-100 dark:bg-transparent dark:border rounded-lg text-green-600">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Patch Fixes</h3>
                                        </div>
                                        <ul className="space-y-3 ml-11">
                                            {release.patch.map((item, i) => (
                                                <li key={`patch-${i}`} className="relative pl-6 text-gray-700 dark:text-white">
                                                    <span className="absolute left-0 top-1.5 flex items-center justify-center w-3 h-3">
                                                        <span className="absolute w-full h-full bg-green-200 rounded-full"></span>
                                                        <span className="relative w-1.5 h-1.5 bg-green-600 rounded-full"></span>
                                                    </span>
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <button onClick={() => router.back()} className='custom-btn mt-4'>
                    Back
                </button>


            </div>
        </div>
    );
}