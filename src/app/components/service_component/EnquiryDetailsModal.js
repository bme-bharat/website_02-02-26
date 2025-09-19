import { formatDate } from '@/app/utils/formatDate';
import React from 'react'
import { ImCross } from 'react-icons/im';
import { IoAttachSharp } from 'react-icons/io5';

const EnquiryDetailsModal = ({ service, fileUrls, setIsEnquiryDetailsModalOpen }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-bme_white p-4 rounded-lg shadow-lg w-full max-w-2xl  max-h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="custom-h1 underline">Enquiry details</h3>
                    <button
                        onClick={() => {
                            setIsEnquiryDetailsModalOpen(false);
                        }}
                        className="text-text_grey hover:text-text_grey"
                    >
                        <ImCross />
                    </button>
                </div>

                <div>
                    <div className="flex justify-start mb-2">
                        <span className='font-bold'>{service.first_name} {service.last_name}</span>
                        <span className="text-sm text-text_grey -mt-1">{service?.user_category}</span>

                    </div>
                    <div className="flex justify-start mb-2">
                        <span className="font-bold w-36 shrink-0">Enquired on</span>
                        <span className="mr-1">:</span>
                        <span> {formatDate(service.enquired_on) || "N/A"}</span>
                    </div>
                    <div className="border border-gray-300 bg-bme_grey rounded-lg p-4 mb-4 shadow-sm">
                        <p className="font-semibold text-text_grey mb-2 underline">Enquiry details</p>

                        <p className="text-text_grey ">
                            {service.enquiry_description || "N/A"}
                        </p>

                        {service.enquiry_fileKey && (
                            <a
                                href={fileUrls[service.enquiry_id]}
                                target="_blank"
                                onClick={(e) => e.stopPropagation()}
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline text-sm flex mt-1"
                            >
                                <IoAttachSharp className="w-5 h-5 " /> Enquiry attachment
                            </a>
                        )}
                    </div>

                
                </div>


            </div>
        </div>
    )
}

export default EnquiryDetailsModal