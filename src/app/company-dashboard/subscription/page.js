'use client'
import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { CustomToastContainer } from '@/app/components/CustomToastContainer';
import Loader from '@/app/components/Loader';
import { AuthContext } from '@/app/context/AuthContext';
import apiClient from '@/app/utils/apiClient';

const CompanySubscription = () => {
  const [orderId, setOrderId] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [signatureId, setSignatureId] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [showRecommendedModal, setShowRecommendedModal] = useState(false);
  const router = useRouter();

  const { user, setUser, setProfileUpdated } = useContext(AuthContext);
  const [userId, setuserId] = useState('');
  const [loading, setLoading] = useState();

  useEffect(() => {
    if (!user) {
      toast.error("Please log in to proceed with subscription.");
      return;
    }
    setuserId(user.company_id);

    if (!window.Razorpay) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, [user]);

  const deleteDueTransactions = async () => {
    if (userId) {
      setLoading(true);
      try {
        const res = await axios.post('https://5kh43xmxxl.execute-api.ap-south-1.amazonaws.com/dev/deleteDueTransactions', {
          command: "deleteDueTransactions",
          user_id: userId
        }, {
          headers: {
            'x-api-key': 'k1xuty5IpZ2oHOEOjgMz57wHfdFT8UQ16DxCFkzk',
          }
        });
      } catch (err) {
        console.error("An error occurred while deleting due transactions subscriptions.");
      } finally {
        setLoading(false);
      }
    }
  };

  const packages = [
    {
      name: 'Basic',
      price: 'Rs. 699',
      amount: 699,
      validity: '30',
      features: [true, true, true, true, true, true, true, true, true],
    },
    {
      name: 'Premium',
      price: '7689',
      amount: 7689,
      validity: '365',
      features: [true, true, true, true, true, true, true, true, true],
      originalPrice: '8388',
      savings: '699',
      offerText: 'Get 1 Month FREE!'
    }
  ];


  const featuresList = [
    'Job updates',
    'Premium knowledge resources',
    'Access to companies and product information',
    'Access to latest biomedical events and exhibitions',
    'Unlimited access to forum',
    'Enhanced job portal features',
    'Professional networking',
    'Priority customer support',
    'Exclusive access to talent',
    'Company profile enhancements',
  ];

  const handleSubscribeClick = () => {
    setShowRecommendedModal(true);
  };

  const proceedWithYearly = () => {
    setShowRecommendedModal(false);
    initiatePayment(packages[1]);
  };

  const proceedWithMonthly = () => {
    setShowRecommendedModal(false);
    initiatePayment(packages[0]);
  };

  const initiatePayment = async (pkg) => {
    setSelectedPackage(pkg);
    try {
      const response = await axios.post('https://5kh43xmxxl.execute-api.ap-south-1.amazonaws.com/dev/razorpay', {
        command: 'razorpay',
        user_id: userId,
        amount: pkg.amount,
        currency: 'INR',
        plan_type: pkg.name,
      }, {
        headers: {
          'x-api-key': 'k1xuty5IpZ2oHOEOjgMz57wHfdFT8UQ16DxCFkzk',
        }
      });
      const order = response.data.order;
      setOrderId(order.id);

      const options = {
        key: 'rzp_live_l3vOFR4C3UPqLa', // Use your Razorpay live/test key here
        amount: order.amount,
        currency: order.currency,
        name: 'BME BHARAT',
        description: 'BME BHARAT Transaction',
        image: 'https://bmebharat.com/logo.png',
        order_id: order.id,
        prefill: {
          name: user?.company_name || 'Your Name',
          email: user?.company_email_id || 'email@example.com',
          contact: user?.company_contact_number
        },
        notes: {
          address: 'BME BHARAT Office Address',
        },
        theme: {
          color: '#3399cc',
        },
        handler: (response) => {
          // Handle successful payment
          setPaymentId(response.razorpay_payment_id);
          setSignatureId(response.razorpay_signature);
          verifyPayment(response);
        },
        modal: {
          ondismiss: function () {
            toast.error("Payment cancelled.");
            deleteDueTransactions()
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error("Error during payment initiation:", error);

      toast.error("Failed to create order. Please try again.");
      deleteDueTransactions()
    }
  };
 useEffect(() => {
    if (showRecommendedModal) {
      document.body.style.overflow = "hidden"; // prevent scrolling
    } else {
      document.body.style.overflow = "auto"; // restore scrolling
    }

    // cleanup on unmount
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showRecommendedModal]);
  const verifyPayment = async (paymentData) => {
    try {
      const verifyResponse = await axios.post('https://5kh43xmxxl.execute-api.ap-south-1.amazonaws.com/dev/verifyPayment', {
        command: 'verifyPayment',
        razorpay_order_id: paymentData.razorpay_order_id,
        razorpay_payment_id: paymentData.razorpay_payment_id,
        razorpay_signature: paymentData.razorpay_signature,
      }, {
        headers: {
          'x-api-key': 'k1xuty5IpZ2oHOEOjgMz57wHfdFT8UQ16DxCFkzk',
        }
      });


      if (verifyResponse.data.statusCode === 200) {
        setProfileUpdated(true)
        toast.success("Company profile updated successfully");
        const res = await apiClient.post('/getCompanyDetails', {
          command: "getCompanyDetails",
          company_id: user.company_id,
        })
        const updatedUser = res.data.status_message;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setProfileUpdated(true);
        setTimeout(() => {
          window.location.href = "https://bmebharat.com";
        }, 500);
      } else {
        toast.error("Payment verification failed. Please try again.");
        deleteDueTransactions()


      }
    } catch (error) {
      console.error("Payment verification error:", error);
      toast.error("Payment verification failed. Please try again.");
      deleteDueTransactions()
    }
  };
  if (loading) {
    return <Loader />;
  }

  return (
<div className="min-h-screen w-full bg-[#f5f5f5] flex justify-center items-start px-4 sm:px-6 md:px-0">
      {/* Special Offer Modal */}
      {showRecommendedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-bme_white rounded-xl p-6 max-w-sm w-full mx-4 shadow-lg relative">
            <div className="absolute top-3 -left-10 bg-yellow-400 text-bme_blue px-3 py-1 font-bold transform -rotate-45 z-10 rounded-md shadow-md">
              BEST VALUE
            </div>

            <button
              className="absolute top-3 right-3 p-1 rounded-full bg-gray-100 dark:bg-black hover:bg-gray-200"
              onClick={() => {
                setShowRecommendedModal(false)
                proceedWithMonthly()
                }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-bme_blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>

            <h2 className="text-2xl font-bold text-center mt-4">
              Special Offer: Get 1 Month <span className="font-bold text-bme_blue">FREE!</span>
            </h2>

            <p className="font-bold text-center mt-4">
              Subscribe to the BME Bharat app
            </p>
            <p className="font-bold text-center">
              for 12 months and pay for only 11!
            </p>

            <div className="bg-blue-50 rounded-xl p-4 my-4 w-full text-center">
              <p className="text-gray-500 line-through">
                ₹699 x 12 = ₹8388
              </p>
              <p className="text-xl font-bold text-green-700 mt-1">
                ₹7689 <span className="text-sm font-medium text-green-600">(Save ₹699)</span>
              </p>
            </div>

            <p className="text-gray-600 dark:text-white text-center">
              Enjoy uninterrupted access for a full year!
            </p>
            <p className="text-gray-600 dark:text-white text-center mb-6">
              Limited-time offer – <span className="font-bold">Grab it now!</span>
            </p>

            <div className="flex flex-col space-y-3">
              <button
                onClick={proceedWithYearly}
                className="bg-bme_blue text-wh text-white font-semibold py-3 px-4 rounded-lg"
              >
                Get Yearly Plan (₹7689)
              </button>
              <button
                onClick={proceedWithMonthly}
                className="text-gray-500 dark:text-white hover:text-gray-700 font-medium py-2 text-sm"
              >
                No thanks, continue with <span className="font-bold hover:underline">Basic</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Subscription Card */}
   <div className="bg-bme_white rounded-3xl md:max-w-lg w-full overflow-hidden border border-bme_blue shadow-black shadow-md my-10 transition-transform transform hover:scale-[1.015] hover:drop-shadow-2xl">
    
    <div className="bg-gradient-to-r bg-bme_white p-6 md:p-8 md:py-6 flex flex-col md:flex-row items-center justify-center border-b border-bme_blue">
      <div>
        <h2 className="text-3xl md:text-3xl font-bold text-bme_blue font-[Calibri]">Subscription</h2>
        <p className="text-xl mt-1 text-bme_blue text-center">Validity - 30 days</p>
      </div>
    </div>

    <div className="px-6 py-4 border-b border-blue-200">
      <div className="text-center mt-4 md:mt-0">
        <span className="text-[42px] text-bme_blue font-[Calibri]">₹ 699</span>
      </div>
    </div>

    <div>
      {featuresList.map((feature, index) => (
        <div
          key={index}
          className="flex items-center justify-start mb-4 gap-6 px-6 py-2 bg-bme_grey"
        >
          <img src='/assets/images/tickmark.png' alt='tickmark' className='w-10' />
          <span className="text-text_grey text-left">{feature}</span>
        </div>
      ))}
    </div>

    <div className="text-center px-6 py-6 flex justify-center items-center -mt-4">
      <button
        onClick={handleSubscribeClick}
        className="bg-bme_white text-bme_blue text-lg font-semibold px-6 py-2 rounded-full transition-transform transform hover:scale-[1.015] flex justify-center items-center gap-2 border border-bme_blue hover:shadow-md hover:shadow-black"
      >
        Buy Now
      </button>
    </div>
  </div>


      <CustomToastContainer />
    </div>
  );
};

export default CompanySubscription;