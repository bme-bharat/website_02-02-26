// app/blog/[slug]/page.tsx
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { blogs } from "@/app/constants/Data";
import Link from "next/link";
import { useMemo } from "react";
import FooterAdmin from "@/app/components/Footers/FooterHome";
import NavbarHome from "@/app/components/Navbars/NavbarHome";

export async function generateMetadata({ params }) {
    const blog = blogs.find((b) => b.slug === params.slug);
    if (!blog) return { title: "Blog Not Found" };

    return {
        title: `${blog.title} | BME Bharat`,
        description: blog.excerpt,
        keywords: blog.keywords?.join(", "),
        alternates: {
            canonical: `https://www.bmebharat.com/blog/${blog.slug}/`,
        },
        openGraph: {
            title: blog.title,
            description: blog.excerpt,
            url: `https://www.bmebharat.com/blog/${blog.slug}/`,
            type: 'article',
            publishedTime: blog.publishedAt,
            authors: [blog.author],
        },
        robots: {
            index: true,
            follow: true,
            nocache: false,
            googleBot: {
                index: true,
                follow: true,
                noimageindex: false,
            }
        }
    };
}

export default function BlogPage({ params }) {
    const blog = blogs.find((b) => b.slug === params.slug);
    if (!blog) return notFound();

    const headings = useMemo(() => {
        return blog.content
            .split("\n")
            .filter((line) => line.startsWith("#"))
            .map((line) => {
                const level = line.match(/^#+/)[0].length;
                const text = line.replace(/^#+\s*/, "");
                const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                return { level, text, id };
            });
    }, [blog.content]);

    const relatedBlogs = blogs.filter((b) => b.slug !== blog.slug).slice(0, 3);

    return (
        <>
            <NavbarHome />
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
                {/* Breadcrumb Navigation */}
                <nav className="mb-6 text-sm text-gray-600 dark:text-white" aria-label="Breadcrumb">
                    <ol className="inline-flex items-center space-x-1 md:space-x-2">
                        <li className="inline-flex items-center">
                            <Link href="/" className="inline-flex items-center hover:text-blue-600">
                                Home
                            </Link>
                        </li>
                        <li>
                            <div className="flex items-center">
                                <svg className="w-3 h-3 mx-1 text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4" />
                                </svg>
                                <Link href="/blog" className="ml-1 hover:text-blue-600">
                                    Blog
                                </Link>
                            </div>
                        </li>
                        <li aria-current="page">
                            <div className="flex items-center">
                                <svg className="w-3 h-3 mx-1 text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4" />
                                </svg>
                                <span className="ml-1 text-gray-600 dark:text-white font-medium">{blog.title.substring(0, 20)}...</span>
                            </div>
                        </li>
                    </ol>
                </nav>

                {/* Article Header */}
                <article itemScope itemType="https://schema.org/Article" className="bg-bme_white p-6 rounded-lg shadow-md">
                    <header className="mb-10">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="px-3 py-1 text-xs font-medium bg-blue-100 dark:bg-black text-bme_blue rounded-full">
                                {blog.category || 'Industry Insights'}
                            </span>
                            <time
                                itemProp="datePublished"
                                dateTime={new Date(blog.publishedAt).toISOString()}
                                className="text-sm text-gray-600 dark:text-white"
                            >
                                {new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </time>
                            <span className="text-sm text-gray-600 dark:text-white">• {blog.readingTime || '5'} min read</span>
                        </div>

                        <h1 itemProp="headline" className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-4">
                            {blog.title}
                        </h1>

                        <div className="flex items-center gap-1">
                            <img
                                src='https://bmebharat.com/logo.png' // Placeholder for user image
                                alt="User image"
                                className="w-11 h-11 rounded-full object-cover"
                            />
                            <div>
                                <p itemProp="author" className="font-medium text-gray-900 dark:text-white">{blog.author}</p>
                                <p className="text-sm text-gray-600 dark:text-white">BME Bharat Team</p>
                            </div>
                        </div>
                    </header>

                    {/* Table of Contents */}
                    {headings.length > 1 && (
                        <aside className="bg-gray-50 p-4 rounded-lg mb-10 border border-gray-200">
                            <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Table of Contents</h2>
                            <nav>
                                <ul className="space-y-2">
                                    {headings.map((h) => (
                                        <li key={h.id} className={`ml-${Math.min((h.level - 2) * 4, 12)}`}>
                                            <a
                                                href={`#${h.id}`}
                                                className="text-blue-600 hover:underline text-sm"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                                                    window.history.pushState(null, '', `#${h.id}`);
                                                }}
                                            >
                                                {h.text}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </aside>
                    )}

                    {/* Article Content */}
                    <div
                        itemProp="articleBody"
                        className="prose prose-lg max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-a:text-blue-600 prose-a:font-medium prose-blockquote:border-l-blue-600 prose-blockquote:bg-blue-50 dark:prose-blockquote:bg-gray-800 prose-blockquote:px-4 prose-blockquote:py-2 prose-blockquote:rounded-r prose-img:rounded-lg prose-img:shadow-md prose-table:border prose-table:border-gray-300 prose-td:p-3 prose-th:p-3 prose-th:bg-gray-100 dark:prose-th:bg-gray-700"
                    >
                        <Markdown
                            components={{
                                h1: ({ node, ...props }) => {
                                    const id = props.children.toString().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                                    return <h1 id={id} className="text-3xl font-bold mt-10 mb-4" {...props} />;
                                },
                                h2: ({ node, ...props }) => {
                                    const id = props.children.toString().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                                    return <h2 id={id} className="text-2xl font-semibold mt-8 mb-3" {...props} />;
                                },
                                h3: ({ node, ...props }) => {
                                    const id = props.children.toString().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                                    return <h3 id={id} className="text-xl font-medium mt-6 mb-2" {...props} />;
                                },
                                p: ({ node, ...props }) => <p className="mb-4 leading-relaxed text-gray-800 dark:text-white " {...props} />,
                                ul: ({ node, ...props }) => <ul className="list-disc ml-6 mb-4 space-y-2" {...props} />,
                                ol: ({ node, ...props }) => <ol className="list-decimal ml-6 mb-4 space-y-2" {...props} />,
                                li: ({ node, ...props }) => <li className="text-gray-700 dark:text-white " {...props} />,
                                blockquote: ({ node, ...props }) => (
                                    <blockquote className="border-l-4 border-blue-600 pl-4 italic text-gray-600 dark:text-white " {...props} />
                                ),
                                img: ({ node, ...props }) => (
                                    <img className="rounded-lg shadow-md my-4 mx-auto" alt="" {...props} />
                                ),
                                table: ({ node, ...props }) => (
                                    <table className="w-full table-auto border-collapse border border-gray-300 dark:border-gray-600" {...props} />
                                ),
                                thead: ({ node, ...props }) => (
                                    <thead className="bg-gray-100 dark:bg-gray-700 text-left" {...props} />
                                ),
                                th: ({ node, ...props }) => (
                                    <th className="border px-4 py-2 font-semibold text-gray-700 dark:text-white" {...props} />
                                ),
                                td: ({ node, ...props }) => (
                                    <td className="border px-4 py-2 text-gray-800 dark:text-white " {...props} />
                                ),
                                code: ({ node, inline, ...props }) =>
                                    inline ? (
                                        <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-pink-600 dark:text-pink-400 text-sm" {...props} />
                                    ) : (
                                        <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto mb-6 text-sm">
                                            <code {...props} />
                                        </pre>
                                    ),
                            }}
                        >
                            {blog.content}
                        </Markdown>
                    </div>


                    {/* Article Footer */}
                    <footer className="mt-12 pt-4 border-t border-gray-200">
                        <div className="flex flex-wrap gap-2 mb-6">
                            {blog.keywords?.map(tag => (
                                <span
                                    className="px-3 py-1 text-sm bg-gray-100 dark:bg-black hover:bg-gray-200 rounded-full text-gray-700 dark:text-white"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>

                        <div className="flex items-center justify-between">
                            <Link href="/blog" className="inline-flex items-center text-blue-600 hover:underline">
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Back to all articles
                            </Link>

                            {/* <div className="flex gap-4">
                            <button className="p-2 rounded-full bg-gray-100 hover:bg-gray-200">
                                <svg className="w-5 h-5 text-gray-600 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                </svg>
                            </button>
                            <button className="p-2 rounded-full bg-gray-100 hover:bg-gray-200">
                                <svg className="w-5 h-5 text-gray-600 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                            </button>
                        </div> */}
                        </div>
                    </footer>
                </article>

                {/* Related Articles */}
                {relatedBlogs.length > 0 && (
                    <section className="mt-10">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Related Articles</h2>
                        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                            {relatedBlogs.map((related) => (
                                <article key={related.slug} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition bg-bme_white">
                                    <Link href={`/blog/${related.slug}`} className="block h-full p-5" >
                                        <span className="text-xs font-medium px-2 py-1 bg-blue-100 dark:bg-black text-bme_blue rounded-full">
                                            {related.category || 'General'}
                                        </span>
                                        <h3 className="text-lg font-semibold mt-2 mb-2 text-gray-900 dark:text-white hover:text-blue-600 line-clamp-2">
                                            {related.title}
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-white mb-3 line-clamp-2">
                                            {related.excerpt}
                                        </p>
                                        {/* <time className="text-xs text-gray-600 dark:text-white">
                                            {new Date(related.publishedAt).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </time> */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center text-sm font-medium text-bme_blue group hover:text-bme_dark_blue transition">
                                                Read more
                                                <svg
                                                    className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                            <span className="text-xs text-gray-500">{blog.readingTime || '5'} min read</span>
                                        </div>
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </section>
                )}


            </div>
            <FooterAdmin />
        </>
    );
}