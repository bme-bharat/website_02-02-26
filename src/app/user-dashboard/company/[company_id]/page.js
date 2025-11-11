
import React from 'react'
import CompanyDetails from './CompanyDetails';  

const page = async ({ params }) => {
    const { company_id } = await params
    return (
        <CompanyDetails
            company_id={company_id}
        />
    )
}

export default page