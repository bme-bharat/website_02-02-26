'use client'

import Link from 'next/link';
import { FaInstagram, FaSquareFacebook } from 'react-icons/fa6';
import { CiLinkedin, CiYoutube } from 'react-icons/ci';
import { IoStarSharp } from 'react-icons/io5';
import { FetchMoreContext } from '@/app/context/FetchMoreContext';
import { useContext, useEffect } from 'react';
import { FaXTwitter } from 'react-icons/fa6';
const FooterCompany = () => {

  const { isFetchingMoreContext = false } = useContext(FetchMoreContext) || {};

  return (
<div className={`bg-gray-800 dark:bg-black border-t border-gray-300 text-white py-6 lg:py-3 text-center text-xs sm:text-sm mb-16 md:mb-0 ${isFetchingMoreContext ? "hidden" : ""}`}>

      <div className="mx-auto flex flex-col md:flex-row justify-between">
        {/* first Section ✅ */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 mx-auto">
          <div className="">
            <p className="text-white">
              BME BHARAT &copy; {new Date().getFullYear()} All Rights Reserved.
            </p>
          </div>

          <div className='hidden md:block'><IoStarSharp className='fill-white ' /></div>


          {/* Social Media Icons */}
          <div className="flex flex-wrap justify-center items-center space-x-4  w-96 sm:w-auto mx-auto">

            <a href="https://in.linkedin.com/in/bme-bharat-6859b6201" target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400">
              <CiLinkedin style={{ fill: 'white' }} className="text-3xl transition-colors duration-200" />
            </a>
            <a href="https://www.facebook.com/bme.bharat/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400">
              <FaSquareFacebook style={{ fill: 'white' }} className="text-2xl text-white transition-colors duration-200" />
            </a>
            <a href="https://www.instagram.com/b_m_e_bharat/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400">
              <FaInstagram style={{ fill: 'white' }} className="text-2xl transition-colors duration-200" />
            </a>
            <a href="https://x.com/bme_india" target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400">
              <FaXTwitter style={{ fill: 'white' }} className="text-2xl transition-colors duration-200" />
            </a>
            <a href="https://www.youtube.com/channel/UCxEPxTe3RhRXlBd3Er4653Q" target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400">
              <CiYoutube style={{ fill: 'white' }} className="text-3xl transition-colors duration-200" />
            </a>
          </div>

          <div className='hidden md:block'><IoStarSharp className='fill-white ' /></div>


          {/* Links Section */}
          <div className="flex flex-wrap justify-center items-center space-x-2 mx-7 md:mx-0">
            <Link href="/company-dashboard/about" className="text-white no-underline hover:underline" onClick={() => {
              
            }} style={{ lineHeight: '1' }}>About</Link>
            <span className="text-white" style={{ lineHeight: '1' }}>|</span>
            <Link href="/company-dashboard/jobs" className="text-white no-underline hover:underline" onClick={() => {
           
            }} style={{ lineHeight: '1' }}>Jobs</Link>
            <span className="text-white" style={{ lineHeight: '1' }}>|</span>
            {/* <Link href="/company-dashboard/company" className="text-white no-underline hover:underline" onClick={() => {
              
            }} style={{ lineHeight: '1' }}>Companies</Link>
            <span className="text-white" style={{ lineHeight: '1' }}>|</span> */}
            <Link href="/company-dashboard/forums" className="text-white no-underline hover:underline" onClick={() => {
            
            }} style={{ lineHeight: '1' }}>Forum</Link>
            <span className="text-white" style={{ lineHeight: '1' }}>|</span>
            <Link href="/company-dashboard/product" className="text-white no-underline hover:underline" onClick={() => {
            
            }} style={{ lineHeight: '1' }}>Products</Link>

            <span className="text-white" style={{ lineHeight: '1' }}>|</span>
            <Link href="/company-dashboard/service" className="text-white no-underline hover:underline" onClick={() => {
            
            }} style={{ lineHeight: '1' }}>Services</Link>

            <span className="text-white" style={{ lineHeight: '1' }}>|</span>
            <Link href="/company-dashboard/guidelines/privacypolicy" className="text-white no-underline hover:underline" onClick={() => {
         
            }} style={{ lineHeight: '1' }}>Privacy policy</Link>
            <span className="text-white" style={{ lineHeight: '1' }}>|</span>

            <Link href="/company-dashboard/guidelines/termsandconditions" className="text-white no-underline hover:underline" onClick={() => {
   
            }} style={{ lineHeight: '1' }}>Terms & Conditions</Link>
            <span className="text-white" style={{ lineHeight: '1' }}>|</span>

            <Link href="/company-dashboard/help-center" className="text-white no-underline hover:underline" onClick={() => {
       
            }} style={{ lineHeight: '1' }}>Contact Us</Link>
          </div>
        </div>


      </div>
    </div>
  );
};

export default FooterCompany;
