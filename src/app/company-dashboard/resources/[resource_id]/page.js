import { Suspense } from "react";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import Client_GlobalResourcePage from "./Client_GlobalResourcePage";
import extractPlainTextFromHTML from "@/app/utils/extractPlainTextFromHTML";

const fetchPosts = async (resource_id) => {
  try {
    const response = await apiClient.post("/getAllResourcePosts", {
      command: "getAllResourcePosts",
    });

    const Allresources = response.data.response;
    const resourceData = [response.data.response.find(post => post?.resource_id === resource_id)];

    const noPostsFound = !(response.data.response.find(post => post?.resource_id === resource_id))
    const urlsObject = {};
    const urlsObjectProfile = {};
    let author_image_url = "";
    let post_image_url = "";
    let thumbanail_image_url = "";

    // Fetch images for posts and authors
    await Promise.all(
      resourceData.map(async (post) => {
        if (post?.fileKey) {
          try {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post?.fileKey,
            });
            const img_url = res.data;
            if (img_url) {
              urlsObject[post?.resource_id] = img_url;
              post_image_url = img_url;
              thumbanail_image_url = img_url;

            }
          } catch (error) {
            console.error("Error getting signed URL for post:", error);
          }
        }
        if (post?.fileKey?.endsWith('.mp4')) {
          const fileKey = `thumbnail-${post?.fileKey}`
          try {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: fileKey,
            });
            const img_url = res.data;
            if (img_url) {
              urlsObject[post?.forum_id] = img_url;
              thumbanail_image_url = img_url;
            }
          } catch (error) {
            console.error("Error getting signed URL for post:", error);
          }
        }
        if (post?.author_fileKey) {
          try {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post?.author_fileKey,
            });
            const img_url = res.data;
            if (img_url) {
              urlsObjectProfile[post?.resource_id] = img_url;
              author_image_url = img_url;
            }
          } catch (error) {
            console.error("Error getting signed URL for post:", error);
          }
        }
      })
    );

    return {
      Allresources,
      resourceData,
      post_image_url,
      author_image_url,
      thumbanail_image_url,
      noPostsFound
    };
  } catch (error) {
    console.error("Error fetching posts", error);
    return null;
  }
};

export async function generateMetadata({ params }) {
  const { resource_id } = await params;
  const response = await fetchPosts(resource_id);

  if (!response || !response.resourceData || response.resourceData.length === 0) {
    return {
      title: 'Error: resource not found',
      openGraph: {
        title: 'Error: resource not found',
        description: 'No resource data found.',
        images: {
          url: 'https://bmebharat.com/logo_og(1200_630).png'
        },
        url: `https://bmebharat.com/Resource/${resource_id}`,
      },
      twitter: {
        title: 'Error: resource not found',
        description: 'No resource data found.',
        images: {
          url: 'https://bmebharat.com/logo_og(1200_630).png'
        },
        card: 'summary_large_image',
      },
    };
  }

  const { resourceData, thumbanail_image_url } = response;

  const plainBody = extractPlainTextFromHTML(resourceData[0]?.resource_body || '', 140);
  const titleSnippet = extractPlainTextFromHTML(resourceData[0]?.resource_body || '', 60);

  return {
    title: `${resourceData[0]?.author} | ${titleSnippet}` || 'Resource',
    openGraph: {
      title: `${resourceData[0]?.author} | ${titleSnippet}` || 'Resource',
      description: plainBody || 'No description available.',
      images: {
        url: thumbanail_image_url || 'https://bmebharat.com/logo_og(1200_630).png'
      },
      url: `https://bmebharat.com/Resource/${resource_id}`,
    },
    twitter: {
      title: `${resourceData[0]?.author} | ${titleSnippet}` || 'Resource',
      description: plainBody || 'No description available.',
      images: {
        url: thumbanail_image_url || 'https://bmebharat.com/logo_og(1200_630).png'
      },
      card: 'summary_large_image',
    },
  };
}

const GlobalResourcePage = async ({ params }) => {
  const { resource_id } = await params;

  const [response01] = await Promise.all([
    fetchPosts(resource_id)
  ])


  const {
    Allresources = [],
    resourceData = [],
    post_image_url = '',
    author_image_url = '',
    noPostsFound = ''
  } = response01;

  return (
    <>
      <Suspense fallback={<div><Loader /></div>}>
        <Client_GlobalResourcePage
          resource={Allresources}
          post={resourceData}
          post_image_url={post_image_url}
          author_image_url={author_image_url}
          noPostsFound={noPostsFound}
        />
      </Suspense>
    </>
  );
};

export default GlobalResourcePage;
