import { blogs } from "./constants/Data";
import apiClient from "./utils/apiClient";

function formatSitemapDate(epochSeconds) {
    const now = new Date();
    if (typeof epochSeconds !== 'number') return now.toISOString();

    const date = new Date(epochSeconds * 1000);
    return !isNaN(date.getTime()) ? date.toISOString() : now.toISOString();
}

export default async function sitemap() {
    const baseUrl = 'https://bmebharat.com';
    const now = new Date();

    const staticPages = [
        {
            url: `${baseUrl}`,
            lastModified: now.toISOString(),
            priority: 1.0,
        },
        {
            url: `${baseUrl}/about`,
            lastModified: new Date('2025-06-01').toISOString(),
            priority: 0.8,
        },
        {
            url: `${baseUrl}/blog`,
            lastModified: now.toISOString(),
            priority: 0.8,
        }
    ];

    // 2. Blog Posts
    let blogPostSitemap = [];
    try {
        if (!blogs || !Array.isArray(blogs)) {
            throw new Error("Blogs data is not an array");
        }

        blogPostSitemap = blogs.map(post => {
            const postDate = post.updated_at ? new Date(post.updated_at) : now;
            return {
                url: `${baseUrl}/blog/${post.slug}`,
                lastModified: !isNaN(postDate.getTime()) ? postDate.toISOString() : now.toISOString(),
                priority: 0.9,
            };
        });
    } catch (error) {
        console.error("Blog Sitemap generation error:", error);
    }

    // 3. Trending Forum Posts
    let trendingPostSitemap = [];
    try {
        const response = await apiClient.post("/getAllTrendingPosts", {
            command: "getAllTrendingPosts"
        });

        const posts = response.data.response;

        if (!Array.isArray(posts)) {
            throw new Error("Trending posts data is not an array");
        }

        trendingPostSitemap = posts.map(post => {
            const postDate = formatSitemapDate(post.posted_on)
            return {
                url: `${baseUrl}/trending/comment/${post?.forum_id}`,
                lastModified: postDate,
                priority: 0.9,
            };
        });
    } catch (error) {
        console.error("Trending Posts Sitemap generation error:", error);
    }

    // 4. Products
    let productsSitemap = [];
    try {
        const response = await apiClient.post("/getAllProducts", {
            command: "getAllProducts"
        });

        const products = response.data.response;

        if (!Array.isArray(products)) {
            throw new Error("products data is not an array");
        }

        productsSitemap = products.map(post => {
            const postDate = formatSitemapDate(post.posted_on)
            return {
                url: `${baseUrl}/product/${post?.company_id}/${post?.product_id}`,
                lastModified: postDate,
                priority: 0.9,
            };
        });
    } catch (error) {
        console.error("products Sitemap generation error:", error);
    }

    // 4. Products
    let jobsSitemap = [];

    try {
        const response = await apiClient.post("/getAllJobPosts", {
            command: "getAllJobPosts"
        });

        const jobs = response.data.response;

        if (!Array.isArray(jobs)) {
            throw new Error("jobs data is not an array");
        }

        jobsSitemap = jobs.map(post => {
            const postDate = formatSitemapDate(post.job_post_created_on)
            return {
                url: `${baseUrl}/jobs/post/${post?.post_id}`,
                lastModified: postDate,
                priority: 0.9,
            };
        });
    } catch (error) {
        console.error("jobs Sitemap generation error:", error);
    }

    // Final return
    return [...staticPages, ...blogPostSitemap, ...trendingPostSitemap, ...productsSitemap, ...jobsSitemap];
}
