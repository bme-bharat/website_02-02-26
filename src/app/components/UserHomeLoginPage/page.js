import dynamic from 'next/dynamic';

import NavbarHome from '../Navbars/NavbarHome';
import FooterAdmin from '../Footers/FooterHome';
import { AccordianFAQ } from '../FAQ/AccordianFAQ';
import BannerDummy from '../Banners/BannerDummy';
import BannerDummy02 from '../Banners/BannerDummy02';
import UserHomeClient from '../UserHomeClient';



// Main component
const UserHome = async () => {
  return (
    <div className="max-w-screen m-0 ">
      <NavbarHome />
 <BannerDummy />

  <UserHomeClient />


  <BannerDummy02 />
      <AccordianFAQ />

      <FooterAdmin />
    </div>
  );
};

export default UserHome;