import React, { Suspense } from 'react'
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import AdminUserList from './UsersList';

const fetchAllUsersDetails = async () => {
    let allPosts = []
    const imageUrls = {}
    try {
        const response = await apiClient.post('/getCurrentUsers', { command: 'getCurrentUsers' });
        if (response.data.status === 'success') {
            const users = response.data.response;

            const sort_user = users
                .filter(user => user.user_type === "users")
                .sort((a, b) => b.user_created_on - a.user_created_on);

            allPosts = sort_user;

            const urlsObject = {};
            await Promise.all(
                users.map(async (post) => {
                    if (post.fileKey) {
                        try {
                            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                                key: post.fileKey,
                            });
                            const img_url = res.data;
                            if (img_url) {
                                urlsObject[post.user_id] = img_url;
                                imageUrls[post.user_id] = img_url;
                            }
                        } catch (error) {
                            console.error('Error getting signed URL for post:', error);
                        }
                    }
                })
            );

        } else {
            console.error('API Error:', response.data.status_message);
        }
        return {
            allPosts,
            imageUrls
        }
    } catch (error) {
        console.error('Error fetching posts:', error);
        return {
            allPosts: [],
            imageUrls: {}
        }
    }
};


const page = async () => {
    const { allPosts, imageUrls } = await fetchAllUsersDetails();

    return (
        <Suspense fallback={<><Loader /></>}>
            <AdminUserList
                    allPosts = {allPosts}
                    imageUrls = {imageUrls}
            />
        </Suspense>
    )
}

export default page