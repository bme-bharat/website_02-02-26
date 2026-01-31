import { blogs } from "./constants/Data";
import apiClient from "./utils/apiClient";
export const dynamic = "force-dynamic";


function formatSitemapDate(epochSeconds) {
  const now = new Date();
  if (typeof epochSeconds !== "number") return now.toISOString();

  const date = new Date(epochSeconds * 1000);
  return !isNaN(date.getTime()) ? date.toISOString() : now.toISOString();
}

export default async function sitemap() {
  const baseUrl = "https://bmebharat.com";
  const now = new Date();

  const staticPages = [
    { url: `${baseUrl}`, lastModified: now.toISOString(), priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: new Date("2025-06-01").toISOString(), priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: now.toISOString(), priority: 0.8 },
  ];

  // 1. Blog Posts
  let blogPostSitemap = [];
  try {
    if (!blogs || !Array.isArray(blogs)) throw new Error("Blogs data is not an array");

    blogPostSitemap = blogs.map((post) => {
      const postDate = post.updated_at ? new Date(post.updated_at) : now;
      return {
        url: `${baseUrl}/blog/${post.slug}/`,
        lastModified: !isNaN(postDate.getTime()) ? postDate.toISOString() : now.toISOString(),
        priority: 0.9
      };
    });
  } catch (error) {
    console.error("Blog Sitemap generation error:", error);
  }

  // 2. Forum Posts
  let forumSitemap = [];
  try {
    const response = await apiClient.post("/getAllForumPosts", { command: "getAllForumPosts" });
    const posts = response.data.response;

    if (!Array.isArray(posts)) throw new Error("Forum posts data is not an array");

    forumSitemap = posts.map((post) => {
      const postDate = formatSitemapDate(post.posted_on);
      return {
         url: `${baseUrl}/publicPages/forums/${post?.forum_id}`,
         lastModified: postDate,
         priority: 0.9
         };
    });
  } catch (error) {
    console.error("Forum Posts Sitemap generation error:", error);
  }

  // 3. Products
let productsSitemap = [];
try {
  const response = await apiClient.post("/getAllProducts", {
    command: "getAllProducts",
  });

  const products = response.data.response;
  if (!Array.isArray(products)) {
    throw new Error("Products data is not an array");
  }

  const slugify = (text = "") =>
    text
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  productsSitemap = products.map((product) => {
    const postDate = formatSitemapDate(product.posted_on);
    const slug = slugify(product?.title || "product");

    // ✅ DASHBOARD ROUTE (WORKING)
    return {
      url: `${baseUrl}/publicPages/product/${slug}?pid=${product.product_id}`,
      lastModified: postDate,
      priority: 0.9,
    };
  });
} catch (error) {
  console.error("Products Sitemap generation error:", error);
}


  // 4. Services
  // 4. Services
let servicesSitemap = [];
try {
  const response = await apiClient.post("/getAllServices", {
    command: "getAllServices",
  });

  const services = response.data.response;
  if (!Array.isArray(services)) {
    throw new Error("Services data is not an array");
  }

  const slugify = (text = "") =>
    text
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  servicesSitemap = services.map((service) => {
    const postDate = formatSitemapDate(service.posted_on);
    const slug = slugify(service?.title || service?.service_name || "service");

    return {
      url: `${baseUrl}/publicPages/service/${slug}?sid=${service.service_id}`,
      lastModified: postDate,
      priority: 0.8,
    };
  });
} catch (error) {
  console.error("Services Sitemap generation error:", error);
}


  // 5. Jobs
  let jobsSitemap = [];
  try {
    const response = await apiClient.post("/getAllJobPosts", { command: "getAllJobPosts" });
    const jobs = response.data.response;
    if (!Array.isArray(jobs)) throw new Error("Jobs data is not an array");

    jobsSitemap = jobs.map((post) => {
      const postDate = formatSitemapDate(post.job_post_created_on);
      return {
        url: `${baseUrl}/publicPages/jobs/${post?.post_id}/`,
        lastModified: postDate,
        priority: 0.8,
      };
    });
  } catch (error) {
    console.error("Jobs Sitemap generation error:", error);
  }

  // 6. Companies
  let companiesSitemap = [];
  try {
    const response = await apiClient.post("/listAllCompanies", { command: "listAllCompanies" });
    const companies = response.data.response;
    if (!Array.isArray(companies)) throw new Error("Companies data is not an array");

    companiesSitemap = companies.map((company) => {
      const postDate = formatSitemapDate(company.created_on);
      return {
        url: `${baseUrl}/publicPages/company/${company?.company_id}/`,
        lastModified: postDate,
        priority: 0.9,
      };
    });
  } catch (error) {
    console.error("Companies Sitemap generation error:", error);
  }

  return [
    ...staticPages,
    ...blogPostSitemap,
    ...forumSitemap,
    ...productsSitemap,
    ...servicesSitemap,
    ...jobsSitemap,
    ...companiesSitemap,
  ];
}
