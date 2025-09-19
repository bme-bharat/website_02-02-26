import React from "react";

const Disclaimer = () => {
    return (
        <div className="max-w-3xl mx-auto p-5 border   rounded-md my-6">
            <h3 className=" font-semibold text-yellow-800 mb-3 flex items-center gap-2">
                <svg
                    className="h-4 w-4 text-yellow-600"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                >
                    <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                    />
                </svg>
                Disclaimer
            </h3>
            <ul className="text- space-y-2 list-disc pl-5">
                <li className="text-sm text-text_grey">All transactions, negotiations, and communications between buyers and sellers are conducted independently without BME Bharat's involvement.</li>
                <li className="text-sm text-text_grey">BME Bharat does not guarantee the quality, performance, authenticity, or availability of any products or services listed on the platform.</li>
                <li className="text-sm text-text_grey">The platform is not responsible for any disputes related to product guarantee, warranty, delivery, returns, or servicing.</li>
                <li className="text-sm text-text_grey">Users are advised to verify all company details, certifications, and product claims before making any purchase or entering into agreements.</li>
                <li className="text-sm text-text_grey">BME Bharat does not endorse or certify any of the listed companies or their offerings unless explicitly stated.</li>
                <li className="text-sm text-text_grey">By using the platform, users agree that BME Bharat shall be held harmless in case of any disagreements, misunderstandings, or damages arising from user interactions.</li>
            </ul>

        </div>
    );
};

export default Disclaimer;