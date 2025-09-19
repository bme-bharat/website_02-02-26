import { Suspense } from "react";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import Client_GlobalResourcePage from "./Client_GlobalResourcePage";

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
    let thumbanail_image_url = ""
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
      fileKey: resourceData[0]?.fileKey || '',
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
  const { resource_id } = params;

  const response = await fetchPosts(resource_id); // Make sure this is server-compatible

  if (
    !response ||
    !Array.isArray(response.resourceData) ||
    response.resourceData.filter(item => item != null).length === 0
  ) {
    return {
      title: 'Error: resource not found',
      openGraph: {
        title: 'Error: resource not found',
        description: 'This resource was removed by the author.',
        images: [
          {
            url: 'https://bmebharat.com/logo_og(1200_630).png',
          },
        ],
        url: `https://bmebharat.com/Resource/${resource_id}`,
      },
      twitter: {
        title: 'Error: resource not found',
        description: 'This resource was removed by the author.',
        images: [
          {
            url: 'https://bmebharat.com/logo_og(1200_630).png',
          },
        ],
        card: 'summary_large_image',
      },
    };
  }

  const { resourceData, thumbanail_image_url, fileKey } = response;
  let finalThumbnail = thumbanail_image_url || 'https://bmebharat.com/logo_og(1200_630).png';

  if (fileKey) {
    const extension = fileKey.split('.').pop()?.toLowerCase();
    const docExtensions = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'];
    if (extension && docExtensions.includes(extension)) {
      switch (extension) {
        case 'pdf':
          finalThumbnail = 'https://d106w2wab326cr.cloudfront.net/defaultImages/pdf-defaultImage.jpg';
          break;
        case 'doc':
        case 'docx':
          finalThumbnail = 'https://d106w2wab326cr.cloudfront.net/defaultImages/word-defaultImage.jpg';
          break;
        case 'xls':
        case 'xlsx':
          finalThumbnail = 'https://d106w2wab326cr.cloudfront.net/defaultImages/xlxs-defaultImage.jpg';
          break;
        default:
          finalThumbnail = 'https://d106w2wab326cr.cloudfront.net/file-defaultImage.png';
      }
    }
  }

  try {
    const imgResponse = await fetch(finalThumbnail, { method: 'HEAD' });
    if (!imgResponse.ok) {
      finalThumbnail = 'https://bmebharat.com/logo_og(1200_630).png';
    }
  } catch (error) {
    finalThumbnail = 'https://bmebharat.com/logo_og(1200_630).png';
  }

  const author = resourceData[0]?.author ?? '';
  const body = resourceData[0]?.resource_body ?? '';
  const title = author && body ? `${author} | ${body}` : 'Resource';

  return {
    title,
    openGraph: {
      title,
      description: body || 'No description available.',
      images: [
        {
          url: finalThumbnail,
          width: 1200,
          height: 630,
          alt: title,
        }
      ],
      url: `https://bmebharat.com/Resource/${resource_id}`,
    },
    twitter: {
      title,
      description: body || 'No description available.',
      images: [
        {
          url: finalThumbnail,
          width: 1200,
          height: 630,
          alt: title,
        }
      ],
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
          resource_id={resource_id}
          post_image_url={post_image_url}
          author_image_url={author_image_url}
          noPostsFound={noPostsFound}
        />
      </Suspense>
    </>
  );
};

export default GlobalResourcePage;