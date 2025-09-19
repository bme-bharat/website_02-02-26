"use client";
import React from 'react';
import {
  FaFacebook,
  FaInstagram,
  FaYoutube,
  FaLinkedin,
  FaEnvelope,
  FaPhone,
  FaGlobe,
  FaWhatsapp,
  FaMapMarkerAlt,
} from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { toast } from 'react-toastify';
import NavbarHome from '../components/Navbars/NavbarHome';
import FooterAdmin from '../components/Footers/FooterHome';

const HelpCenterLocal = () => {
  const contactDetails = {
    email: 'bmebharat@gmail.com',
    phone: '+91 8310491223',
    website: 'https://bmebharat.com/',
    social: {
      facebook: 'https://www.facebook.com/bme.bharat/',
      instagram: 'https://www.instagram.com/b_m_e_bharat/',
      youtube: 'https://www.youtube.com/channel/UCxEPxTe3RhRXlBd3Er4653Q',
      linkedin: 'https://in.linkedin.com/in/bme-bharat-6859b6201',
        twitter:'https://x.com/bme_india'
    },
    whatsapp: 'https://wa.me/918310491223',
  };

  const handlePress = (url) => {
    window.open(url, '_blank');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success('Copied to clipboard!');
    });
  };

  return (
    <><NavbarHome /><div className="min-h-screen max-w-lg my-10 rounded-lg w-full border flex justify-center items-center mx-auto bg-gray-100 dark:bg-bme_grey dark:text-white p-6">
      <div>
        <p className="text-gray-700 dark:text-white mb-6">
          You can get in touch with us through the platforms below. Our team will reach out to you as soon as possible.
        </p>

        {/* Customer Support Card */}
        <div className="bg-bme_white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Customer Support:</h2>

          <div
            className="flex items-center mb-4 cursor-pointer"
            onClick={() => handlePress(contactDetails.website)}
            onContextMenu={(e) => {
              e.preventDefault();
              copyToClipboard(contactDetails.website);
            }}
          >
            <FaGlobe className="fill-[#4285F4] w-9 h-9 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />
            <div>
              <p className="text-sm text-gray-600 dark:text-white">Website</p>
              <p className="text-base text-blue-800 dark:text-white">{contactDetails.website}</p>
            </div>
          </div>

          <div className="flex items-center mb-4 cursor-pointer">
            <FaEnvelope className="fill-[#EA4335] w-9 h-9 mr-3 mb-8 border rounded-full p-2 hover:scale-110 transition-transform" />
            <div>
              <p className="text-sm text-gray-600 dark:text-white">Email address</p>
              <a
                href="mailto:admin@bmebharat.com"
                className="text-base text-blue-800 dark:text-white hover:underline hover:opacity-80"
              >
                admin@bmebharat.com
              </a>
              {contactDetails.email && (
                <a
                  href={`mailto:${contactDetails.email}`}
                  className="text-base text-blue-800 dark:text-white hover:underline hover:opacity-80 block"
                >
                  {contactDetails.email}
                </a>
              )}
            </div>

          </div>

          <div className="flex items-center mb-4">
            <FaPhone className="fill-[#34A853] w-9 h-9 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />
            <div>
              <p className="text-sm text-gray-600 dark:text-white">Contact no.</p>
              <a
                href={`tel:${contactDetails.phone}`}
                className="text-base text-blue-800 dark:text-white hover:underline hover:opacity-80 block"
              >
                {contactDetails.phone}
              </a>
            </div>
          </div>


          <div className="w-full flex gap-4 items-start mx-auto">
            <div className="flex items-start">
              <FaMapMarkerAlt className="fill-[#4285F4] w-9 h-9 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />

              <div className="flex flex-col">
                <p className="m-0 text-left">
                  #260, 1st floor, 18th main
                  <br />
                  11th block Anjanapura,
                  <br />
                  Lal Bahadur Shastri Nagara,
                  <br />
                  Bengaluru-560083, Karnataka.
                </p>
              </div>
            </div>
          </div>


        </div>

        {/* WhatsApp Card */}
        <div className="bg-bme_white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center cursor-pointer" onClick={() => handlePress(contactDetails.whatsapp)}>
            <FaWhatsapp className="fill-[#25D366] w-11 h-11 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />
            <p className="text-lg text-gray-800 dark:text-white">WhatsApp</p>
          </div>
        </div>

        {/* Social Media Links */}
        <div className="bg-bme_white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Connect with us on:</h2>
          <div className="flex items-center mb-4 cursor-pointer" onClick={() => handlePress(contactDetails.social.linkedin)}>
            <FaLinkedin className="fill-[#0077B5] w-10 h-10 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />
            <div>
              <p className="text-sm text-gray-600 dark:text-white">LinkedIn</p>
              <p className="text-base text-blue-800 dark:text-white">@BME Bharat</p>
            </div>
          </div>
          <div className="flex items-center mb-4 cursor-pointer" onClick={() => handlePress(contactDetails.social.facebook)}>
            <FaFacebook className="fill-[#1877F2] w-10 h-10 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />
            <div>
              <p className="text-sm text-gray-600 dark:text-white">Facebook</p>
              <p className="text-base text-blue-800 dark:text-white">@BME Bharat</p>
            </div>
          </div>

          <div className="flex items-center mb-4 cursor-pointer" onClick={() => handlePress(contactDetails.social.instagram)}>
            <FaInstagram className="fill-[#E4405F] w-10 h-10 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />
            <div>
              <p className="text-sm text-gray-600 dark:text-white">Instagram</p>
              <p className="text-base text-blue-800 dark:text-white">@b_m_e_bharat</p>
            </div>
          </div>

          <div className="flex items-center mb-4 cursor-pointer" onClick={() => handlePress(contactDetails.social.youtube)}>
            <FaYoutube className="fill-[#FF0000] w-10 h-10 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />
            <div>
              <p className="text-sm text-gray-600 dark:text-white">YouTube</p>
              <p className="text-base text-blue-800 dark:text-white">@BME BHARAT</p>
            </div>
          </div>
   <div className="flex items-center mb-4 cursor-pointer" onClick={() => handlePress(contactDetails.social.twitter)}>
  <FaXTwitter className="fill-black w-10 h-10 mr-3 border rounded-full p-2 hover:scale-110 transition-transform" />
            <div>
              <p className="text-sm text-gray-600 dark:text-white">Twitter</p>
              <p className="text-base text-blue-800 dark:text-white">@BME BHARAT</p>
            </div>
          </div>

        </div>
      </div>
    </div><FooterAdmin /></>
  );
};

export default HelpCenterLocal;
