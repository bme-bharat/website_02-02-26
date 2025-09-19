import React from 'react'
import AdminUserList from './UsersList';

const page = async () => {

    return (
        <AdminUserList />
    )
}

export default page

export const dynamic = "force-dynamic";