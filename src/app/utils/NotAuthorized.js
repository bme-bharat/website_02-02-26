'use client';

import { useContext, useEffect } from 'react';
import { LockClosedIcon } from '@heroicons/react/24/outline';
import { AuthContext } from '@/app/context/AuthContext';
import Link from 'next/link';
import { RocketLaunchIcon, HomeIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function NotAuthorized() {
    const { user, isLoggingOut } = useContext(AuthContext);

    if (isLoggingOut) {
        return null
    }

    useEffect(() => {
        // Lock scroll
        
        return () => {
            // Restore scroll when component unmounts
            document.body.style.overflow = '';
        };
    }, []);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return (
            <div className="min-h-screen bg-bme_grey flex flex-col items-center justify-center p-6">

                {/* Main Access Denied Content */}
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 100 }}
                    className="w-full max-w-2xl bg-bme_white backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-white/20"
                >
                    <div className="p-8 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center justify-start gap-3"
                        >
                            <div className="flex items-center justify-start">
                                <Link href="/" >
                                    <img
                                        src={'/assets/images/logoFinal.png'}
                                        alt="Logo"
                                        onContextMenu={(e) => e.preventDefault()}
                                        className="w-auto transition-all duration-300 ease-in-out h-[30px] md:h-[40px] dark:border dark:rounded-xl"
                                    />
                                </Link>
                                <div className="border-r border-gray-300 mx-1 md:mx-3 h-[40px]"></div>
                                <div className="relative flex justify-center items-center">
                                    <img
                                        src={`/assets/images/app-download-small.jpeg`}
                                        alt="logo"
                                        className="max-w-20 mx-auto dark:border dark:rounded-xl"
                                    />
                                    {/* Play Store */}
                                    <a href="https://play.google.com/store/apps/details?id=com.bmebharat.newapp&hl=en" target="_blank" rel="noreferrer">
                                        <div className="absolute top-0 left-0 w-[50%] h-full"></div>
                                    </a>
                                    {/* App Store */}
                                    <a href="https://apps.apple.com/in/app/bme-bharat/id6739932413" target="_blank" rel="noreferrer">
                                        <div className="absolute top-0 right-0 w-[50%] h-full"></div>
                                    </a>
                                </div>
                            </div>
                        </motion.div>

                        <div className="border-b border-gray-300 mx-1 md:mx-3 mt-2 mb-7"></div>

                        <div className="inline-flex items-center justify-center relative">
                            <motion.div
                                animate={{
                                    rotate: [0, 15, -15, 0],
                                    scale: [1, 1.1, 1.1, 1]
                                }}
                                transition={{
                                    repeat: Infinity,
                                    repeatType: "reverse",
                                    duration: 2
                                }}
                                className="absolute -left-6 -top-6 text-9xl font-bold text-indigo-200/50"
                            >
                                4
                            </motion.div>
                            <motion.div
                                animate={{
                                    y: [0, -10, 0],
                                    scale: [1, 1.2, 1]
                                }}
                                transition={{
                                    repeat: Infinity,
                                    repeatType: "reverse",
                                    duration: 3
                                }}
                                className="text-9xl font-bold bg-gradient-to-r from-bme_blue to-bme_blue bg-clip-text text-transparent"
                            >
                                0
                            </motion.div>
                            <motion.div
                                animate={{
                                    rotate: [0, -15, 15, 0],
                                    scale: [1, 1.1, 1.1, 1]
                                }}
                                transition={{
                                    repeat: Infinity,
                                    repeatType: "reverse",
                                    duration: 2.5
                                }}
                                className="absolute -right-6 -top-6 text-9xl font-bold text-purple-200/50"
                            >
                                3
                            </motion.div>
                        </div>

                        <motion.h2
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="mt-6 text-3xl font-bold text-gray-800 dark:text-white flex gap-2 justify-center items-center"
                        >
                            <LockClosedIcon className='h-7 w-7 dark:fill-white' /> Access Denied
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="mt-4 text-lg text-gray-600 max-w-lg mx-auto dark:text-gray-300"
                        >
                            You do not have permission to access this page. Please return to the homepage.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 }}
                            className="mt-8 flex flex-col sm:flex-row justify-center gap-4"
                        >
                            <a
                                href="https://bmebharat.com/"
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-bme_blue to-bme_blue text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                                <HomeIcon className="h-5 w-5" stroke="white" />
                                Home
                            </a>

                            <a
                                href="https://bmebharat.com/login"
                                className="flex items-center justify-center gap-2 px-6 py-3 border from-bme_blue to-bme_blue rounded-lg hover:bg-indigo-50 transition-colors duration-300"
                            >
                                <RocketLaunchIcon className="h-5 w-5" />
                                Login
                            </a>
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        );
    } else {
        return null;
    }
}
