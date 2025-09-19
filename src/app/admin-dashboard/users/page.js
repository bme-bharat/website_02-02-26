import React, { Suspense } from 'react'
import Loader from '@/app/components/Loader';
import apiClient from '@/app/utils/apiClient';
import AdminUserList from './UsersList';
import apiClientAdmin from '@/app/utils/ApiClientAdmin';

const fetchAllUsersDetails = async () => {
    let allPosts = []
    const imageUrls = {}
    let lastEvaluatedKey = ''
    let usersCount = ''
    try {
        const response = await apiClientAdmin.post('/adminGetAllUsers', { command: 'adminGetAllUsers', limit: 40 });
        if (response.data.status === 'success') {
            const users = response.data.response;

            allPosts = users;
            lastEvaluatedKey = response.data.lastEvaluatedKey || null
            usersCount = response.data.count || null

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
            imageUrls,
            lastEvaluatedKey,
            usersCount
        }
    } catch (error) {
        console.error('Error fetching posts:', error);
        return {
            allPosts: [],
            imageUrls: {},
            lastEvaluatedKey: '',
            usersCount: ''
        }
    }
};

const page = async () => {
    const { allPosts, imageUrls, lastEvaluatedKey, usersCount } = await fetchAllUsersDetails();

    return (
        <Suspense fallback={<><Loader /></>}>
            <AdminUserList
                initialUsers={allPosts}
                initialImageUrls={imageUrls}
                initiallastEvaluatedKey={lastEvaluatedKey}
                usersCount={usersCount}
            />
        </Suspense>
    )
}

export default page

export const dynamic = "force-dynamic";