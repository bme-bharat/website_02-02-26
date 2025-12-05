'use client'
import React, { useState } from 'react';
import logo from "../../../public/assets/images/logo-crop.png";
import { useRouter } from 'next/navigation';
import { CustomToastContainer } from '../components/CustomToastContainer';
import Image from 'next/image';
import { ProfileSelect } from '../constants/Data';

const ProfileType = () => {
  const router = useRouter();
  const [userType, setUserType] = useState('');
  const [selectedProfile, setSelectedProfile] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isTermsChecked, setIsTermsChecked] = useState(false);

  const companyProfiles = Object.keys(ProfileSelect).filter(profile =>
    profile.includes("Company") ||
    profile.includes("Dealer") ||
    profile.includes("Provider") ||
    profile.includes("Regulatory") ||
    profile.includes("Investor") ||
    profile.includes("Advocate") ||
    profile.includes("Academic Institution") ||
    profile.includes("Healthcare IT Developer")
  );

  const normalProfiles = Object.keys(ProfileSelect).filter(profile =>
    !companyProfiles.includes(profile)
  );

  const handleUserTypeSelect = (event) => {
    const type = event.target.value;
    setUserType(type);
    setSelectedProfile('');
    setSelectedCategory('');
    setOpenDropdown(null);
  };

  const profiles = userType === 'company' ? [...companyProfiles, "Others"] : normalProfiles;
  const categories = selectedProfile && ProfileSelect[selectedProfile] ? ProfileSelect[selectedProfile] : [];

  const handleProfileSelect = (event) => {
    const profile = event.target.value;
    setSelectedProfile(profile);
    setSelectedCategory('');
    setOpenDropdown(null);
  };

  const handleCategorySelect = (event) => {
    setSelectedCategory(event.target.value);
  };

  const handleSubmit = () => {
    router.push(`/enter-phone/?userType=${encodeURIComponent(userType)}&selectedProfile=${encodeURIComponent(selectedProfile)}&selectedCategory=${encodeURIComponent(selectedCategory)}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-bme_white p-8 py-4 w-full max-w-md rounded-lg shadow-2xl">
        <Image src={logo} alt="Logo" onContextMenu={(e) => e.preventDefault()} onClick={() => router.push('/')} className="mx-auto mb-2 h-[90px] w-auto dark:rounded-xl" />
        <h2 className="custom-h1 text-[20px] my-4 text-center">Let's get started</h2>

        <label className="block mb-2">User Type *</label>
        <select
          className="block w-full mb-4 p-2 border border-gray-300 rounded bme-input"
          onChange={handleUserTypeSelect}
          value={userType}
        >
          <option value="">Select User Type</option>
          <option value="normal">Individual</option>
          <option value="company">Business</option>
        </select>

        <label className="block mb-2">Profile *</label>
        <select
          className="block w-full mb-4 p-2 border border-gray-300 rounded bme-input"
          onChange={handleProfileSelect}
          value={selectedProfile}
          disabled={!userType}
        >
          <option value="">Select profile</option>
          {profiles.map(profile => (
            <option key={profile} value={profile}>{profile}</option>
          ))}
        </select>

        <label className="block mb-2">Category *</label>
        <select
          className="block w-full mb-4 p-2 border border-gray-300 rounded bme-input"
          onChange={handleCategorySelect}
          value={selectedCategory}
          disabled={categories?.length === 0}
        >
          <option value="">Select Category</option>
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>


        <div className="flex items-center mt-4">
          <input
            type="checkbox"
              autoComplete="off"
            id="terms"
            checked={isTermsChecked}
            onChange={() => {
              setIsTermsChecked(!isTermsChecked);
            }}
            className="mr-2"
          />
          <label htmlFor="terms" className="text-text_grey">
            Accept <a href="/privacypolicy" className="text-blue-500 no-underline">Privacy policy</a> and <a href="/termsandconditions" className="text-blue-500 no-underline">Terms and Conditions</a>
          </label>
        </div>

        <div className='mx-auto flex items-center justify-center'>
          <button
            className={`mt-4 px-10 custom-btn text-bme_blue shadow-md ${!userType || !selectedProfile || !selectedCategory || !isTermsChecked ? ' cursor-not-allowed' : ''}`}
            onClick={handleSubmit}
            disabled={!userType || !selectedProfile || !selectedCategory || !isTermsChecked}
          >
            Submit
          </button>
        </div>
        <p className="mt-4 mb-2 justify-center text-center">
          Already have an account?<a href="/login" className='text-blue-500 no-underline'> Sign-in </a>
        </p>
      </div>
      <CustomToastContainer />
    </div>
  );
};

export default ProfileType;