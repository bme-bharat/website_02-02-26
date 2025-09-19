'use client'
import { useState, useEffect } from 'react';

const DownloadModal = () => {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        setTimeout(() => {
            setIsOpen(true);
        }, 2000);
    }, []);

    const closeModal = () => {
        localStorage.setItem('downloadModal', 'true')
        setIsOpen(false);
    };

        // to show only once
        const downloadModal = localStorage.getItem('downloadModal')
        if ( downloadModal && downloadModal === "true") {
            return null
        }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-transform duration-500 ease-in-out transform hover:scale-[1.015]">
            <div className="relative w-[600px] p-1 sm:p-2 md:p-6 bg-bme_white rounded-lg shadow-xl transform transition-all flex mx-2">
                <button
                    onClick={closeModal}
                    className="absolute top-3 right-3 text-text_grey hover:text-text_grey"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        className="w-5 h-5"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>

                <div className="w-2/3 text-center space-y-4 p-4">
                    <h2 id="modal-title" className="text-xl md:text-2xl font-semibold text-text_grey">
                        Explore the Future of <br /> Biomedical Engineering Today⚡
                    </h2>
                    <p className="text-text_grey">
                        Download our app now and enjoy a seamless, faster, and more personalized experience. Whether you're at home or on the go, our app puts the power in your hands!
                    </p>

                    <div className="relative flex justify-center items-center">
                        <img
                            src={`/assets/images/app_download.jpg`}
                            alt="logo"
                            className="w-full mx-auto"
                        />

                        <a href='https://play.google.com/store/apps/details?id=com.bmebharat.newapp&hl=en' target='_blank'>
                            <div className="absolute top-0 left-0 w-[50%] h-full"></div>
                        </a>

                        <a href='https://apps.apple.com/in/app/bme-bharat/id6739932413' target='_blank'>
                            <div className="absolute top-0 right-0 w-[50%] h-full"></div>
                        </a>
                    </div>
                </div>

                <div className="w-1/3 flex flex-col items-center justify-center p-4 border-l">
                    <p className="text-text_grey mb-2 text-center text-sm">Scan the QR code to download the app</p>
                    <img
                        src="/assets/images/qr_code.jpeg"
                        alt="QR Code for App Download"
                        className="w-full"
                    />
                </div>
            </div>
        </div>
    );
};

export default DownloadModal;
