import { Suspense } from "react";
import Loader from "@/app/components/Loader";
import apiClient from "@/app/utils/apiClient";
import extractPlainTextFromHTML from "@/app/utils/extractPlainTextFromHTML";
import ForumPageDup from "./ForumPageDup";
import NavbarHome from "@/app/components/Navbars/NavbarHome";
import FooterHome from "@/app/components/Footers/FooterHome";

const fetchPosts = async (forum_id) => {
  try {
    const response = await apiClient.post("/getForumPost", {
      command: "getForumPost",
      forum_id: forum_id
    });

    const forumPost = response.data.response;
    const forumData = response.data.response;
    const noPostsFound = forumData?.length === 0 || forumData === undefined;
    const urlsObject = {};
    const urlsObjectProfile = {};
    let author_image_url = "";
    let thumbnail_image_url = "";
    let post_image_url = "";

    // Fetch images for posts and authors
    await Promise.all(
      forumData.map(async (post) => {
        if (post?.fileKey) {
          try {
            const res = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
              command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
              key: post?.fileKey,
            });
            const img_url = res.data;
            if (img_url) {
              urlsObject[post?.forum_id] = img_url;
              post_image_url = img_url;
              thumbnail_image_url = img_url;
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
              thumbnail_image_url = img_url;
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
              urlsObjectProfile[post?.forum_id] = img_url;
              author_image_url = img_url;
            }
          } catch (error) {
            console.error("Error getting signed URL for post:", error);
          }
        }
      })
    );

    return {
      forumPost,
      forumData,
      post_image_url,
      author_image_url,
      thumbnail_image_url,
      noPostsFound
    };
  } catch (error) {
    console.error("Error fetching posts", error);
    return null;
  }
};



export async function generateMetadata({ params }) {
  const { forum_id } = await params;
  const response = await fetchPosts(forum_id);

  if (!response || !response.forumData || response.forumData.length === 0) {
    return {
      title: 'Error: Forum not found',
      openGraph: {
        title: 'Error: Forum not found',
        description: 'This post was removed by the author.',
        images: {
          url: 'https://bmebharat.com/logo_og(1200_630).png'
        },
        url: `https://bmebharat.com`,
      },
      twitter: {
        title: 'Error: Forum not found',
        description: 'This post was removed by the author.',
        images: {
          url: 'https://bmebharat.com/logo_og(1200_630).png'
        },
        card: 'summary_large_image',
      },
    };
  }

  const { forumData, thumbnail_image_url } = response;

  let postUrl
  if (forumData[0]?.isTrending === "yes") {
    postUrl = `https://bmebharat.com/trending/comment/${forumData[0]?.forum_id}`;
  } else {
    postUrl = `https://bmebharat.com/latest/comment/${forumData[0]?.forum_id}`;
  }

  const plainBody = extractPlainTextFromHTML(forumData[0]?.forum_body || '', 140);
  const titleSnippet = extractPlainTextFromHTML(forumData[0]?.forum_body || '', 60);
  return {
    title: `${forumData[0].author} | ${titleSnippet}` || 'Forum post',
    openGraph: {
      images: {
        url: thumbnail_image_url || 'https://bmebharat.com/logo_og(1200_630).png',
      },
      title: titleSnippet || 'Forum post',
      description: plainBody || 'No description available.',
      url: postUrl,
    },
    twitter: {
      images: {
        url: thumbnail_image_url || 'https://bmebharat.com/logo_og(1200_630).png',
      },
      title: titleSnippet || 'Forum post',
      description: plainBody || 'No description available.',
      card: 'summary_large_image',
    },
  };
}

const forumSection = async ({ params }) => {
  const { forum_id } = await params;
  const [response01] = await Promise.all([
    fetchPosts(forum_id)
  ])


  const {
    forumPost = [],
    post_image_url = '',
    author_image_url = '',
    thumbnail_image_url = '',
  } = response01;

  return (
    <>
      <Suspense fallback={<div><Loader /></div>}>
        <NavbarHome />
        <ForumPageDup
          forum={forumPost}
          forum_id={forum_id}
          post_image_url={post_image_url}
          author_image_url={author_image_url}
          thumbnail_image_url={thumbnail_image_url}
        />
        <FooterHome />
      </Suspense>
    </>
  );
};

export default forumSection