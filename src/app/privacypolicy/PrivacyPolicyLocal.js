'use client'
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useContext } from "react";
import {
  FaHandsHelping,
  FaLock,
  FaComments,
  FaFingerprint,
} from "react-icons/fa";
import { AuthContext } from "../context/AuthContext";

const PrivacyPolicyLocal = () => {
  const router = useRouter()
  const { user } = useContext(AuthContext)
  const user_type = user?.user_type

  return (
    <><div className="max-w-bme bg-bme_white rounded-lg p-3 shadow-md mt-5  mx-auto w-[90%] md:w-3/4 lg:w-[80%]">
      <Head>
        <title>BME Bharat Guidelines | Privacy policy</title>
        <meta property="og:title" content=">BME Bharat Guidelines | Privacy policy"></meta>
        <meta property="og:description" content="An innovative platform fostering knowledge sharing and collaboration in biomedical engineering. Empowering the next generation of engineers to drive advancements in healthcare technology." />
        <meta property="og:url" content="https://bmebharat.com/privacypolicy" />
      </Head>
      <h1 className="text-center custom-h1 mb-2">Privacy policy</h1>
      <hr className="my-2" />
      <p className=" text-[12px] leading-6 text-justify">
        Effective Date: 01 July 2024
        <br />
        This Privacy policy outlines how B M E Bharat ("we," "us," or "our")
        collects, uses, discloses, and protects the personal information of
        users of our biomedical engineering app B M E Bharat. We are committed
        to safeguarding your privacy and ensuring the security of your
        personal data. By using the App, you agree to the terms and practices
        described in this Privacy policy.
        <br />
        <br />

        <strong className=" text-[12px] font-bold">
          Information We Collect:
        </strong>
        <br />
        User-Provided Information: We may collect information that you
        voluntarily provide when using our App, including but not limited to:
        <br />
        Your name
        <br />
        Email address
        <br />
        Contact information
        <br />
        Profile information
        <br />
        Content you submit, post, or share on the App
        <br />
        <br />
        <strong className=" text-[12px] font-bold">
          Automatically Collected Information:
        </strong>     <br />
        We may automatically collect
        information about your usage of the App, such as: Device information
        (e.g., device type, operating system) Log data (e.g., IP address,
        browser type, date and time of access) Location data (if you enable
        location services)
        <br />
        <br />

        <strong className=" text-[12px] font-bold">
          How We Use Your Information:
        </strong>
        <br />
        We use the collected information for the following purposes:
        <br /> To provide and maintain the App.
        <br /> To personalize and improve your experience with the App.
        <br />To communicate with you, including sending notifications, updates, and important communications about your account and our services. This includes push notifications, which may be used to share updates, reminders, or critical alerts. You can manage your notification preferences through your device settings.
        <br />To respond to your requests, comments, or questions.
        <br />To analyze user trends and preferences to enhance the App's features and content.
        To fulfill legal and regulatory obligations.

        <br />
        <br />

        <strong className=" text-[12px] font-bold">
          Sharing of Your Information:
        </strong>
        <br />
        We do not sell, trade, or rent your personal information to third
        parties. However, we may share your information with: Service
        providers and third-party vendors who assist us in operating and
        maintaining the App. Legal authorities or other entities when required
        to comply with the law or protect our rights and interests.
        <br />
        <br />

        <strong className=" text-[12px] font-bold">
          Your Choices and Controls:
        </strong>
        <br />
        You have certain rights and choices regarding your personal
        information: <br /> You can review and update your account information at any
        time.  <br />You may opt out of receiving marketing communications from us. <br />
        You can disable location services through your device settings. <br />
        {/* You can request the deletion of your account and associated data by clicking on the <a href="/delete_account" className="text-[12px]">Delete Account</a> link.
     */}

        <br />
        <strong className=" text-[12px] font-bold">
          Opt-Out Procedure
        </strong>
        <br />
        If you wish to withdraw your consent for the use and disclosure of your personal information as outlined in this policy, or if you want your data to be deleted, please write to us at admin@bmebharat.com or bmebharat@gmail.com.
        We will process your request promptly. <br /> Please note: <br />
        Your request shall take effect no later than Five (5) business days from the receipt of your request. <br />
        After processing, we will no longer use your personal data for any processing activities unless it is required to comply with our legal obligations. <br />
        Upon withdrawing your consent, some or all of our services may no longer be available to you. <br />
        We value your privacy and will ensure your request is handled with care. <br />
        Also, you can request the deletion of your account and associated data by clicking on the <Link href={user_type === "users" ? "/user-dashboard/profile/delete_account" : user_type === "company" ? "/company-dashboard/profile/delete_account" : "#"} className="text-[12px] text-blue-500 underline">Delete Account</Link> link.
        <br />
        <br />
        <strong className=" text-[12px] font-bold">
          Security:
        </strong>
        <br />
        We take reasonable measures to protect your information from
        unauthorized access, disclosure, alteration, or destruction. However,
        no method of transmission over the internet or electronic storage is
        entirely secure. We cannot guarantee the absolute security of your
        data.
        <br />
        <br />

        <strong className=" text-[12px] font-bold">
          Children's Privacy:
        </strong>
        <br />
        Our App is not intended for children under the age of 13. We do not
        knowingly collect personal information from individuals under the age
        of 13. If you believe we have inadvertently collected such
        information, please contact us to have it removed.
        <br />
        <br />

        <strong className=" text-[12px] font-bold">
          Changes to this Privacy policy:
        </strong>
        <br />
        We may update this Privacy policy to reflect changes in our practices
        or for other operational, legal, or regulatory reasons. We will
        provide notice of any material changes and obtain your consent if
        required by applicable laws.
        <br />
        <br />

        <strong className=" text-[12px] font-bold">
          Contact Us:
        </strong>
        <br />
        If you have any questions, concerns, or requests related to this
        Privacy policy If you have questions or concerns about our legal
        compliance specific to Bharat or require assistance related to legal
        matters
        <br />
        <br />
        please contact us at Email{" "}
        admin@bmebharat.com or{" "}
        bmebharat@gmail.com or Phone
        Number +91 8310491223.
        <br />
        By using our App, you consent to the practices described in this
        Privacy policy. Please review this policy regularly to stay informed
        about how we handle your personal information.
      </p>
    </div>
      <div className="flex w-full items-center justify-center my-4  ">
        <button
          className="custom-btn bg-bme_white"
          onClick={() => {
            router.back()
          }}
        >
          Back
        </button>
      </div></>

  );
};

export default PrivacyPolicyLocal;
