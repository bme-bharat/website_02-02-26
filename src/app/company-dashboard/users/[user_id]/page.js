import React, { Suspense } from 'react'
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import AdminUserDetails from './UserDetails';

const fetchUserData = async (user_id) => {
    let profile = ''
    let imgUrl = ''
    try {
        const response = await apiClient.post(
            '/getUserDetails',
            { command: 'getUserDetails', user_id: user_id }
        );
        profile = response.data.status_message;
        const profileKey = response.data.status_message?.fileKey
        const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
            command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
            key: profileKey,
        });
        if (res.status === 200) {
            imgUrl = res.data
        } else {
            imgUrl = ''
        }

        return {
            profile,
            imgUrl
        }
    } catch (error) {
        console.error('Error fetching user details:', error);
        return {
            profile: '',
            imgUrl: ''
        }
    }
};

const page = async ({params}) => {
    const user_id = decodeURIComponent(params.user_id);
    const { profile, imgUrl } = await fetchUserData(user_id)
    return (
        <Suspense fallback={<><Loader /></>}>
            <AdminUserDetails
                profile={profile}
                imgurl={imgUrl}
            />
        </Suspense>
    )
}

export default page