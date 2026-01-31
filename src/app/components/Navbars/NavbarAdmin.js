'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import { IoIosArrowDown, IoIosLogOut, IoIosSearch, IoMdMenu } from "react-icons/io";
import { IoBriefcase, IoChatbubbles, IoHome, IoNotifications, IoPerson } from "react-icons/io5";
import { usePathname, useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import Loader from "../Loader";
import { GoX } from "react-icons/go";
import Link from "next/link";
import apiClient from "@/app/utils/apiClient";
import { HiShoppingBag } from "react-icons/hi2";
import { ImSearch, ImSpinner8 } from "react-icons/im";
import NotificationsCompany from "@/app/admin-dashboard/admin-dashboard-components/NotificationsAdmin";

import { FaWhatsapp } from 'react-icons/fa';
import GetAppBanner from "../Banners/GetAppBanner";
import UserProfileImage from "../UI/UserProfileImage";

const NavbarAdmin = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState("");
  const router = useRouter();
  const { user, setUser, logout, loading, profileUpdated, setProfileUpdated, setProductSearchQuery } = useContext(AuthContext);
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const user_id = user?.user_id;
  const [isVisible, setIsVisible] = useState(false);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [profile, setProfile] = useState([])

  const [imageUrl, setImageUrl] = useState();
  const [loading2, setLoading] = useState(false)

  const setDefaultImage = (user_type, gender, fileKey) => {
    if (fileKey) {
      return "/assets/images/bg-white.jpeg";
    }
    if (user_type === "company") {
      return "/assets/images/company-defaultImage.jpg";
    } else if (user_type === "users" && gender === "Male") {
      return "/assets/images/male-defaultImage.jpg";
    } else if (user_type === "users" && gender === "Female") {
      return "/assets/images/female-defaultImage.jpg";
    } else {
      return "/assets/images/male-defaultImage.jpg";
    }
  };

  const fetchProfile = async (userId) => {
    setLoading(true)
    setProfileUpdated(false)
    setImageUrl('')
    try {
      const response = await apiClient.post("/getUserDetails", {
        command: "getUserDetails",
        user_id: userId,
      });
      if (response.data.status === "success") {
        const profileData = response.data.status_message;
        setProfile(profileData);

        if (profileData.fileKey) {
          const imgResponse = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: profileData.fileKey,
          });
          const imgUrlData = await imgResponse.data;
          setImageUrl(imgUrlData);
        }
      } else {
        console.error("API Error:", response.data.status_message);
      }
    } catch (error) {
      console.error("Error fetching profile", error);
    } finally {
      setLoading(false)
    }
  };

  useEffect(() => {
    fetchProfile(user_id);
  }, [profileUpdated, user_id])

  // Search functionality
  const inputRef = useRef(null);
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e) => {
    const searchTerm = searchInput.trim();
    setProductSearchQuery(searchTerm);
    router.push(`/admin-dashboard/product`);
    setTimeout(() => {
      e.target.value = '';
      inputRef.current?.blur(); // Removes focus from the input
    }, 3000);
  };


  useEffect(() => {
    const fetchUnreadCount = async () => {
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

    if (user) {
      fetchUnreadCount();
    }
  }, [notificationModalOpen, isOpen, activeDropdown, user]);

  // scroll effects
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showSecondaryNav, setShowSecondaryNav] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Only trigger if scrolled more than 5 pixels to prevent jitter
      if (Math.abs(currentScrollY - lastScrollY) > 5) {
        if (currentScrollY > lastScrollY && currentScrollY > 50) {
          // Scrolling down
          setShowSecondaryNav(false);
        } else if (currentScrollY < lastScrollY) {
          // Scrolling up
          setShowSecondaryNav(true);
        }
      }

      setLastScrollY(currentScrollY);

      // Keep your existing scroll effects
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }

      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const secondNavClass = `
  bg-bme_blue w-full  fixed top-[98px] md:top-[60px] z-40 p-0
  left-1/2 transform -translate-x-1/2 
  transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
  ${!scrolled
      ? "translate-y-0 opacity-100 pointer-events-auto"
      : showSecondaryNav
        ? "translate-y-0 opacity-100 pointer-events-auto"
        : "-translate-y-[100%] opacity-0 pointer-events-none"
    }
`;

  // ends heer

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown("");
        setIsOpen(false);
        setNotificationModalOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDropdownClick = (dropdown) => {
    setActiveDropdown(activeDropdown === dropdown ? "" : dropdown);
  };

  const handleItemClick = () => {
    setIsOpen(false);
    setActiveDropdown("");
    setNotificationModalOpen(false);
  };

  const isActive = (path) => {
    const pathname = usePathname();
    return pathname.startsWith(path);
  };

  const handleLogout = async () => {
  const confirmLogout = window.confirm("Are you sure you want to Signout?");

  if (confirmLogout) {
    // 🔥 notify all tabs
    localStorage.setItem("logout-event", Date.now().toString());

    logout();
  }
};


  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <GetAppBanner />

      <div className="bg-bme_white shadow-md fixed w-full z-50">
        {/* First Row - Blue Background */}
        <div className="bg-bme_white fixed  top-11 md:top-0 z-50 w-full">
          <div className="max-w-bme bg-bme_white  mx-auto flex justify-between items-center px-2 md:px-4">
            {/* Logo */}

            <div className="flex justify-between items-center ">
              <Link href="/admin-dashboard" >
                <img
                  src={'/assets/images/logoFinal.png'}
                  alt="Logo"
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-auto transition-all duration-300 ease-in-out h-[40px] md:h-[55px] dark:border dark:rounded-xl" />
              </Link>
              <div className={`border-r border-gray-300  mx-1 md:mx-3 h-[60px]`}></div>
              <div className=" relative flex  justify-center items-center ">

                <img
                  src={`/assets/images/app_download.jpg`}
                  alt="logo"
                  className="max-w-72 mx-auto hidden md:block dark:border dark:rounded-xl"
                />

                <img
                  src={`/assets/images/app-download-small.jpeg`}
                  alt="logo"
                  className="max-w-20 mx-auto sm:hidden dark:border dark:rounded-xl"
                />

                {/* link for play store */}
                <a href='https://play.google.com/store/apps/details?id=com.bmebharat.newapp&hl=en' target='_blank' >
                  <div className="absolute top-0 left-0  w-[50%] h-full">
                  </div>
                </a>

                {/* link for app store */}
                <a href='https://apps.apple.com/in/app/bme-bharat/id6739932413' target='_blank' >
                  <div className="absolute top-0 right-0 w-[50%] h-full">
                  </div>
                </a>

              </div>
            </div>

            {/* Right Side - Menu Button and Profile */}
            <div className="flex items-center justify-center space-x-1 md:space-x-4" ref={dropdownRef}>

              {/* whatsapp Button */}

              <a
                href="https://wa.me/+918310491223"
                target="_blank"
                rel="noopener noreferrer"
                className=" transition-all hidden md:block"
                style={{
                  animation: 'float 2s ease-in-out infinite'
                }}
              >
                <FaWhatsapp className="fill-green-500 w-8 h-8 hover:fill-green-600 " />
                <style jsx global>{`
      @keyframes float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-3px); }
      }
    `}</style>
              </a>


              {/* Notification Button */}


              <button
                onClick={() => {
                  setNotificationModalOpen(!notificationModalOpen);
                  setActiveDropdown("");
                }}
                className="relative p-1 rounded-full hover:bg-bme_grey"
              >
                <IoNotifications className="w-7 h-7 fill-bme_blue dark:fill-white" />
                {unreadCount > 0 && (
                  <div className="absolute top-0 right-0 text-xs text-white bg-red-500 rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount}
                  </div>
                )}
              </button>


              {/* Mobile Menu Button */}
              <button
                onClick={() => {
                  setIsOpen(!isOpen);
                  setActiveDropdown("");
                }}
                className="lg:hidden text-white p-1"
              >
                {isOpen ? (
                  <GoX className="h-7 w-7" />
                ) : (
                  <IoMdMenu className="h-7 w-7" />
                )}
              </button>

              <div className="relative" >
                <button
                  onClick={() => {
                    handleDropdownClick("profile")
                    setNotificationModalOpen(false)
                    
                  }}
                  
                  className="flex items-center space-x-1 relative" // Added relative for positioning
                      disabled={loading2} // Disable button during loading
                >
                  <div className="relative">
                    {profile && (
                      <div className="flex justify-center items-center">
                        <UserProfileImage
                          fileKey={profile?.fileKey}
                          imageUrl={imageUrl}
                          name={profile?.first_name}
                          size={35}
                          fontSize={20}
                        />
                      </div>
                    )}
                    {/* Loading spinner - centered in the image area */}
                    {loading2 && (
                      <div className="absolute left-0 top-0 flex items-center justify-center w-9 h-9">
                        <ImSpinner8 className="w-5 h-5 text-text_grey animate-spin " />
                      </div>
                    )}

                  </div>
                  {/* Arrow icon - always visible */}
                  <IoIosArrowDown className={`w-4 h-4  transition-transform ${activeDropdown === "profile" ? "rotate-180" : ""
                    }`} />
                </button>


                {/* Profile Dropdown */}

                {activeDropdown === "profile" && (
                  <div className="absolute right-0 mt-4 w-48 bg-bme_white rounded-md shadow-lg py-1 z-50 " >
                    <Link
                      href="/admin-dashboard/profile"
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      Profile
                    </Link>
                    <Link
                      href={`/admin-dashboard/profile/blacklist/${user_id}`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      Blocked accounts
                    </Link>

                    <Link
                      href={`/admin-dashboard/jobs/job-applications-admin`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      All job applications
                    </Link>


                    <Link
                      href={`/admin-dashboard/blog`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      FAQ
                    </Link>

                    <Link
                      href={`/admin-dashboard/send-notification`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      Send notification
                    </Link>

                    <Link
                      href={`/admin-dashboard/app-version`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      Update app-version
                    </Link>
                    <Link
                      href={`/admin-dashboard/advertisements/ads`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      Advertisements
                    </Link>

                    <Link
                      href={`/admin-dashboard/banners/banner`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      Banners
                    </Link>

                    <Link
                      href={`/admin-dashboard/forums/my-forum-list/${user_id}`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      My posts
                    </Link>

                    <Link
                      href={`/admin-dashboard/resources/my-resource-list/${user_id}`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      My resources
                    </Link>

                    <Link
                      href={`/admin-dashboard//transaction-list`}
                      className="block px-4 py-2 text-text_grey hover:bg-bme_grey"
                      onClick={handleItemClick}
                    >
                      Transaction list
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-red-600 font-semibold hover:bg-bme_grey "
                    >
                      Sign out
                    </button>
                  </div>
                )}


              </div>
            </div>
          </div>
        </div>

        {/* Second Row - Navigation Links */}
        <div className={secondNavClass}>
          <div className=" flex justify-between items-center px-2.5">
            <div className="hidden lg:flex justify-start ">

              {/* Home */}
              <Link
                href="/admin-dashboard"
                className={`px-4 py-1  transition duration-150 ease-in-out text-white hover:bg-bme_white/20`}
              >
                Home
              </Link>

              {/* About */}
              <Link
                href="/admin-dashboard/about"
                className={`px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/about") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                About
              </Link>

              {/* Jobs Dropdown */}
              <div className="relative group">
                <button className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/jobs") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}>
                  Jobs <IoIosArrowDown
                    className={`ml-1  ${isActive("/admin-dashboard/jobs")
                      ? "fill-white dark:fill-bme_blue"
                      : "fill-white"
                      }`} />
                </button>
                <div className="absolute hidden group-hover:block w-48 bg-bme_white border  rounded shadow-lg z-50">
                  <Link href="/admin-dashboard/jobs?reset=true" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Latest jobs</Link>
                  <Link href="/admin-dashboard/jobs/job-applications-admin" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>All job applications</Link>
                  <Link href={`/admin-dashboard/jobs/admin-posted-jobs/${user_id}`} className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Admin posted jobs</Link>
                  <Link href={`/admin-dashboard/job-seekers`} className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Job seekers</Link>
                </div>
              </div>



              {/* Companies Dropdown */}

              <Link
                href="/admin-dashboard/company?reset=true"
                className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/company") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Companies
              </Link>


              {/* Products Dropdown */}



              <div className="relative group">
                <button className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/product") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}>
                  Products <IoIosArrowDown
                    className={`ml-1  ${isActive("/admin-dashboard/product")
                      ? "fill-white dark:fill-bme_blue"
                      : "fill-white"
                      }`} />
                </button>
                <div className="absolute hidden group-hover:block w-48 bg-bme_white border  rounded shadow-lg z-50">
                  <Link href="/admin-dashboard/product?reset=true" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Products</Link>
                  <Link href="/admin-dashboard/product/post" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Add product</Link>
                </div>
              </div>


              {/* Forum Dropdown */}
              <div className="relative group">
                <button className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/forums") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}>
                  Forum <IoIosArrowDown
                    className={`ml-1  ${isActive("/admin-dashboard/forums")
                      ? "fill-white dark:fill-bme_blue"
                      : "fill-white"
                      }`} />
                </button>
                <div className="absolute hidden group-hover:block w-48 bg-bme_white border  rounded shadow-lg z-50">
                  <Link href="/admin-dashboard/forums" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Posts</Link>
                  <Link href={`/admin-dashboard/forums/my-forum-list/${user_id}`} className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>My posts</Link>
                  <Link href="/admin-dashboard/forums/post" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Share a post</Link>
                </div>
              </div>

              {/* Resources Dropdown */}
              <div className="relative group">
                <button className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/resources") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}>
                  Resources <IoIosArrowDown
                    className={`ml-1  ${isActive("/admin-dashboard/resources")
                      ? "fill-white dark:fill-bme_blue"
                      : "fill-white"
                      }`}
                  />
                </button>
                <div className="absolute hidden group-hover:block w-48 bg-bme_white border  rounded shadow-lg z-50">
                  <Link href="/admin-dashboard/resources" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Resources</Link>
                  <Link href={`/admin-dashboard/resources/my-resource-list/${user_id}`} className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>My resources</Link>
                  <Link href="/admin-dashboard/resources/post" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Post a resource</Link>
                </div>
              </div>


              {/* Services Dropdown */}
              <div className="relative group">
                <button className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/service") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}>
                  Services <IoIosArrowDown
                    className={`ml-1  ${isActive("/admin-dashboard/service")
                      ? "fill-white dark:fill-bme_blue"
                      : "fill-white"
                      }`} />
                </button>
                <div className="absolute hidden group-hover:block w-48 bg-bme_white border  rounded shadow-lg z-50">
                  <Link href="/admin-dashboard/service?reset=true" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Services</Link>
                  <Link href={`/admin-dashboard/service/post`} className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Add service</Link>
                </div>
              </div>

              {/* Events */}
              <Link
                href="/admin-dashboard/events"
                className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/events") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Events
              </Link>



              {/* Events Dropdown */}

              <Link
                href="/admin-dashboard/users?reset=true"
                className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/users") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Users
              </Link>


              {/* Administrator Dropdown */}
              <div className="relative group">
                <button className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/administrator") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}>
                  Administrator <IoIosArrowDown
                    className={`ml-1  ${isActive("/admin-dashboard/administrator")
                      ? "fill-white dark:fill-bme_blue"
                      : "fill-white"
                      }`} />
                </button>
                <div className="absolute hidden group-hover:block w-48 bg-bme_white border  rounded shadow-lg z-50">
                  <Link href="/admin-dashboard/administrator/create-user" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Create user</Link>
                  <Link href="/admin-dashboard/administrator/create-company" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Create company</Link>
                  <Link href="/admin-dashboard/product/post" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Create product</Link>
                  <Link href="/admin-dashboard/administrator/create-job-post" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Create job</Link>
                  <Link href="/admin-dashboard/events/post" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Create an event</Link>
                  <Link href={`/admin-dashboard/service/post`} className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Add service</Link>
                </div>
              </div>

              {/* Policies Dropdown */}
              <div className="relative group">
                <button className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/admin-dashboard/guidelines") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}>
                  Policies <IoIosArrowDown
                    className={`ml-1  ${isActive("/admin-dashboard/guidelines")
                      ? "fill-white dark:fill-bme_blue"
                      : "fill-white"
                      }`} />
                </button>
                <div className="absolute hidden group-hover:block w-48 bg-bme_white border  rounded shadow-lg z-50">
                  <Link href="/admin-dashboard/guidelines/privacypolicy" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Privacy policy</Link>
                  <Link href="/admin-dashboard/guidelines/cancellation" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Cancellation policy</Link>
                  <Link href="/admin-dashboard/guidelines/legalpolicy" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Legal policy</Link>
                  <Link href="/admin-dashboard/guidelines/termsandconditions" className="block px-4 py-2 hover:bg-bme_grey" onClick={handleItemClick}>Terms & Conditions</Link>
                </div>
              </div>



            </div>

            <div className="mr-5">
              <div className="flex items-center justify-start border-white text-white focus-within:border-blue-100 transition-colors duration-200 border-b-2">
                <input
                  type="text"
                  id="searchInput"
                    autoComplete="off"
                  ref={inputRef}
                  placeholder="Search"
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => { e.key === 'Enter' && handleSearch(e) }}
                  className="bg-transparent outline-none placeholder-white placeholder:font-semibold text-white font-bold px-1 w-32 sm:w-24"
                />

                <button onClick={() => {
                  if (inputRef.current) {
                    const fakeEvent = {
                      target: inputRef.current,
                    };
                    handleSearch(fakeEvent);
                  }
                }}
                >
                  <ImSearch className="fill-white w-4 h-4 ml-1 font-bold" />
                </button>
              </div>

            </div>


          </div>
        </div>


        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden bg-bme_white shadow-lg max-h-[80vh] overflow-y-auto" ref={dropdownRef}>
            <div className="px-4 py-2 space-y-1 mt-36 w-[50%] mx-auto">
              {/* Home */}
              <Link
                href="/admin-dashboard"
                className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white text-center"
                onClick={handleItemClick}
              >
                Home
              </Link>

              {/* About */}
              <Link
                href="/admin-dashboard/about"
                className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white text-center"
                onClick={handleItemClick}
              >
                About
              </Link>

              {/* Jobs Dropdown */}
              <div className="relative">
                <button
                  onClick={() => handleDropdownClick("jobs")}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span>Jobs</span>
                  <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "jobs" ? "rotate-180" : ""}`} />
                </button>
                {activeDropdown === "jobs" && (
                  <div className="">
                    <Link
                      href="/admin-dashboard/jobs?reset=true"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Latest jobs
                    </Link>
                    <Link
                      href={`/admin-dashboard/jobs/admin-posted-jobs/${user_id}`}
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Admin posted jobs
                    </Link>
                    <Link
                      href={`/admin-dashboard/jobs/job-applications-admin`}
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      All job applications
                    </Link>
                    <Link
                      href="/admin-dashboard/job-seekers?reset=true"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Job seekers
                    </Link>
                  </div>
                )}
              </div>

              {/* Companies */}
              <Link
                href="/admin-dashboard/company"
                className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white text-center"
                onClick={handleItemClick}
              >
                Companies
              </Link>

              {/* Products Dropdown */}
              <div className="relative">
                <button
                  onClick={() => handleDropdownClick("products")}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span>Products</span>
                  <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "products" ? "rotate-180" : ""}`} />
                </button>
                {activeDropdown === "products" && (
                  <div className="">
                    <Link
                      href="/admin-dashboard/product?reset=true"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Products
                    </Link>
                    <Link
                      href="/admin-dashboard/product/post"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Add product
                    </Link>
                  </div>
                )}
              </div>

              {/* Forum Dropdown */}
              <div className="relative">
                <button
                  onClick={() => handleDropdownClick("forums")}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span>Forum</span>
                  <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "forums" ? "rotate-180" : ""}`} />
                </button>
                {activeDropdown === "forums" && (
                  <div className="">
                    <Link
                      href="/admin-dashboard/forums"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Posts
                    </Link>
                    <Link
                      href={`/admin-dashboard/forums/my-forum-list/${user_id}`}
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      My posts
                    </Link>
                    <Link
                      href="/admin-dashboard/forums/post"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Share a post
                    </Link>
                  </div>
                )}
              </div>

              {/* Resources Dropdown */}
              <div className="relative">
                <button
                  onClick={() => handleDropdownClick("resources")}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span>Resources</span>
                  <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "resources" ? "rotate-180" : ""}`} />
                </button>
                {activeDropdown === "resources" && (
                  <div className="">
                    <Link
                      href="/admin-dashboard/resources"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Resources
                    </Link>
                    <Link
                      href={`/admin-dashboard/resources/my-resource-list/${user_id}`}
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      My resources
                    </Link>
                    <Link
                      href="/admin-dashboard/resources/post"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Post a resource
                    </Link>
                  </div>
                )}
              </div>

              {/* Services Dropdown */}
              <div className="relative">
                <button
                  onClick={() => handleDropdownClick("services")}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span>Services</span>
                  <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "services" ? "rotate-180" : ""}`} />
                </button>
                {activeDropdown === "services" && (
                  <div className="">
                    <Link
                      href="/admin-dashboard/service?reset=true"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Services
                    </Link>
                    <Link
                      href="/admin-dashboard/service/post"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Add service
                    </Link>
                  </div>
                )}
              </div>

              {/* Events */}
              <Link
                href="/admin-dashboard/events"
                className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white text-center"
                onClick={handleItemClick}
              >
                Events
              </Link>

              {/* Users */}
              <Link
                href="/admin-dashboard/users?reset=true"
                className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white text-center"
                onClick={handleItemClick}
              >
                Users
              </Link>

              {/* Administrator Dropdown */}
              <div className="relative">
                <button
                  onClick={() => handleDropdownClick("administrator")}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span>Administrator</span>
                  <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "administrator" ? "rotate-180" : ""}`} />
                </button>
                {activeDropdown === "administrator" && (
                  <div className="">
                    <Link
                      href="/admin-dashboard/administrator/create-user"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Create user
                    </Link>
                    <Link
                      href="/admin-dashboard/administrator/create-company"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Create company
                    </Link>
                    <Link
                      href="/admin-dashboard/product/post"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Create product
                    </Link>
                    <Link
                      href="/admin-dashboard/administrator/create-job-post"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Create job
                    </Link>
                    <Link
                      href="/admin-dashboard/events/post"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Create an event
                    </Link>
                    <Link
                      href="/admin-dashboard/service/post"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Add service
                    </Link>
                  </div>
                )}
              </div>

              {/* Policies Dropdown */}
              <div className="relative">
                <button
                  onClick={() => handleDropdownClick("guidelines")}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span>Policies</span>
                  <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "guidelines" ? "rotate-180" : ""}`} />
                </button>
                {activeDropdown === "guidelines" && (
                  <div className="">
                    <Link
                      href="/admin-dashboard/guidelines/privacypolicy"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Privacy policy
                    </Link>
                    <Link
                      href="/admin-dashboard/guidelines/cancellation"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Cancellation policy
                    </Link>
                    <Link
                      href="/admin-dashboard/guidelines/legalpolicy"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Legal policy
                    </Link>
                    <Link
                      href="/admin-dashboard/guidelines/termsandconditions"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={handleItemClick}
                    >
                      Terms & Conditions
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-bme_white shadow-lg flex items-center justify-between px-6 py-3 sm:flex lg:hidden">
          <Link
            href="/admin-dashboard/jobs?reset=true"
            className={`flex flex-col items-center ${isActive("/admin-dashboard/jobs") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={handleItemClick}
          >
            <IoBriefcase className={`h-6 w-6 ${isActive("/admin-dashboard/jobs") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Jobs</span>
          </Link>

          <Link
            href="/admin-dashboard/forums"
            className={`flex flex-col items-center ${isActive("/admin-dashboard/forums") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={handleItemClick}
          >
            <IoChatbubbles className={`h-6 w-6 ${isActive("/admin-dashboard/forums") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Forum</span>
          </Link>

          <Link
            href="/admin-dashboard/product?reset=true"
            className={`flex flex-col items-center ${isActive("/admin-dashboard/product") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={handleItemClick}
          >
            <HiShoppingBag className={`h-6 w-6 ${isActive("/admin-dashboard/product") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Products</span>
          </Link>

          <Link
            href="/admin-dashboard/profile"
            className={`flex flex-col items-center ${isActive("/admin-dashboard/profile") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={handleItemClick}
          >
            <IoPerson className={`h-6 w-6 ${isActive("/admin-dashboard/profile") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Profile</span>
          </Link>
        </div>

        {notificationModalOpen && (
          <div ref={dropdownRef}>
            <NotificationsCompany setNotificationModalOpen={setNotificationModalOpen} />
          </div>
        )}
      </div>
      <div className="pt-[122px] md:pt-[90px] bg-[#f2f4f7]"></div>
    </>
  );
};

export default NavbarAdmin;