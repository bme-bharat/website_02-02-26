'use client'

import LoaderButton from '@/app/components/LoaderButton';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { formatDate } from '@/app/utils/formatDate';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useState, useCallback, useMemo } from 'react';

// Create a custom hook for notifications
const useNotifications = (userId) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllNotifications = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const response = await apiClient.post("/getUserNotifications", {
        command: 'getUserNotifications',
        user_id: userId
      });
   
      if (response.data && Array.isArray(response.data.data)) {
      
        const sortedNotifications = response.data.data.sort((a, b) => b.timestamp - a.timestamp);
        setNotifications(sortedNotifications);
      }
    } catch (err) {

      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchAllNotifications();
  }, [fetchAllNotifications]);

  const markAsRead = useCallback(async (notificationId) => {
    try {
      await apiClient.post('/updateReadStatus', {
        command: 'updateReadStatus',
        notification_id: notificationId
      });

      setNotifications(prev => 
        prev.map(notif => 
          notif.notification_id === notificationId 
            ? { ...notif, read: true } 
            : notif
        )
      );
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  }, []);

  return { notifications, loading, error, markAsRead, refetch: fetchAllNotifications };
};

const NotificationsCompany = ({ setNotificationModalOpen }) => {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const { notifications, loading, markAsRead } = useNotifications(user?.company_id);

  // Memoize the notification click handler
  const handleNotificationClick = useCallback(async (notification) => {
    if (!notification.read) {
      await markAsRead(notification.notification_id);
    }

    setNotificationModalOpen(false);

    // Navigation logic
    const routes = {
      'comment': `/company-dashboard/forums/${notification.forum_id}?comment_id=${notification.comment_id}`,
      'reaction': `/company-dashboard/forums/${notification.forum_id}?reaction_id=${notification.reaction_id}`,
      'forum_post': `/company-dashboard/forums/${notification.forum_id}`,
      'subscription_alert': `/company-dashboard/subscription`,
      'job_application': `/company-dashboard/jobs/my-jobs-applied/${notification.job_post_id}`,
      'service_enquiry': `/company-dashboard/service/my-service-enquiries/${notification.service_id}`,
      'contact_alert': (() => {
  if (notification.enquirer_user_type === 'company') {

    // 🔥 store selected company (same pattern used elsewhere)
    sessionStorage.setItem(
      "admin_selected_company",
      JSON.stringify({
        company_id: notification.enquirer_id,
        company_name: notification.enquirer_name || "",
      })
    );

    const slug = (notification.enquirer_name || "company")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-");

    return `/company-dashboard/company/${slug}`;
  }

  return `/company-dashboard/users/${notification.enquirer_id}`;
})(),

    };

    const route = routes[notification.notificationType];
    if (route) {
      router.push(route);
    }
  }, [markAsRead, setNotificationModalOpen, router]);

  // Memoize notification list to prevent unnecessary re-renders
  const notificationList = useMemo(() => {
    if (loading) {
      return (
        <div className="flex justify-center items-center">
          <LoaderButton />
        </div>
      );
    }

    if (notifications.length > 0) {
      return (
        <ul className="space-y-2 pl-0">
          {notifications.map((notification, index) => (
            <NotificationItem
              key={notification.notification_id || index}
              notification={notification}
              index={index}
              onClick={handleNotificationClick}
            />
          ))}
        </ul>
      );
    }

    return <p className="text-sm text-text_grey">You have no notifications at the moment.</p>;
  }, [notifications, loading, handleNotificationClick]);

  // Early return if no user
  if (!user || (Array.isArray(user) && user.length === 0)) {
    return null;
  }

  return (
    <div className="max-w-bme mx-auto relative">
      <div className="absolute top-28 right-5 max-w-[318px] w-full bg-bme_white border rounded-lg shadow-lg z-50">
        <div className="flex justify-between items-center bg-bme_blue text-white px-4 py-2">
          <h3 className="text-white font-semibold mb-0">Notifications</h3>
        </div>
        <div className="p-4 overflow-y-auto max-h-[300px]">
          {notificationList}
        </div>
      </div>
    </div>
  );
};

// Extract NotificationItem as a separate component for better performance
const NotificationItem = React.memo(({ notification, index, onClick }) => {
  return (
    <li
      className={`text-sm p-1 py-2 ${index === 0 ? "border-none" : "border-t"} border-gray-200 cursor-pointer flex items-start space-x-3`}
      onClick={() => onClick(notification)}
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
  );
});

NotificationItem.displayName = 'NotificationItem';

export default NotificationsCompany;