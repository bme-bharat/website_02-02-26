import React, { Suspense } from 'react'
import CompanyGetJobseekerDetails from './CompanyGetJobAppliedseekerDetails';
import apiClient from '@/app/utils/apiClient';
import Loader from '@/app/components/Loader';
import CompanyGetJobAppliedseekerDetails from './CompanyGetJobAppliedseekerDetails';

    const fetchJobProfile = async (user_id) => {
        let posts = ''
        let imageUrl = ''
      try {
        const response = await apiClient.post(
          '/getJobProfiles',
          { command: 'getJobProfiles', user_id: user_id }
        );
        posts = response?.data?.response[0]
        const fileKey = response?.data?.response[0]?.fileKey
        if(fileKey) {
            const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: fileKey,
              });
              if (response.status === 200) {
                imageUrl = response?.data
             
              } else {
                console.error("Invalid response data:", response.data);
                imageUrl = ''
              }
        }

        return {
            posts,
            imageUrl
        }

      } catch (error) {
        console.error('Error fetching the job profile:', error);
        return {
            posts : [],
            imageUrl : ''
        }
      }
    }

  

const page = async ({params}) => {

  const user_id = decodeURIComponent(params.user_id);

    const {posts, imageUrl} = await fetchJobProfile(user_id)

  return (
   <Suspense fallback={<><Loader/></>}>
    <CompanyGetJobAppliedseekerDetails
      posts = {posts}
      imageUrl = {imageUrl}
    />
   </Suspense>
  )
}

export default page