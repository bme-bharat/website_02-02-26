'use client'
import LoaderButton from '@/app/components/LoaderButton';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { formatDate } from '@/app/utils/formatDate';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useState } from 'react';

const NotificationsCompany = ({ setNotificationModalOpen }) => {
    const { user } = useContext(AuthContext);
    const router = useRouter();
    useEffect(() => {
        if (!user || (Array.isArray(user) && user?.length === 0)) {
            router.push('/');
        }
    }, [user, router]);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return null;
    }
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        const fetchAllNotifications = async () => {
            try {
                const response = await apiClient.post("/getUserNotifications", {
                    command: 'getUserNotifications',
                    user_id: user.user_id
                });

                if (response.data && Array.isArray(response.data.data)) {
                    const sortedNotifications = response.data.data.sort((a, b) => b.timestamp - a.timestamp);
                    setNotifications(sortedNotifications);
                }
            } catch (error) {
                console.error("Error fetching notifications:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllNotifications();
    }, [user.user_id]);

    const handleNotificationClick = async (notification) => {
        if (!notification.read) {
            try {
                const response = await apiClient.post(
                    '/updateReadStatus',
                    {
                        command: 'updateReadStatus',
                        notification_id: notification.notification_id
                    }
                );

                setNotifications((prevNotifications) =>
                    prevNotifications.map((notif) =>
                        notif.notification_id === notification.notification_id
                            ? { ...notif, read: true }
                            : notif
                    )
                );
            } catch (error) {
                console.error("Error marking notification as read:", error);
            }
        }

        setNotificationModalOpen(false);

        if (notification.notificationType === 'comment') {
            router.push(`/admin-dashboard/forums/${notification.forum_id}?comment_id=${notification.comment_id}`);
            window.scrollTo(0, document.body.scrollHeight);
        } else if (notification.notificationType === 'reaction') {
            router.push(`/admin-dashboard/forums/${notification.forum_id}?reaction_id=${notification.reaction_id}`);
        } else if (notification.notificationType === 'forum_post' || notification.notificationType === 'reaction') {
            router.push(`/admin-dashboard/forums/${notification.forum_id}`);
        } else if (notification.notificationType === 'contact_alert') {
            if (notification.enquirer_user_type === 'company') {
                router.push(`/admin-dashboard/company/${notification.enquirer_id}`);
            }
            router.push(`/admin-dashboard/users/${notification.enquirer_id}`);
        } else {
            router.push(`/admin-dashboard`);
        }
    };

    return (

        <div className="max-w-bme mx-auto relative">
            {/* Notification Panel aligned right inside the container */}
            <div className="absolute top-28 right-5 max-w-[318px] w-full bg-bme_white border rounded-lg shadow-lg z-50">
                <div className="flex justify-between items-center bg-bme_blue text-white px-4 py-2">
                    <h3 className="text-white font-semibold mb-0">Notifications</h3>
                </div>


                <div className="p-4 overflow-y-auto max-h-[300px]">
                    {loading ? (
                        <div className="flex justify-center items-center">
                            <LoaderButton />
                        </div>
                    ) : notifications?.length > 0 ? (
                        <ul className="space-y-2 pl-0">
                            {notifications.map((notification, index) => (
                                <li
                                    key={index}
                                    className={`text-sm p-1 py-2 ${index === 0 ? "border-none" : "border-t"} border-gray-200 cursor-pointer flex items-start space-x-3`}

                                    onClick={() => handleNotificationClick(notification)}
                                >
                                    {!notification.read && (
                                        <span className="w-2.5 h-2.5 rounded-full bg-green-500 mr-1 mt-1"></span>
                                    )}
                                    <div className="flex-1">
                                        <span className={notification.read ? 'text-text_grey' : 'text-text_grey font-semibold'}>
                                            {notification.message}
                                        </span>
                                        <div className={notification.read ? 'text-xs text-text_grey mt-3' : 'text-text_grey font-semibold text-xs mt-3'}>
                                            {formatDate(notification.timestamp)}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-text_grey">You have no notifications at the moment.</p>
                    )}
                </div>
            </div>
        </div>

    );
};

export default NotificationsCompany;
