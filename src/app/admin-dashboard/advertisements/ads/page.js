'use client'
import React, { useState } from "react";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import Ads01 from "./components/Ads01";
import Ads02 from "./components/Ads02";

const Ads = () => {
    const [choice, setChoice] = useState('Ads01');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const adsOptions = [
        { id: 'Ads01', label: 'Ads 01' },
        { id: 'Ads02', label: 'Ads 02' }
    ];

    return (
        <div className="flex flex-col lg:flex-row justify-center bg-bme_grey max-w-bme mx-auto mt-5">

            {/* Mobile Menu Button - Visible only on small screens */}
            <div className="lg:hidden w-full p-3 pt-5">
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="w-full bg-bme_blue text-white py-2 px-4 rounded-lg flex items-center justify-between"
                >
                    <span className="text-white">{adsOptions.find(opt => opt.id === choice)?.label || 'Select Ad Format'}</span>
                    <svg
                        className={`w-5 h-5 ml-2 transition-transform ${mobileMenuOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* Sidebar - Hidden on mobile when menu is closed */}
            <div className={`w-[95%] sm:w-full mx-auto sm:mx-0 lg:w-2/12 bg-bme_white p-3 pt-3 rounded-lg ${mobileMenuOpen ? 'block' : 'hidden'} lg:block lg:sticky lg:top-24 space-y-6 border border-gray-300`}>
                <div className="flex flex-col justify-between gap-2 items-center mb-6">
                    {adsOptions.map((option) => (
                        <div key={option.id} className="w-full">
                            <button
                                onClick={() => {
                                    setChoice(option.id);
                                    setMobileMenuOpen(false);
                                }}
                                className={`flex w-full items-center justify-center custom-btn text-center ${
                                    choice === option.id 
                                        ? "bg-bme_blue text-white hover:bg-bme_blue font-bold hover:text-white" 
                                        : "bg-bme_white"
                                }`}
                            >
                                {option.label}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Posts Feed */}
            <div className="w-full lg:w-8/12 p-3 md:p-4 md:pt-0">
                {choice === 'Ads01' && <Ads01 />}
                {choice === 'Ads02' && <Ads02 />}
            </div>

            <CustomToastContainer />
        </div>
    );
};

export default Ads;