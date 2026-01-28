'use client'
import React, { useContext, useEffect, useRef, useState } from "react";
import { IoIosArrowDown, IoMdMenu } from "react-icons/io";
import { IoBriefcase, IoChatbubbles, IoHome, IoNotifications, IoPerson } from "react-icons/io5";
import { usePathname, useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import Loader from "../Loader";
import { GoX } from "react-icons/go";
import Link from "next/link";
import { HiShoppingBag } from "react-icons/hi2";
import { ImSearch, ImSpinner8 } from "react-icons/im";
import { FaWhatsapp } from "react-icons/fa6";
import GetAppBanner from "../Banners/GetAppBanner";


const NavbarHome = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const { loading, setProductSearchQuery } = useContext(AuthContext);
  const dropdownRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const handleSearch = () => {
    if (!query.trim()) return; // avoid empty search
    router.push("/login"); // ✅ redirect to login
  };

  const navigateHardToLogin = () => {
    return router.push('/login')
    // return window.location.href = 'https://bmebharat.com/login';
  }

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
  bg-bme_blue w-full fixed top-[98px] md:top-[60px] z-40 p-0
  transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
  ${!scrolled
      ? "translate-y-0 opacity-100 pointer-events-auto"
      : showSecondaryNav
        ? "translate-y-0 opacity-100 pointer-events-auto"
        : "-translate-y-[100%] opacity-0 pointer-events-none"
    }
`;
  useEffect(() => {
    if (isOpen) {
      // Prevent background scroll
      document.body.style.overflow = "hidden";
    } else {
      // Restore scroll when menu closes
      document.body.style.overflow = "auto";
    }

    return () => {
      // Cleanup in case component unmounts
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  // ends here

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown("");
        setIsOpen(false);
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
  };

  const isActive = (path) => {
    return pathname?.startsWith(path);
  };

  if (loading) {
    return null;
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
              <Link href="/" onClick={() => {

                navigateHardToLogin()
              }}>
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
            <div className="flex items-center justify-center space-x-1 md:space-x-4" >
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
                  navigateHardToLogin()
                }}
                className="relative p-1 rounded-full hover:bg-bme_grey"
              >
                <IoNotifications className="w-7 h-7 fill-bme_blue dark:fill-white" />

                <div className="absolute -top-1 -right-0.5 text-xs text-white bg-red-500 rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </div>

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

              <div className="relative hidden lg:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateHardToLogin()}
                  className="text-white bg-bme_blue font-medium rounded-lg px-4 py-2.5"
                >
                  Sign In
                </button>

                <button
                  type="button"
                  onClick={() => router.push('/profile-type')}
                  className="text-white bg-bme_blue font-medium rounded-lg px-4 py-2.5"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Second Row - Navigation Links */}
        <div className={secondNavClass}>
          <div className="max-w-bme flex mx-auto justify-end md:justify-between">
            <div className="hidden lg:flex justify-start gap-6 whitespace-nowrap">


              {/* Home */}
              <Link
                href="/"
                onClick={() => navigateHardToLogin()}
                className={`px-4 py-1  transition duration-150 ease-in-out text-white hover:bg-bme_white/20`}
              >
                Home
              </Link>

              {/* About */}
              <Link
                href="/about"
                className={`px-4 py-1  transition duration-150 ease-in-out ${isActive("/about") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                About
              </Link>


              {/* Jobs Dropdown */}
              <Link
                href="/login"
                onClick={() => {
                  navigateHardToLogin()
                }}
                className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/company") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Jobs <IoIosArrowDown
                  className={`ml-1  ${isActive("/forums")
                    ? "fill-white dark:fill-bme_blue"
                    : "fill-white"
                    }`} />
              </Link>

              {/* Companies Dropdown */}
              {/* <Link
                href="/login"
                onClick={() => {
                  navigateHardToLogin()
                }}
                className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/company") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Companies<IoIosArrowDown
                  className={`ml-1  ${isActive("/forums")
                    ? "fill-white dark:fill-bme_blue"
                    : "fill-white"
                    }`} />
              </Link> */}

              <Link
                href="/login"
                onClick={() => {
                  navigateHardToLogin()
                }}
                className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/product") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Products <IoIosArrowDown
                  className={`ml-1  ${isActive("/forums")
                    ? "fill-white dark:fill-bme_blue"
                    : "fill-white"
                    }`} />
              </Link>


              {/* Forum - Direct link to ForumPost page */}
              <Link
                href="/ForumPostPublic"
                className={`px-4 py-1 transition duration-150 ease-in-out ${isActive("/ForumPostPublic")
                    ? "text-white dark:text-[#075cab] font-bold"
                    : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Forum
              </Link>



              <Link
                href="/login"
                onClick={() => {
                  handleItemClick()
                  navigateHardToLogin()
                }}
                className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/resources")
                    ? "text-white dark:text-[#075cab] font-bold"
                    : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Resources <IoIosArrowDown
                  className={`ml-1  ${isActive("/resources")
                    ? "fill-white dark:fill-bme_blue"
                    : "fill-white"
                    }`} />
              </Link>


              <Link
                href="/login"
                onClick={() => {
                  handleItemClick()
                  navigateHardToLogin()
                }}
                className={`flex items-center px-4 py-1 transition duration-150 ease-in-out ${isActive("/service")
                    ? "text-white dark:text-[#075cab] font-bold"
                    : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Services <IoIosArrowDown
                  className={`ml-1  ${isActive("/service")
                    ? "fill-white dark:fill-bme_blue"
                    : "fill-white"
                    }`} />
              </Link>


              {/* Events */}
              <Link
                href="/login"
                onClick={() => {
                  navigateHardToLogin()
                }}
                className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/events") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                Events
              </Link>

              <Link
                href="/blog"
                className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/blog") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}
              >
                FAQ
              </Link>

              {/* Policies Dropdown */}
              <div className="relative group">
                <button className={`flex items-center px-4 py-1  transition duration-150 ease-in-out ${isActive("/guidelines") ? "text-white dark:text-[#075cab] font-bold" : "text-white hover:bg-bme_white/20"
                  }`}>
                  Policies <IoIosArrowDown
                    className={`ml-1  ${isActive("/guidelines")
                      ? "fill-white dark:fill-bme_blue"
                      : "fill-white"
                      }`} />
                </button>
                <div className="absolute hidden group-hover:block w-48 bg-bme_white bme-card-border rounded shadow-lg z-50">
                  <Link href="/privacypolicy" className="block px-4 py-2 hover:bg-bme_grey" onClick={() => {
                    handleItemClick()
                  }}>Privacy policy</Link>
                  <Link href="/cancellation" className="block px-4 py-2 hover:bg-bme_grey" onClick={() => {
                    handleItemClick()
                  }}>Cancellation policy</Link>
                  <Link href="/legalpolicy" className="block px-4 py-2 hover:bg-bme_grey" onClick={() => {
                    handleItemClick()
                  }}>Legal policy</Link>
                  <Link href="/termsandconditions" className="block px-4 py-2 hover:bg-bme_grey" onClick={() => {
                    handleItemClick()
                  }}>Terms & Conditions</Link>
                </div>
              </div>
            </div>

            <div className="mr-5 md:mr-10">
              <div className="flex items-center justify-start border-white text-white focus-within:border-blue-100 transition-colors duration-200 border-b-2">
                <input
                  type="text"
                  placeholder="Search"
                  autoComplete="off"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="bg-transparent outline-none placeholder-white placeholder:font-semibold text-white font-bold px-1 w-32 sm:w-24"
                />
                <button onClick={handleSearch}>
                  <ImSearch className="fill-white w-4 h-4 ml-1 font-bold" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden bg-bme_white shadow-lg max-h-[80vh] overflow-y-auto" >
            <div className="px-4 py-2 space-y-1 mt-36 w-[50%] mx-auto">
              {/* About */}
              <div className="flex flex-col gap-2 w-fit justify-center items-center mx-auto" >
                <button
                  type="button"
                  onClick={() => navigateHardToLogin()}
                  className="text-white bg-gradient-to-r bg-bme_blue  font-medium rounded-lg px-4 py-2.5 text-center me-2"
                >
                  Sign In
                </button>

                <button
                  type="button"
                  onClick={() => router.push('/profile-type')}
                  className="text-white bg-gradient-to-r bg-bme_blue  font-medium rounded-lg px-4 py-2.5 text-center me-2"
                >
                  Sign Up
                </button>
              </div>
              <Link
                href="/about"
                className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white text-center"
                onClick={() => {
                  handleItemClick()
                  navigateHardToLogin()
                }}
              >
                About
              </Link>




              <div className="relative">
                <Link
                  href="/login"
                  onClick={() => {
                    handleItemClick()
                    navigateHardToLogin()
                  }}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span className="flex items-center">Jobs </span>
                  <IoIosArrowDown className="ml-1" />
                </Link>
              </div>




              {/* <div className="relative">
                <Link
                  href="/login"
                  onClick={() => {
                    handleItemClick()
                    navigateHardToLogin()
                  }}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span className="flex items-center">Companies </span>
                  <IoIosArrowDown className="ml-1" />
                </Link>
              </div> */}




              <div className="relative">
                <Link
                  href="/login"
                  onClick={() => {
                    handleItemClick()
                    navigateHardToLogin()
                  }}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span className="flex items-center">Products</span>
                  <IoIosArrowDown className="ml-1" />
                </Link>
              </div>




              <div className="relative">
                <Link
                  href="/login"
                  onClick={() => {
                    handleItemClick()
                    navigateHardToLogin()
                  }}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span className="flex items-center">Services</span>
                  <IoIosArrowDown className="ml-1" />
                </Link>
              </div>

              <Link
                href="/ForumPostPublic"
                className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                onClick={handleItemClick}
              >
                <span>Forum</span>
              </Link>





              <div className="relative">
                <Link
                  href="/login"
                  onClick={() => {
                    handleItemClick()
                    navigateHardToLogin()
                  }}
                  className="flex items-center justify-center w-full px-4 py-3 hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span className="flex items-center">Resources</span>
                  <IoIosArrowDown className="ml-1" />
                </Link>
              </div>




              {/* Events */}
              <Link
                href="/login"
                className="flex items-center justify-center mr-3 px-4 py-3   hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                onClick={() => {
                  handleItemClick()
                  navigateHardToLogin()
                }}
              >
                <span className="flex items-center">
                  Events
                </span>
              </Link>

              {/* FAQ */}
              <Link
                href="/blog"
                className="flex items-center justify-center mr-3 px-4 py-3   hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                onClick={() => {
                  handleItemClick()
                  navigateHardToLogin()
                }}
              >
                <span className="flex items-center">
                  FAQ
                </span>
              </Link>

              {/* Policies Dropdown */}
              <div className="relative">
                <button
                  onClick={() => handleDropdownClick("guidelines")}
                  className="flex items-center justify-center w-full px-4 py-3   hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                >
                  <span>Policies</span>
                  <IoIosArrowDown className={`ml-1 transition-transform ${activeDropdown === "guidelines" ? "rotate-180" : ""}`} />
                </button>
                {activeDropdown === "guidelines" && (
                  <div className="">
                    <Link
                      href="/privacypolicy"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={() => {
                        handleItemClick()
                        navigateHardToLogin()
                      }}
                    >
                      Privacy policy
                    </Link>
                    <Link
                      href="/cancellation"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={() => {
                        handleItemClick()
                        navigateHardToLogin()
                      }}
                    >
                      Cancellation policy
                    </Link>
                    <Link
                      href="/legalpolicy"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={() => {
                        handleItemClick()
                        navigateHardToLogin()
                      }}
                    >
                      Legal policy
                    </Link>
                    <Link
                      href="/termsandconditions"
                      className="block px-4 py-2 text-center hover:bg-gray-100 dark:hover:bg-black dark:text-white"
                      onClick={() => {
                        handleItemClick()
                        navigateHardToLogin()
                      }}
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
            href="/"
            className={`flex flex-col items-center ${isActive("/") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={() => {
              handleItemClick()
              navigateHardToLogin()
            }}
          >
            <IoHome className={`h-6 w-6 ${isActive("/") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Home</span>
          </Link>

          <Link
            href="/login"
            className={`flex flex-col items-center ${isActive("/jobs") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={() => {
              handleItemClick()
              navigateHardToLogin()
            }}
          >
            <IoBriefcase className={`h-6 w-6 ${isActive("/jobs") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Jobs</span>
          </Link>

          <Link
            href="/ForumPostPublic"
            className={`flex flex-col items-center ${isActive("/Forum/ForumPost") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={handleItemClick}
          >
            <IoChatbubbles className={`h-6 w-6 ${isActive("/Forum/ForumPost") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Forum</span>
          </Link>

          <Link
            href="/login"
            className={`flex flex-col items-center ${isActive("/product") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={() => {
              handleItemClick()
              navigateHardToLogin()
            }}
          >
            <HiShoppingBag className={`h-6 w-6 ${isActive("/product") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Products</span>
          </Link>

          <Link
            href="/login"
            className={`flex flex-col items-center ${isActive("/profile") ? "text-[#075CAB]" : "text-text_grey"}`}
            onClick={() => {
              handleItemClick()
              navigateHardToLogin()
            }}
          >
            <IoPerson className={`h-6 w-6 ${isActive("/profile") ? "fill-[#075CAB]" : ""}`} />
            <span className="text-xs mt-1">Profile</span>
          </Link>
        </div>
      </div>

      <div className="pt-[122px] md:pt-[90px] bg-[#f2f4f7]"></div>
    </>

  );
};

export default NavbarHome;