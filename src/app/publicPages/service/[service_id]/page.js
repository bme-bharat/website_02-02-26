import NavbarHome from "@/app/components/Navbars/NavbarHome";
import ServiceDetailsDup from "./ServiceDetailsDup";
import FooterHome from "@/app/components/Footers/FooterHome";

const serviceSection = () => {
  return (
    <>  
        <NavbarHome />
        <ServiceDetailsDup />
        <FooterHome />
    </>
  );
}   
export default serviceSection;