'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import { IoIosArrowDown, IoMdMenu } from "react-icons/io";
import { IoBriefcase, IoChatbubbles, IoHome, IoNotifications, IoPerson } from "react-icons/io5";
import { usePathname, useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import Loader from "../Loader";
import { GoX } from "react-icons/go";
import Link from "next/link";
import apiClient from "@/app/utils/apiClient";
import { HiShoppingBag } from "react-icons/hi2";
import { ImSearch, ImSpinner8 } from "react-icons/im";
import NotificationsCompany from "@/app/company-dashboard/company-dashboard-components/NotificationsCompany";
import { FaWhatsapp } from "react-icons/fa6";
import GetAppBanner from "../Banners/GetAppBanner";
import UserProfileImage from "../UI/UserProfileImage";

const NavbarCompany = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState("");
  const router = useRouter();
  const { user, logout, loading, profileUpdated, setProfileUpdated, setProductSearchQuery } = useContext(AuthContext);
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }
  const user_id = user?.company_id;
  const [isVisible, setIsVisible] = useState(false);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [profile, setProfile] = useState([])

  const [imageUrl, setImageUrl] = useState();
  const [loading2, setLoading] = useState(false)



  const fetchProfile = async (userId) => {
    setLoading(true)
    setProfileUpdated(false)
    setImageUrl('')
    try {
      const response = await apiClient.post("/getCompanyDetails", {
        command: "getCompanyDetails",
        company_id: userId,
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
  }, [profileUpdated]);

  const inputRef = useRef(null);
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e) => {
    const searchTerm = searchInput.trim();
    setProductSearchQuery(searchTerm);
    router.push(`/company-dashboard/product`);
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
          user_id: user_id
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
  bg-bme_blue dark:bg-[#2c2c2e] 
  w-full md:max-w-[1155px] md:w-full fixed top-[98px] md:top-[60px] z-40 rounded-none md:rounded-md p-0
  left-1/2 transform -translate-x-1/2 
  transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
  ${!scrolled
      ? "translate-y-0 opacity-100 pointer-events-auto"
      : showSecondaryNav
        ? "translate-y-0 opacity-100 pointer-events-auto"
        : "-translate-y-[100%] opacity-0 pointer-events-none"
    }
`;


 // inside NavbarCompany component
useEffect(() => {
  if (isOpen) {
    // prevent background scrolling
    document.body.style.overflow = "hidden";
  } else {
    // restore scrolling
    document.body.style.overflow = "";
  }

  // cleanup in case component unmounts
  return () => {
    document.body.style.overflow = "";
  };
}, [isOpen]);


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
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      logout();
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
<>
  <GetAppBanner />
  <div className="bg-[#f2f4f7] dark:bg-[black] shadow-md fixed w-full z-50">
    {/* First Row - White Background */}
    <div className="bg-white dark:bg-black fixed top-11 md:top-0 z-50 w-full">
      <div className="max-w-bme bg-[#fff] dark:bg-black mx-auto flex justify-between items-center px-2 md:px-4">
        {/* Logo */}
        <div className="flex justify-between items-center ">
          <Link href="/company-dashboard" >
            <img
              src={'/assets/images/logoFinal.png'}
              alt="Logo"
              onContextMenu={(e) => e.preventDefault()}
              className="w-auto transition-all duration-300 ease-in-out h-[40px] md:h-[55px] dark:border dark:rounded-xl" />
          </Link>
          <div className={`border-r border-gray-300 mx-1 md:mx-3 h-[60px]`}></div>
          <div className="relative flex justify-center items-center ">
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
              <div className="absolute top-0 left-0 w-[50%] h-full">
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
            className="transition-all hidden md:block"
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
            className="relative p-1 rounded-full hover:bg-gray-200"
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
            className="lg:hidden text-gray-700 p-1"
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
              className="flex items-center space-x-1 relative"
              disabled={loading2}
            >
              {/* Profile image or fallback spinner */}
              <div className="relative">
                {profile && (
                  <div className="flex justify-center items-center">
                    <UserProfileImage
                      fileKey={profile?.fileKey}
                      imageUrl={imageUrl}
                      name={profile?.company_name}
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
              <IoIosArrowDown className={`w-4 h-4 transition-transform ${activeDropdown === "profile" ? "rotate-180" : ""}`} />
            </button>
            
            {/* Profile Dropdown */}
            {activeDropdown === "profile" && (
              <div className="absolute right-0 mt-2 w-48 bg-[#f2f4f7] dark:bg-[#1c1c1e] rounded-md shadow-lg py-1 z-50" >
                <Link
                  href="/company-dashboard/profile"
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e] "
                  onClick={handleItemClick}
                >
                  Profile
                </Link>
                <Link
                  href={`/company-dashboard/jobs/my-jobs/${user_id}`}
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  My jobs
                </Link>
                <Link
                  href={`/company-dashboard/job-seekers`}
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  Job seekers
                </Link>
                <Link
                  href={`/company-dashboard/forums/my-forum-list/${user_id}`}
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  My posts
                </Link>
                <Link
                  href={`/company-dashboard/resources/my-resource-list/${user_id}`}
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  My resources
                </Link>
                <Link
                  href={`/company-dashboard/service/my-service-list/${user_id}`}
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  My services
                </Link>
                <Link
                  href={`/company-dashboard/service/my-enquiry-list/${user_id}`}
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  My enquiries
                </Link>
                <Link
                  href={`/company-dashboard/profile/blacklist/${user_id}`}
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  Blocked accounts
                </Link>
                <Link
                  href="/company-dashboard/subscription"
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  Subscription
                </Link>
                <Link
                  href="/company-dashboard/subscription/mysubscriptions"
                  className="block px-4 py-2 text-text_grey hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
                  onClick={handleItemClick}
                >
                  My subscription
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-red-600 font-semibold hover:bg-gray-200 hover:dark:bg-[#2c2c2e]"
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
      <div className="max-w-bme flex mx-auto justify-end md:justify-between">
        <div className="hidden lg:flex justify-start">
          {/* Home */}
          <Link
            href="/company-dashboard"
            className={`px-4 py-1 transition duration-150 ease-in-out text-white hover:bg-white/20`}
          >
            Home
          </Link>

          {/* About */}
          <Link
            href="/company-dashboard/about"
            className={`px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/about") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}
          >
            About
          </Link>

          {/* Jobs Dropdown */}
          <div className="relative group">
            <button className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/jobs") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}>
              Jobs <IoIosArrowDown className={`ml-1 ${isActive("/company-dashboard/jobs") ? "fill-white dark:fill-bme_blue" : "fill-white"}`} />
            </button>
            <div className="absolute hidden group-hover:block w-48 bg-[#f2f4f7] dark:bg-black  border border-gray-200 rounded shadow-lg z-50">
              <Link href="/company-dashboard/jobs" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Latest jobs</Link>
              <Link href={`/company-dashboard/jobs/my-jobs/${user_id}`} className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>My jobs</Link>
              <Link href={`/company-dashboard/jobs/post`} className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Post a job</Link>
            </div>
          </div>

          {/* Companies Dropdown */}
          <Link
            href="/company-dashboard/company"
            className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/company") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}
          >
            Companies
          </Link>

          {/* Products Dropdown */}
          <div className="relative group">
            <button className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/product") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}>

              Products  <IoIosArrowDown className={`ml-1 ${isActive("/company-dashboard/product") ? "fill-white dark:fill-bme_blue" : "fill-white"}`} />
            </button>
            <div className="absolute hidden group-hover:block w-48 bg-[#f2f4f7] dark:bg-black  border border-gray-200 rounded shadow-lg z-50">
              <Link href="/company-dashboard/product" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Products</Link>
              <Link href={`/company-dashboard/product/my-product-list/${user_id}`} className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>My products</Link>
              <Link href="/company-dashboard/product/post" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Add product</Link>
            </div>
          </div>

          {/* Forum Dropdown */}
          <div className="relative group">
            <button className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/forums") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}>
              Forum <IoIosArrowDown className={`ml-1 ${isActive("/company-dashboard/forums") ? "fill-white dark:fill-bme_blue" : "fill-white"}`} />
            </button>
            <div className="absolute hidden group-hover:block w-48 bg-[#f2f4f7] dark:bg-black  border border-gray-200 rounded shadow-lg z-50">
              <Link href="/company-dashboard/forums" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Posts</Link>
              <Link href={`/company-dashboard/forums/my-forum-list/${user_id}`} className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>My posts</Link>
              <Link href="/company-dashboard/forums/post" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Share a post</Link>
            </div>
          </div>

          {/* Resources Dropdown */}
          <div className="relative group">
            <button className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/resources") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}>
              Resources <IoIosArrowDown className={`ml-1 ${isActive("/company-dashboard/resources") ? "fill-white dark:fill-bme_blue" : "fill-white"}`} />
            </button>
            <div className="absolute hidden group-hover:block w-48 bg-[#f2f4f7] dark:bg-black  border border-gray-200 rounded shadow-lg z-50">
              <Link href="/company-dashboard/resources" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Resources</Link>
              <Link href={`/company-dashboard/resources/my-resource-list/${user_id}`} className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>My resources</Link>
              <Link href="/company-dashboard/resources/post" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Post a resource</Link>
            </div>
          </div>

          {/* Services Dropdown */}
          <div className="relative group">
            <button className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/service") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}>
              Services <IoIosArrowDown className={`ml-1 ${isActive("/company-dashboard/service") ? "fill-white dark:fill-bme_blue" : "fill-white"}`} />
            </button>
            <div className="absolute hidden group-hover:block w-48 bg-[#f2f4f7] dark:bg-black  border border-gray-200 rounded shadow-lg z-50">
              <Link href="/company-dashboard/service" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Services</Link>
              <Link href={`/company-dashboard/service/my-service-list/${user_id}`} className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>My services</Link>
              <Link href={`/company-dashboard/service/my-enquiry-list/${user_id}`} className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>My enquiries</Link>
              <Link href={`/company-dashboard/service/post`} className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Add service</Link>
            </div>
          </div>

          {/* Events */}
          <Link
            href="/company-dashboard/events"
            className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/events") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}
          >
            Events
          </Link>

          {/* FAQ */}
          <Link
            href="/company-dashboard/blog"
            className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/blog") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}
          >
            FAQ
          </Link>

          {/* Policies Dropdown */}
          <div className="relative group">
            <button className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/company-dashboard/guidelines") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-white/20"}`}>
              Policies <IoIosArrowDown className={`ml-1 ${isActive("/company-dashboard/guidelines") ? "fill-white dark:fill-bme_blue" : "fill-white"}`} />
            </button>
            <div className="absolute hidden group-hover:block w-48 bg-[#f2f4f7] dark:bg-black  border border-gray-200 rounded shadow-lg z-50">
              <Link href="/company-dashboard/guidelines/privacypolicy" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Privacy policy</Link>
              <Link href="/company-dashboard/guidelines/cancellation" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Cancellation Policy</Link>
              <Link href="/company-dashboard/guidelines/legalpolicy" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Legal Policy</Link>
              <Link href="/company-dashboard/guidelines/termsandconditions" className="block px-4 py-2 hover:bg-gray-200 hover:dark:bg-[#2c2c2e]" onClick={handleItemClick}>Terms & Conditions</Link>
            </div>
          </div>
        </div>

        <div className="mr-5 md:mr-10">
          <div className="mr-5">
            <div className="flex items-center justify-start border-white text-white focus-within:border-blue-100 transition-colors duration-200 border-b-2">
              <input
                type="text"
                   autoComplete="off"
                id="searchInput"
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
              }}>
                <ImSearch className="fill-white w-4 h-4 ml-1 font-bold" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Mobile Menu */}
{isOpen && (
  <div
    className="lg:hidden fixed top-[100px] left-0 w-full h-[calc(100vh-100px)] bg-[#f2f4f7] dark:bg-[#1c1c1e] shadow-lg overflow-y-auto z-50"
    ref={dropdownRef}
  >
    <div className="px-4 py-2 space-y-1 w-[90%] mx-auto">

          {/* About */}
          <Link
            href="/company-dashboard/about"
            className="block px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white text-center"
            onClick={handleItemClick}
          >
            About
          </Link>

          {/* Jobs Dropdown */}
       {/* Jobs Dropdown */}
<div className="relative">
  <button
    onClick={() => handleDropdownClick("jobs")}
    className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
  >
    <span>Jobs</span>
    <IoIosArrowDown
      className={`ml-1 transition-transform ${
        activeDropdown === "jobs" ? "rotate-180" : ""
      }`}
    />
  </button>

  {/* Keep the element mounted, animate open/close */}
  <div
    className={`transition-all duration-300 overflow-hidden ${
      activeDropdown === "jobs" ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
    }`}
  >
    <Link
      href="/company-dashboard/jobs"
      className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
      onClick={handleItemClick}
    >
      Latest jobs
    </Link>
    <Link
      href={`/company-dashboard/jobs/my-jobs/${user_id}`}
      className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
      onClick={handleItemClick}
    >
      My jobs
    </Link>
    <Link
      href="/company-dashboard/jobs/post"
      className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
      onClick={handleItemClick}
    >
      Post a job
    </Link>
  </div>
</div>

          {/* Companies Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleDropdownClick("companies")}
              className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
            >
              <span>Companies</span>
              <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "companies" ? "rotate-180" : ""}`} />
            </button>
{activeDropdown === "companies" && (
  <div className="">
    <Link
      href="/company-dashboard/company"
      className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
      onClick={handleItemClick}  // ✅ closes the dropdown + menu
    >
      Companies
    </Link>
  </div>
)}


          </div>

          {/* Products Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleDropdownClick("products")}
              className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
            >
              <span className="flex items-center">
                Products
              </span>
              <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "products" ? "rotate-180" : ""}`} />
            </button>
            {activeDropdown === "products" && (
              <div className="">
                <Link
                  href="/company-dashboard/product"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Products
                </Link>
                <Link
                  href="/company-dashboard/product/my-product-list/${user_id}"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  My product
                </Link>
                <Link
                  href="/company-dashboard/product/post"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  post a product
                </Link>
              </div>
            )}
          </div>

          {/* Services Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleDropdownClick("services")}
              className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
            >
              <span className="flex items-center">
                Services
              </span>
              <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "services" ? "rotate-180" : ""}`} />
            </button>
            {activeDropdown === "services" && (
              <div className="">
                <Link
                  href="/company-dashboard/service"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Services
                </Link>
                <Link
                  href={`/company-dashboard/service/my-service-list/${user_id}`}
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  My services
                </Link>
                <Link
                  href={`/company-dashboard/service/my-enquiry-list/${user_id}`}
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                   onClick={handleItemClick}
                >
                  My enquiries
                </Link>
                <Link
                  href="/company-dashboard/service/post"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Add service
                </Link>
              </div>
            )}
          </div>

          {/* Forum Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleDropdownClick("forums")}
              className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
            >
              <span>Forum</span>
              <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "forums" ? "rotate-180" : ""}`} />
            </button>
            {activeDropdown === "forums" && (
              <div className="">
                <Link
                  href="/company-dashboard/forums"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Posts
                </Link>
                <Link
                  href={`/company-dashboard/forums/my-forum-list/${user_id}`}
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  My posts
                </Link>
                <Link
                  href="/company-dashboard/forums/post"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Share a post
                </Link>
              </div>
            )}
          </div>

          {/* Resource Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleDropdownClick("resource")}
              className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
            >
              <span>Resources</span>
              <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "resource" ? "rotate-180" : ""}`} />
            </button>
            {activeDropdown === "resource" && (
              <div className="">
                <Link
                  href="/company-dashboard/resources"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Resources
                </Link>
                <Link
                  href={`/company-dashboard/resources/my-resource-list/${user_id}`}
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  My posts
                </Link>
                <Link
                  href="/company-dashboard/resources/post"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Post a resource
                </Link>
              </div>
            )}
          </div>

          {/* Events */}
          <Link
            href="/company-dashboard/events"
            className="flex items-center justify-center mr-3 px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
            onClick={handleItemClick}
          >
            <span className="flex items-center">
              Events
            </span>
          </Link>

          {/* FAQ */}
          <Link
            href="/company-dashboard/blog"
            className="flex items-center justify-center mr-3 px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
            onClick={handleItemClick}
          >
            <span className="flex items-center">
              FAQ
            </span>
          </Link>

          {/* Policies Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleDropdownClick("guidelines")}
              className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-200 dark:hover:bg-black dark:text-white"
            >
              <span>Policies</span>
              <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "guidelines" ? "rotate-180" : ""}`} />
            </button>
            {activeDropdown === "guidelines" && (
              <div className="">
                <Link
                  href="/company-dashboard/guidelines/privacypolicy"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Privacy policy
                </Link>
                <Link
                  href="/company-dashboard/guidelines/cancellation"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Cancellation Policy
                </Link>
                <Link
                  href="/company-dashboard/guidelines/legalpolicy"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
                  onClick={handleItemClick}
                >
                  Legal Policy
                </Link>
                <Link
                  href="/company-dashboard/guidelines/termsandconditions"
                  className="block px-4 py-2 text-center hover:bg-gray-200 dark:hover:bg-black dark:text-white"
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
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#f2f4f7] dark:bg-[#1c1c1e]  shadow-lg flex items-center justify-between px-6 py-3 sm:flex lg:hidden">
      <Link
        href="/company-dashboard"
        className={`flex flex-col items-center ${isActive("/company-dashboard") ? "text-[#075CAB]" : "text-text_grey"}`}
        onClick={handleItemClick}
      >
        <IoHome className={`h-6 w-6 ${isActive("/company-dashboard") ? "fill-[#075CAB]" : ""}`} />
        <span className="text-xs mt-1">Home</span>
      </Link>

      <Link
        href="/company-dashboard/jobs"
        className={`flex flex-col items-center ${isActive("/company-dashboard/jobs") ? "text-[#075CAB]" : "text-text_grey"}`}
        onClick={handleItemClick}
      >
        <IoBriefcase className={`h-6 w-6 ${isActive("/company-dashboard/jobs") ? "fill-[#075CAB]" : ""}`} />
        <span className="text-xs mt-1">Jobs</span>
      </Link>

      <Link
        href="/company-dashboard/forums"
        className={`flex flex-col items-center ${isActive("/company-dashboard/forums") ? "text-[#075CAB]" : "text-text_grey"}`}
        onClick={handleItemClick}
      >
        <IoChatbubbles className={`h-6 w-6 ${isActive("/company-dashboard/forums") ? "fill-[#075CAB]" : ""}`} />
        <span className="text-xs mt-1">Forum</span>
      </Link>

      <Link
        href="/company-dashboard/product"
        className={`flex flex-col items-center ${isActive("/company-dashboard/product") ? "text-[#075CAB]" : "text-text_grey"}`}
        onClick={handleItemClick}
      >
        <HiShoppingBag className={`h-6 w-6 ${isActive("/company-dashboard/product") ? "fill-[#075CAB]" : ""}`} />
        <span className="text-xs mt-1">Products</span>
      </Link>

      <Link
        href="/company-dashboard/profile"
        className={`flex flex-col items-center ${isActive("/company-dashboard/profile") ? "text-[#075CAB]" : "text-text_grey"}`}
        onClick={handleItemClick}
      >
        <IoPerson className={`h-6 w-6 ${isActive("/company-dashboard/profile") ? "fill-[#075CAB]" : ""}`} />
        <span className="text-xs mt-1">Profile</span>
      </Link>
    </div>

    {notificationModalOpen && (
      <div ref={dropdownRef}>
        <NotificationsCompany setNotificationModalOpen={setNotificationModalOpen}/>
      </div>
    )}
  </div>
<div className="pt-[122px] md:pt-[90px] bg-[#f2f4f7] dark:bg-black"></div>

</>
  );
};

export default NavbarCompany;