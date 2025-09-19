"use client"

import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import EnquiryDetailsModal from '@/app/components/service_component/EnquiryDetailsModal';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';
import { formatDate } from '@/app/utils/formatDate';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useState } from 'react';
import { IoAttachSharp } from 'react-icons/io5';
import { toast } from 'react-toastify';

const CompanyServiceEnquiryList = ({ service_id }) => {
  const [enquiredUsers, setEnquiredUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { user } = useContext(AuthContext)
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }


  const [companyId, setCompanyId] = useState(user?.company_id)
  const [fileUrls, setFileUrls] = useState({});
  const [service_title, setServiceTitle] = useState('')

  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [selectedServiceData, setSelectedServiceData] = useState([]);

  const fetchCompanyId = async () => {
    setLoading(true);
    try {
      const response = await apiClient.post(
        '/getService',
        {
          command: 'getService',
          service_id: service_id,
        }
      );
      if (response.data && response.data.response) {
        setCompanyId(response.data.response.company_id);
      } else {
        const errorMsg = response.data.errorMessage || 'No service found';
        setError(errorMsg);
      }
    } catch (error) {
      console.error('Error fetching enquiries:', error);
      toast.error('An error occurred while fetching enquiries');
    }
  };

  useEffect(() => {
    fetchCompanyId();
  }, [service_id]);


  useEffect(() => {
    const fetchenquiredUsers = async () => {
      if (companyId) {
        setLoading(true);
        try {
          const response = await apiClient.post(
            '/getEnquiredUsers',
            {
              command: 'getEnquiredUsers',
              company_id: companyId,
              service_id: service_id,
            }
          );
          if (response.data && response.data.response) {
            setEnquiredUsers(response.data.response);
            const services = response.data.response;
            const urlsObject = {};
            await Promise.all(
              services && services?.map(async (service, index) => {
                if (index === 0) {
                  setServiceTitle(service.service_title)
                }
                if (service.enquiry_fileKey) {
                  try {
                    const res = await apiClient.post(
                      process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
                      {
                        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                        key: service.enquiry_fileKey,
                      }
                    );
                    const img_url = await res.data;
                    if (img_url) {
                      urlsObject[service.enquiry_id] = img_url;
                    }
                  } catch (error) {
                    console.error("Error fetching image URL:", error);
                  }
                }
              })
            );
            setFileUrls(urlsObject);
          } else {
            const errorMsg = response.data.errorMessage || 'No enquiries found';
            setError(errorMsg);
          }
        } catch (error) {
          console.error('Error fetching enquiries:', error);
          toast.error('An error occurred while fetching enquiries');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchenquiredUsers();
  }, [companyId]);


  const handleCardClick = (service) => {
    setSelectedServiceData(service);
    setIsEnquiryModalOpen(true);

  };

  const renderServiceEnquiries = (service) => (
    <div
      className="p-4 w-full mx-auto bme-card-border rounded-lg mb-4 cursor-pointer bg-bme_white transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
      key={service.user_id}
      onClick={() => handleCardClick(service)}
    >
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

          <p className="text-text_grey line-clamp-2">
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

        <div className="w-full flex services-center justify-center mx-auto mt-3">
          <button className="custom-btn">
            View more
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return <div className="text-center mt-10"><Loader /></div>;
  }

  return (
    <div className=" flex flex-col w-full  p-4 bg-bme_grey max-w-bme mx-auto">

      <h1 className="text-center custom-h1 mb-6 gap-4">

        {service_title ? (
          <>
            <span
              className="underline cursor-pointer text-[16px]"
              onClick={() => {
                router.push(`/company-dashboard/service/${service_id}`);
              }}
            >
              {service_title}
            </span>
            : All enquiries
          </>
        ) : (
          null
        )}


      </h1>
      {enquiredUsers?.length === 0 && !error ? (
        <p className='text-center'>No enquiries found</p>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-3 w-full gap-2'>
          {enquiredUsers.map((service) => renderServiceEnquiries(service))}
        </div>
      )}
      {error && <p className="mt-[20vh] text-center">{error}</p>}
      <div className="w-full flex services-start justify-center mx-auto mt-3 h-[80vh]">
        <button className="custom-btn h-fit" onClick={() => {
          router.back()
        }}>
          Back
        </button>
      </div>

      {isEnquiryModalOpen && (
        <EnquiryDetailsModal
          service={selectedServiceData} // Assuming you want to show details of the first enquiry
          fileUrls={fileUrls}
          setIsEnquiryDetailsModalOpen={setIsEnquiryModalOpen}
        />
      )}
      <CustomToastContainer />
    </div>
  );
};

export default CompanyServiceEnquiryList;
