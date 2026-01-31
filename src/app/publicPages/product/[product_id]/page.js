import NavbarHome from "@/app/components/Navbars/NavbarHome";
import ProductDetailsDup from "./ProductDetailsDup";
import FooterHome from "@/app/components/Footers/FooterHome";

const productSection = () => {
    return (
        <div>
            <NavbarHome />
            <ProductDetailsDup />
            <FooterHome />
        </div>
    );
}
export default productSection;