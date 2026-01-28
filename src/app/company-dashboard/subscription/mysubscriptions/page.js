'use client'

import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';

import { formatDate } from '@/app/utils/formatDate';

const MySubscriptionList = () => {
  const [userid, setUserid] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const router = useRouter()
  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push('/');
    }
  }, [user, router]);

  if (!user || (Array.isArray(user) && user?.length === 0)) {
    return null;
  }


  useEffect(() => {
    if (!user) {
      router.push('/')
      return <Loader />
    }
    setUserid(user.company_id);
  }, [user]);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (userid) {
        setLoading(true);
        try {
          await axios.post('https://5kh43xmxxl.execute-api.ap-south-1.amazonaws.com/dev/deleteDueTransactions', {
            command: "deleteDueTransactions",
            user_id: userid
          }, {
            headers: {
              'x-api-key': 'k1xuty5IpZ2oHOEOjgMz57wHfdFT8UQ16DxCFkzk',
            }
          });

          const response = await apiClient.post('/getUsersTransactions', {
            command: "getUsersTransactions",
            user_id: userid
          }
          );

          const trans = response.data.response?.sort((a, b) => b.transaction_on - a.transaction_on)
          setTransactions(trans || []);

        } catch (err) {
          console.error(err)
          setError("An error occurred while fetching subscriptions.");
        } finally {
          setLoading(false);
        }
      }
    };

    fetchTransactions();
  }, [userid]);
  

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="loader"><Loader /></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-[#f5f5f5] min-h-screen max-w-bme mx-auto">

      {transactions?.length === 0 ? (
        <div className="h-[70vh] flex flex-col justify-center items-center">
          <p className="text-center">No subscriptions found.</p>
          <button
            onClick={() => router.push('/company-dashboard/subscription')}
            className="text-center custom-btn mt-1 bg-bme_white"
          >
            Subscribe
          </button>
        </div>
      ) : (
        <><h1 className="custom-h1 my-4 text-center col-span-2">My subscriptions</h1>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-2 mx-auto">
            {transactions.map((item) => (
              <div
                key={item.transaction_id}
                className="p-6 bg-bme_white rounded-lg shadow-md hover:shadow-lg transition-transform transform hover:scale-[1.015]"
              >
                <h3 className="text-lg font-semibold text-blue-600 mb-2">
                  Package name: <span className="font-normal">{item.plan_type}</span>
                </h3>
                <div className="border-b border-gray-300 mb-4"></div>

                <div className="flex justify-start mb-2">
                  <span className="font-bold w-36 shrink-0">Amount</span>
                  <span className="mr-1">:</span>
            <span> {item.amount} {item.currency}</span>
                </div>
                <div className="flex justify-start mb-2">
                  <span className="font-bold w-36 shrink-0">Transaction on</span>
                  <span className="mr-1">:</span>
            <span> {formatDate(item.transaction_on)}</span>
                </div>
                <div className="flex justify-start mb-2">
                  <span className="font-bold w-36 shrink-0">Duration</span>
                  <span className="mr-1">:</span>
            <span> {item.transaction_duration}</span>
                </div>
                <div className="flex justify-start mb-2">
                  <span className="font-bold w-36 shrink-0">Subscription expires on</span>
                  <span className="mr-1">:</span>
            <span> {formatDate(item.subscription_expires_on)}</span>
                </div>
            
                <div className="flex justify-start mb-2">
                  <span className="font-bold w-36 shrink-0">Email</span>
                  <span className="mr-1">:</span>
            <span> {item.transaction_by}</span>
                </div>

                <div className="flex justify-start">
                  <span className="font-bold w-36 shrink-0">Phone no.</span>
                  <span className="mr-1">:</span>
            <span> {item.user_phone_number}</span>
                </div>
              </div>
            ))}
          </div>

        </>
      )}
      <CustomToastContainer />
    </div>
  );


};

export default MySubscriptionList;
