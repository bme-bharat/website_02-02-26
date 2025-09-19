import React, { Suspense } from 'react'
import AdminUserDetails from './UserDetails';



const page = async ({ params }) => {
    const user_id = decodeURIComponent(params.user_id);
    return (
            <AdminUserDetails
                user_id={user_id}
            />
    )
}

export default page