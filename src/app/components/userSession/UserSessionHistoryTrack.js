// app/dashboard/sessions/page.tsx
'use client'

import apiClientAdmin from '@/app/utils/ApiClientAdmin';
import { format } from 'date-fns';
import { X } from 'lucide-react';
import Loader from '../Loader';
import { useEffect, useState } from 'react';
import LoaderButton from '../LoaderButton';

export default function UserSessionHistoryTrack({ setTrackHistoryModalOpen, user_id }) {
    const [sessionsData, setSessionData] = useState([])
    const [loading, setLoading] = useState(true)
    const fetchSessionData = async () => {
           console.log("first")
           console.log(user_id)
        try {
            const response = await apiClientAdmin.post("/getLoginHistoryAdmin", {
                command: "getLoginHistoryAdmin",
                user_id: user_id,
            });
                
            let data = []
            if (response.data.status === "success") {
             
             
                data = response.data.response || [];
            }
            setSessionData(data);
        } catch (error) {
            console.error("Error fetching company details:", error);
            setSessionData([]);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
  if (user_id) {
    fetchSessionData();
  } else {
    setLoading(false); // 🔥 IMPORTANT
  }
}, [user_id]);


    if (loading) return <LoaderButton />

    if (!loading && !sessionsData) {
        return <div>no session data found</div>
    }
    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Modal Header */}
                <div className="border-b dark:border-gray-800 p-5 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Session History</h2>
                    <button
                        onClick={() => setTrackHistoryModalOpen(false)}
                        className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 px-5 py-4">
                    <div className="space-y-4">      
                        {sessionsData?.map((session) => (
                            <div
                                key={`${session.createdAt}-${session.lastAccessedAt}`}

                                className={`
                                rounded-xl p-4 transition-all border
                                ${session.isActive
                                        ? 'border-green-500/30 bg-green-50/50 dark:bg-green-900/10 shadow-[0_0_15px_-3px_rgba(34,197,94,0.3)]'
                                        : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750'}
                                         `}
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold flex items-center gap-2">
                                            {session.isActive && (
                                                <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                                </span>
                                            )}
                                            {session.isActive ? 'ACTIVE NOW' : 'SESSION ENDED'}
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            {format(new Date(session.createdAt * 1000), 'MMM dd, yyyy')}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 text-xs rounded-full ${session.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'}`}>
                                        {session.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>

                                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">

                                        <div>
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Device</p>
                                            <p>
                                                {session?.deviceInfo?.os && session?.deviceInfo?.deviceName
                                                    ? `${session.deviceInfo.os} / ${session.deviceInfo.deviceName}`
                                                    : session?.deviceInfo?.os
                                                        ? session.deviceInfo.os
                                                        : session?.deviceInfo?.deviceName
                                                            ? session.deviceInfo.deviceName
                                                            : 'Unknown'}
                                            </p>

                                        </div>
                                        {session?.deviceInfo?.appVersion && (
                                            <div>
                                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">App version</p>
                                                <p className="">{session?.deviceInfo?.appVersion || '-'}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <div>
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Started</p>
                                            <p>{format(new Date(session.createdAt * 1000), 'hh:mm a')}</p>
                                        </div>
                                        {session && session.lastAccessedAt && session.createdAt != session.lastAccessedAt && (
                                            <div>
                                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Last Activity</p>
                                                <p >{session.createdAt === session.lastAccessedAt ? '-' : format(new Date(session.lastAccessedAt * 1000), 'hh:mm a')}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Summary Card */}
                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-800 border border-blue-100 dark:border-gray-700 rounded-xl">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Summary</h3>
                        <div className="flex gap-6">
                            <div className="flex items-center">
                                <div className="mr-2 w-3 h-3 bg-gray-400 rounded-full"></div>
                                <span className="text-sm">Total: {sessionsData?.length || '0'}</span>
                            </div>
                            <div className="flex items-center">
                                <div className="mr-2 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-sm">Active: {sessionsData?.filter(s => s.isActive)?.length}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="border-t dark:border-gray-800 px-5 py-3 dark:bg-gray-900/50">

                </div>
            </div>
        </div>
    );
}