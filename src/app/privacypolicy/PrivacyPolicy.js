'use client'
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

const PrivacyPolicy = () => {
  const router = useRouter()

  return (
   <>
  <div className="max-w-bme bg-bme_white rounded-lg p-3 shadow-md mt-5 mx-auto w-[90%] md:w-3/4 lg:w-[80%]">
    <Head>
      <title>BME Bharat Guidelines | Privacy policy</title>
      <meta property="og:title" content="BME Bharat Guidelines | Privacy policy" />
      <meta
        property="og:description"
        content="An innovative platform fostering knowledge sharing and collaboration in biomedical engineering."
      />
      <meta property="og:url" content="https://bmebharat.com/privacypolicy" />
    </Head>

    <h1 className="text-center custom-h1 mb-2">Privacy policy</h1>
    <hr className="my-2" />

    <div className="text-[12px] leading-6 text-justify text-gray-600 space-y-3">

      <p>Effective Date: 01 July 2024</p>

      <p>
        This Privacy policy outlines how B M E Bharat ("we," "us," or "our")
        collects, uses, discloses, and protects the personal information of users
        of our biomedical engineering app B M E Bharat.
      </p>

      <p>
        We are committed to safeguarding your privacy and ensuring the security
        of your personal data. By using the App, you agree to the terms and
        practices described in this Privacy policy.
      </p>

      <p className="font-semibold text-black">Information We Collect:</p>

      <p>
        User-Provided Information: We may collect information that you voluntarily
        provide when using our App, including but not limited to:
      </p>

      <ul className="list-disc pl-5">
        <li>Your name</li>
        <li>Email address</li>
        <li>Contact information</li>
        <li>Profile information</li>
        <li>Content you submit, post, or share on the App</li>
      </ul>

      <p className="font-semibold text-black">Automatically Collected Information:</p>

      <p>
        Device information, log data (IP address, browser type, date and time of
        access), and location data (if enabled).
      </p>

      <p className="font-semibold text-black">How We Use Your Information:</p>

      <ul className="list-disc pl-5">
        <li>To provide and maintain the App</li>
        <li>To personalize and improve your experience</li>
        <li>To communicate with you via notifications and updates</li>
        <li>To respond to your requests and questions</li>
        <li>To fulfill legal and regulatory obligations</li>
      </ul>

      <p className="font-semibold text-black">Sharing of Your Information:</p>

      <p>
        We do not sell, trade, or rent your personal information. We may share it
        with service providers or legal authorities when required.
      </p>

      <p className="font-semibold text-black">Your Choices and Controls:</p>

      <ul className="list-disc pl-5">
        <li>Review and update your account information</li>
        <li>Opt out of marketing communications</li>
        <li>Disable location services via device settings</li>
      </ul>

      <p className="font-semibold text-black">Opt-Out Procedure:</p>

      <p>
        You may withdraw consent by writing to
        <span className="font-medium"> admin@bmebharat.com </span>
        or
        <span className="font-medium"> bmebharat@gmail.com</span>.
      </p>

      <p>
        You can also request deletion of your account via{" "}
        <Link href="/delete_account" className="text-blue-500 underline">
          Delete Account
        </Link>.
      </p>

      <p className="font-semibold text-black">Security:</p>

      <p>
        We take reasonable measures to protect your data, but no method of
        transmission is completely secure.
      </p>

      <p className="font-semibold text-black">Children's Privacy:</p>

      <p>
        Our App is not intended for children under 13. If such data is collected
        inadvertently, please contact us.
      </p>

      <p className="font-semibold text-black">Changes to this Privacy policy:</p>

      <p>
        We may update this policy periodically. Material changes will be notified
        as required by law.
      </p>

      <p className="font-semibold text-black">Contact Us:</p>

      <p>
        Email: admin@bmebharat.com, bmebharat@gmail.com <br />
        Phone: +91 8310491223
      </p>

      <p>
        By using our App, you consent to this Privacy policy. Please review it
        regularly.
      </p>

    </div>
  </div>

  <div className="flex w-full items-center justify-center my-4">
    <button
      className="custom-btn bg-bme_white"
      onClick={() => router.back()}
    >
      Back
    </button>
  </div>
</>

    
  );
};

export default PrivacyPolicy;
