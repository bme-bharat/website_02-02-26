'use client';
import React, { useState } from 'react';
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

const ContactPage = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Your Google Form embed URL
  const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSeXF2Gx7eaqifg_WRswnhMTMiEofcUB2GfU43tgCVUl3FQgAQ/viewform?embedded=true";

  // Contact details
  const contactDetails = {
    email: 'bmebharat@gmail.com',
    phone: '+91 8310491223',
    website: 'https://bmebharat.com/',
    address: {
      line1: "#260, 1st floor, 18th main",
      line2: "11th block Anjanapura,",
      line3: "Lal Bahadur Shastri Nagara,",
      line4: "Bengaluru-560083, Karnataka"
    },
    social: {
      facebook: 'https://www.facebook.com/bme.bharat/',
      instagram: 'https://www.instagram.com/b_m_e_bharat/',
      youtube: 'https://www.youtube.com/channel/UCxEPxTe3RhRXlBd3Er4653Q',
      linkedin: 'https://in.linkedin.com/in/bme-bharat-6859b6201',
      twitter: 'https://x.com/bme_india'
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

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center px-4 py-8">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center border border-gray-100">
          <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Message Sent! 🎉</h2>
          <p className="text-gray-600 mb-4 text-lg">Thank you for reaching out to BME Bharat.</p>
          <p className="text-gray-500 mb-6">We've received your message and will get back to you within 24 hours.</p>
          <button 
            onClick={() => setIsSubmitted(false)}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-16">
    
<h1 className="text-5xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent inline-flex items-baseline">
  Contact BME Bharat
  <span className="text-sm ml-0.5 self-start">©</span>
</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Connect with India's premier biomedical engineering platform.
          </p>
 <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"></p>
           We're here to support your journey in healthcare innovation.
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info - Left Side */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-xl p-8 h-full border border-gray-100 hover:shadow-2xl transition-all duration-300">
              <h2 className="text-3xl font-bold text-gray-900 mb-8 bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
                Get In Touch
              </h2>
              
              <p className="text-gray-700 mb-6">
                You can get in touch with us through the platforms below. Our team will reach out to you as soon as possible.
              </p>

              {/* Contact Information */}
              <div className="space-y-6 mb-8">
                {/* Website */}
                <div
                  className="flex items-center group cursor-pointer"
                  onClick={() => handlePress(contactDetails.website)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    copyToClipboard(contactDetails.website);
                  }}
                >
                  <FaGlobe className="fill-[#4285F4] w-10 h-10 p-2 mr-4 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                  <div>
                    <p className="text-sm text-gray-600">Website</p>
                    <p className="text-base text-blue-800">{contactDetails.website}</p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center group">
                  <FaEnvelope className="fill-[#EA4335] w-10 h-10 p-2 mr-4 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                  <div>
                    <p className="text-sm text-gray-600">Email address</p>
                    <a
                      href="mailto:admin@bmebharat.com"
                      className="text-base text-blue-800 hover:underline hover:opacity-80 block"
                    >
                      admin@bmebharat.com
                    </a>
                    <a
                      href={`mailto:${contactDetails.email}`}
                      className="text-base text-blue-800 hover:underline hover:opacity-80 block"
                    >
                      {contactDetails.email}
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center group">
                  <FaPhone className="fill-[#34A853] w-10 h-10 p-2 mr-4 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                  <div>
                    <p className="text-sm text-gray-600">Contact no.</p>
                    <a
                      href={`tel:${contactDetails.phone}`}
                      className="text-base text-blue-800 hover:underline hover:opacity-80 block"
                    >
                      {contactDetails.phone}
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start group">
                  <FaMapMarkerAlt className="fill-[#4285F4] w-10 h-10 p-2 mr-4 border rounded-full group-hover:scale-110 transition-transform duration-300 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Office Address</p>
                    <p className="text-base text-gray-800">
                      {contactDetails.address.line1}<br />
                      {contactDetails.address.line2}<br />
                      {contactDetails.address.line3}<br />
                      {contactDetails.address.line4}
                    </p>
                  </div>
                </div>
              </div>

              {/* WhatsApp Card */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 mb-6 border border-green-100">
                <div 
                  className="flex items-center cursor-pointer group"
                  onClick={() => handlePress(contactDetails.whatsapp)}
                >
                  <FaWhatsapp className="fill-[#25D366] w-12 h-12 p-2 mr-4 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                  <div>
                    <p className="text-lg font-semibold text-gray-800">WhatsApp</p>
                    <p className="text-sm text-gray-600">Quick chat support</p>
                  </div>
                </div>
              </div>

              {/* Social Media Links */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Connect with us on:</h2>
                <div className="space-y-4">
                  <div className="flex items-center cursor-pointer group" onClick={() => handlePress(contactDetails.social.linkedin)}>
                    <FaLinkedin className="fill-[#0077B5] w-9 h-9 p-2 mr-3 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                    <div>
                      <p className="text-sm text-gray-600">LinkedIn</p>
                      <p className="text-base text-blue-800">@BME Bharat</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center cursor-pointer group" onClick={() => handlePress(contactDetails.social.facebook)}>
                    <FaFacebook className="fill-[#1877F2] w-9 h-9 p-2 mr-3 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                    <div>
                      <p className="text-sm text-gray-600">Facebook</p>
                      <p className="text-base text-blue-800">@BME Bharat</p>
                    </div>
                  </div>

                  <div className="flex items-center cursor-pointer group" onClick={() => handlePress(contactDetails.social.instagram)}>
                    <FaInstagram className="fill-[#E4405F] w-9 h-9 p-2 mr-3 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                    <div>
                      <p className="text-sm text-gray-600">Instagram</p>
                      <p className="text-base text-blue-800">@b_m_e_bharat</p>
                    </div>
                  </div>

                  <div className="flex items-center cursor-pointer group" onClick={() => handlePress(contactDetails.social.youtube)}>
                    <FaYoutube className="fill-[#FF0000] w-9 h-9 p-2 mr-3 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                    <div>
                      <p className="text-sm text-gray-600">YouTube</p>
                      <p className="text-base text-blue-800">@BME BHARAT</p>
                    </div>
                  </div>

                  <div className="flex items-center cursor-pointer group" onClick={() => handlePress(contactDetails.social.twitter)}>
                    <FaXTwitter className="fill-black w-9 h-9 p-2 mr-3 border rounded-full group-hover:scale-110 transition-transform duration-300" />
                    <div>
                      <p className="text-sm text-gray-600">Twitter</p>
                      <p className="text-base text-blue-800">@BME BHARAT</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Google Form Embed - Right Side */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-300">
<div className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 px-8 py-8 text-white relative overflow-hidden">
  <div className="absolute top-0 right-0 w-32 h-32 bg-white bg-opacity-20 rounded-full -translate-y-16 translate-x-16"></div>
  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white bg-opacity-20 rounded-full translate-y-12 -translate-x-12"></div>
  
  <div className="relative z-10">
    <h2 className="text-4xl font-bold mb-3">Send us a message</h2>
    <p className="text-blue-50 text-lg opacity-95">Fill out the form below and we'll respond within few minutes</p>
  </div>
</div>
              <div className="p-0 bg-gray-50">
                <iframe 
                  src={GOOGLE_FORM_URL}
                  width="100%" 
                  height="1454" 
                  frameBorder="0"
                  marginHeight="0" 
                  marginWidth="0"
                  className="w-full rounded-b-3xl"
                  title="BME Bharat Contact Form"
                  loading="lazy"
                >
                  Loading contact form…
                </iframe>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;