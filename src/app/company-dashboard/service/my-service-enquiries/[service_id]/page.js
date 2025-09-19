
import { Suspense } from "react";
import Loader from "@/app/components/Loader";
import CompanyServiceEnquiryList from "./CompanyServiceEnquiryList";

async function page({ params }) {
  const { service_id } = await params;
  if (service_id) {
    return (
      <Suspense fallback={<><Loader /></>}>
        <CompanyServiceEnquiryList
          service_id={service_id}
        />
      </Suspense>
    )
  } else {
    return <div><Loader /></div>;
  }
}

export default page