
import dynamic from 'next/dynamic';
import Banner01 from "../Banners/Banner01";
import Banner03 from "../Banners/Banner03";
import { AccordianFAQ } from '../FAQ/AccordianFAQ';
import UsersHome from "../UsersHome"



// Main component
const UserHome = () => {
  return (
    <div className="max-w-screen bg-[#f5f5f5] m-0">
      {/* Top Banner */}
      <Banner01 />

      <UsersHome />
      {/* Middle Banner */}
      <Banner03 />

      {/* FAQ */}
      <AccordianFAQ />
    </div>
  );
};

export default UserHome;
