'use client'
import Head from "next/head";
import { useRouter } from "next/navigation";
import React from "react";


const Refunds = () => {
  const router = useRouter()

  return (
    <><div className="max-w-bme bg-bme_white rounded-lg p-3 shadow-md mt-5  mx-auto w-[90%] md:w-3/4 lg:w-[80%]">
      <Head>
        <title>BME Bharat Guidelines | Terms and Conditions</title>
        <meta property="og:title" content=">BME Bharat Guidelines | Terms and Conditions"></meta>
        <meta property="og:description" content="An innovative platform fostering knowledge sharing and collaboration in biomedical engineering. Empowering the next generation of engineers to drive advancements in healthcare technology." />
        <meta property="og:url" content="https://bmebharat.com/termsandconditions" />
      </Head>
      <h1 className="text-center custom-h1  mb-2">Terms and Conditions</h1>
      <hr className="my-2" />
      <p className=" text-[12px] leading-6 text-justify">
        Welcome to BME Bharat App. By accessing or using the App, you agree to be bound by these Terms and Conditions. If you do not agree to these Terms, please do not use the App.
        <br />
        <br />
        <p className=" text-[12px]  ">Use of the App:</p>
        <br />
        <p className=" text-[12px]  ">Eligibility:</p>
        You must be at least 13 years old to use the App. By using the App, you represent and warrant that you meet this age requirement.
        <br />
        <p className=" text-[12px]  ">License:</p>
        We grant you a limited, non-exclusive, non-transferable, revocable license to use the App for your personal, non-commercial use, subject to these Terms.
        <br />
        <br />
        <p className=" text-[12px]  ">Prohibited Conduct:</p>
        <br />
        <p className=" text-[12px]  ">You agree not to:</p>
        <ul className="list-disc ml-5  text-[12px] leading-6">
          <li className="text-[12px]">Use the App for any illegal purpose or in violation of any local, state, national, or international law.</li>
          <li className="text-[12px]">Attempt to gain unauthorized access to the App, other user accounts, or any computer systems or networks connected to the App.</li>
          <li className="text-[12px]">Transmit any viruses, worms, defects, Trojan horses, or any items of a destructive nature.</li>
          <li className="text-[12px]">Use the App to transmit unsolicited commercial emails ("spam").</li>
        </ul>
        <p className=" text-[12px]  ">User Accounts:</p>
        <br />
        <p className=" text-[12px]  ">Account Creation:</p>
        To use certain features of the App, you may need to create an account. You agree to provide accurate and complete information when creating your account.
        <br />
        <p className=" text-[12px]  ">Account Security:</p>
        You are responsible for maintaining the confidentiality of your account password and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
        <br />
        <p className=" text-[12px]  ">Privacy:</p>
        Our Privacy policy describes how we collect, use, and disclose information about you. By using the App, you agree to our Privacy policy.
        <br />
        <br />
        <p className=" text-[12px]  ">Intellectual Property:</p>
        <br />
        <p className=" text-[12px]  ">Ownership:</p>
        All content and materials available on the App, including but not limited to text, graphics, logos, and software, are the property of BME Bharat or its licensors and are protected by intellectual property laws.
        <br />
        <p className=" text-[12px]  ">Trademarks:</p>
        BME Bharat and all related names, logos, product and service names, designs, and slogans are trademarks of BME Bharat or its affiliates or licensors. You may not use such marks without the prior written permission of BME Bharat.
        <br />
        <br />
        <p className=" text-[12px]  ">Disclaimers and Limitation of Liability:</p>
        <br />
        <p className=" text-[12px]  ">No Medical Advice:</p>
        The App is provided for informational purposes only and is not intended as a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
        <br />
        <p className=" text-[12px]  ">Disclaimer of Warranties:</p>
        The App is provided on an "as is" and "as available" basis, without any warranties of any kind, either express or implied. We do not warrant that the App will be uninterrupted or error-free, that defects will be corrected, or that the App is free of viruses or other harmful components.
        <br />
        <p className=" text-[12px]  ">Limitation of Liability:</p>
        To the fullest extent permitted by law, we disclaim all liability, whether based in contract, tort (including negligence), strict liability, or otherwise, and will not be liable for any indirect, incidental, consequential, or punitive damages arising out of or related to your use of the App.
        <br />
        <p className=" text-[12px]  ">Changes to the Terms:</p>
        We reserve the right to modify these Terms at any time. Any changes will be effective immediately upon posting the updated Terms on the App. Your continued use of the App after the posting of the changes constitutes your acceptance of the changes.
        <br />
        <br />
        <p className=" text-[12px]  ">Contact Us:</p>
        <br />
        If you have questions or concerns about our legal compliance specific to Bharat or require assistance related to legal matters, please contact us at Email{" "}
        admin@bmebharat.com or{" "}
        bmebharat@gmail.com or Phone Number +91 8310491223.
      </p>
    </div><div className="flex w-full items-center justify-center my-4  ">
        <button
          className="custom-btn bg-bme_white"
          onClick={() => {
            router.back();
          } }
        >
          Back
        </button>
      </div></>
  );
};

export default Refunds;
