"use client";

import { useContext, useState, useEffect } from "react";
import { AuthContext } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import apiClient from "@/app/utils/apiClient";
import { MdOutlineDelete } from "react-icons/md";
import { IoIosLogOut, IoIosMenu, IoIosClose } from "react-icons/io";
import { RiShieldLine, RiFileTextLine, RiScalesLine, RiBookmarkLine, RiNotification3Line, RiMoonLine } from "react-icons/ri";
import PrivacyPolicy from "@/app/privacypolicy/PrivacyPolicy";
import Cancellation from "@/app/cancellation/Cancellation";
import Refunds from "@/app/termsandconditions/Refunds";
import Subscription from "@/app/legalpolicy/Subscription";
import NotificationsUser from "@/app/user-dashboard/user-dashboard-components/NotificationsUser";

export default function SettingsPage() {
  const router = useRouter();
  const { logout, user } = useContext(AuthContext);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeSection, setActiveSection] = useState("privacy");
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Fetch unread notifications count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (!user) return;
      
      try {
        const response = await apiClient.post('/getUnreadNotificationCount', {
          command: 'getUnreadNotificationCount',
          user_id: user.user_id
        });
        const data = response.data;

        if (data.statusCode === 200) {
          setUnreadCount(data.count);
        } else {
          console.error('Failed to fetch unread count');
        }
      } catch (error) {
        console.error('Error fetching unread notifications count:', error);
      }
    };

    fetchUnreadCount();
  }, [user, activeSection]);

  const handleLogoutUserSession = async () => {
    const session_id = localStorage.getItem('session_id')

    try {
      const res = await apiClient.post("/logoutUserSession", {
        command: "logoutUserSession",
        session_id: session_id
      })

      if (res.data.status === "success") {
        localStorage.removeItem("session_id")
      }
    } catch (error) {
      console.error("Error while handleLogoutUserSession")
    }
  }

 const handleLogout = async () => {
  const confirmLogout = window.confirm("Are you sure you want to Signout?");

  if (confirmLogout) {
    await handleLogoutUserSession();

    // 🔥 notify all tabs
    localStorage.setItem("logout-event", Date.now().toString());

    logout();
  }
};


  const handleDeleteAccount = () => {
    router.push('/user-dashboard/profile/delete_account')
  };

  // Sidebar menu items - Added Notifications with badge
  const menuItems = [
    { id: "privacy", label: "Privacy Policy", icon: RiShieldLine },
    { id: "cancellation", label: "Cancellation Policy", icon: RiFileTextLine },
    { id: "legal", label: "Legal Policy", icon: RiScalesLine },
    { id: "terms", label: "Terms & Conditions", icon: RiBookmarkLine },
    { 
      id: "notifications", 
      label: "Notifications", 
      icon: RiNotification3Line,
      badge: unreadCount > 0 ? unreadCount : null
    },
    { id: "darkmode", label: "Dark Mode", icon: RiMoonLine },
    { id: "signout", label: "Sign Out", icon: IoIosLogOut },
    { id: "delete", label: "Delete Account", icon: MdOutlineDelete },
  ];

  // Content for each section
  const renderContent = () => {
    switch (activeSection) {
      case "privacy":
        return (
          <div className="w-full [&_*]:shadow-none">
            <div className="w-full">
              <PrivacyPolicy />
            </div>
          </div>
        );
      
      case "cancellation":
        return (
          <div className="w-full [&_*]:shadow-none">
            <div className="w-full">
              <Cancellation />
            </div>
          </div>
        );
      
      case "legal":
        return (
          <div className="w-full [&_*]:shadow-none">
            <div className="w-full">
              <Subscription />
            </div>
          </div>
        );
      
      case "terms":
        return (
          <div className="w-full [&_*]:shadow-none">
            <div className="w-full">
              <Refunds />
            </div>
          </div>
        );

      case "notifications":
        return (
    <div className="w-full">
      <div className="w-full">
        {/* Notifications Header with Toggle */}
        {/* <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Your Notifications
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {notificationsEnabled ? 'Notifications are enabled' : 'Notifications are disabled'}
              </p>
            </div>
            
             
            <div className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-900 rounded-lg px-4 py-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {notificationsEnabled ? 'On' : 'Off'}
              </span>
              <button
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`
                  relative inline-flex h-6 w-12 items-center rounded-full transition-colors duration-200 ease-in-out
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                  ${notificationsEnabled ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ease-in-out
                    ${notificationsEnabled ? 'translate-x-7' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>
          </div>
        </div> */}
        
        {/* Coming Soon Message */}
        <div className="mt-12">
          <div className=" p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
              <RiNotification3Line className="w-8 h-8 text-blue-600 dark:text-blue-300" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Notifications Feature Coming Soon
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4 max-w-md mx-auto">
              We're working hard to bring you enhanced notification management with more customization options.
            </p>
          </div>
        </div>
        
        {/* Existing notifications content (hidden for now) */}
        {false && (
          <div className="-mt-24">
            <NotificationsUser 
              setNotificationModalOpen={() => {}} 
              onNotificationRead={() => {
                setUnreadCount(prev => Math.max(0, prev - 1));
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
      case "darkmode":
       return (
    <div className="w-full [&_*]:shadow-none mt-6">
      <div className="w-full">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
          
          
          {/* Coming Soon Message */}
          <div className="p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full mb-4">
              <RiMoonLine className="w-8 h-8 text-purple-600 dark:text-purple-300" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Dark Mode Feature Coming Soon
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4 max-w-md mx-auto">
              We're building a complete dark mode experience with automatic theme switching and per-appearance preferences.
            </p>
          </div>
          
          {/* Future dark mode toggle (commented out for now) */}
          {false && (
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Dark Mode</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Switch to dark theme</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-700">
                  {/* Toggle switch would go here */}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
      
      case "signout":
        return (
          <div className="mt-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Sign Out</h2>
            <div className="space-y-4">
              <p className="text-gray-600 dark:text-gray-300">Ready to leave? You can always sign back in later.</p>
              <button
                onClick={handleLogout}
                className="px-6 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors duration-200 font-semibold flex items-center gap-2"
              >
                <IoIosLogOut />
                Sign Out
              </button>
            </div>
          </div>
        );
      
        case "delete":
  return (
    <div className="w-full mt-6">
      <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-6">
        Delete Account
      </h2>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Permanent Account Deletion
        </h3>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          Once you delete your account, there is no going back. This action will permanently:
        </p>

        {/* List */}
        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 mt-3 space-y-1 ml-3">
          <li>Delete all your personal information</li>
          <li>Remove your profile & app data</li>
          <li>Cancel your subscriptions</li>
          <li>Delete transaction history</li>
        </ul>

        {/* Warning Box */}
        <div className=" text-red-700 p-4 mt-6 flex items-start gap-2">
          ⚠️ 
          <span>
            This action cannot be undone. Proceed only if you are sure.
          </span>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-4 mt-6">
          <button
            onClick={() => setActiveSection("privacy")}
            className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition font-semibold"
          >
            Cancel
          </button>

          <button
            onClick={handleDeleteAccount}
            disabled={isDeleting}
            className="px-6 py-2 border border-red-400 text-red-600 dark:text-red-400 rounded-md 
                       hover:bg-red-50 dark:hover:bg-red-900/20 transition font-semibold 
                       flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MdOutlineDelete />
            {isDeleting ? "Processing..." : "Delete My Account Permanently"}
          </button>
        </div>
      </div>
    </div>
  );

      
      default:
        return (
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Welcome to Settings & Policies</h2>
            <p className="text-gray-600 dark:text-gray-300">Select an option from the sidebar to view details.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Mobile Header */}
      <div className="lg:hidden bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg bg-white dark:bg-gray-700 shadow-sm"
          >
            {isMobileMenuOpen ? (
              <IoIosClose className="w-6 h-6" />
            ) : (
              <IoIosMenu className="w-6 h-6" />
            )}
          </button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Settings & Policies
          </h1>
          <div className="w-10"></div> {/* Spacer for balance */}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row">
        {/* Sidebar - Mobile & Desktop */}
        <div className={`
          ${isMobileMenuOpen ? 'block' : 'hidden'} 
          lg:block lg:w-80 xl:w-96 
          bg-gray-50 dark:bg-gray-800 
          lg:min-h-screen 
          p-4 lg:p-6 
          border-r border-gray-200 dark:border-gray-700
          lg:sticky lg:top-0 lg:h-screen
          z-40 lg:z-auto
          overflow-y-auto
        `}>
          {/* Big Title - Hidden on mobile since it's in header */}
          <div className="mb-6 lg:mb-8 hidden lg:block">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Settings & Policies
            </h1>
          </div>
          
          {/* Menu Items */}
          <nav className="space-y-2">

  {/* Privacy Policy */}
  <button
    onClick={() => { setActiveSection("privacy"); setIsMobileMenuOpen(false); }}
    className={`w-full px-4 py-3 flex items-center gap-3 rounded-lg 
      ${activeSection === "privacy"
        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-300"
        : "border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
      }`}
  >
    <RiShieldLine className="text-lg" />
    Privacy Policy
  </button>

  {/* Cancellation Policy */}
  <button
    onClick={() => { setActiveSection("cancellation"); setIsMobileMenuOpen(false); }}
    className={`w-full px-4 py-3 flex items-center gap-3 rounded-lg 
      ${activeSection === "cancellation"
        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-300"
        : "border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
      }`}
  >
    <RiFileTextLine className="text-lg" />
    Cancellation Policy
  </button>

  {/* Legal */}
  <button
    onClick={() => { setActiveSection("legal"); setIsMobileMenuOpen(false); }}
    className={`w-full px-4 py-3 flex items-center gap-3 rounded-lg 
      ${activeSection === "legal"
        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-300"
        : "border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
      }`}
  >
    <RiScalesLine className="text-lg" />
    Legal Policy
  </button>

  {/* Terms */}
  <button
    onClick={() => { setActiveSection("terms"); setIsMobileMenuOpen(false); }}
    className={`w-full px-4 py-3 flex items-center gap-3 rounded-lg 
      ${activeSection === "terms"
        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-300"
        : "border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
      }`}
  >
    <RiBookmarkLine className="text-lg" />
    Terms & Conditions
  </button>

  {/* Notifications */}
  <button
    onClick={() => { setActiveSection("notifications"); setIsMobileMenuOpen(false); }}
    className={`w-full px-4 py-3 flex items-center gap-3 rounded-lg 
      ${activeSection === "notifications"
        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-300"
        : "border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
      }`}
  >
    <RiNotification3Line className="text-lg" />
    Notifications
  </button>

  {/* Dark Mode */}
  <button
    onClick={() => { setActiveSection("darkmode"); setIsMobileMenuOpen(false); }}
    className={`w-full px-4 py-3 flex items-center gap-3 rounded-lg 
      ${activeSection === "darkmode"
        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-300"
        : "border border-gray-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
      }`}
  >
    <RiMoonLine className="text-lg" />
    Dark Mode
  </button>

  {/* --- FIXED SIGN OUT BUTTON --- */}
  <button
    onClick={handleLogout}
    className="w-full px-4 py-3 flex items-center gap-3 rounded-lg 
      border border-gray-200 text-blue-600 dark:text-blue-400 
      hover:bg-blue-50 dark:hover:bg-gray-700"
  >
    <IoIosLogOut className="text-lg" />
    Sign Out
  </button>

  {/* --- FIXED DELETE ACCOUNT BUTTON --- */}
  <button
    onClick={() => { setActiveSection("delete"); setIsMobileMenuOpen(false); }}
    className="w-full px-4 py-3 flex items-center gap-3 rounded-lg 
      border border-gray-200 text-red-600 dark:text-red-400 
      hover:bg-red-50 dark:hover:bg-gray-700"
  >
    <MdOutlineDelete className="text-lg" />
    Delete Account
  </button>

</nav>

        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 p-4 lg:p-6 w-full min-h-screen">
          <div className="w-full max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}