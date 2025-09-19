// Global without navbar and footer
'use client';

import { useState, useMemo, useContext, useEffect } from 'react';
import Link from 'next/link';
import { blogs } from '@/app/constants/Data';
import { AuthContext } from '@/app/context/AuthContext';
import { AccordianFAQ } from '../FAQ/AccordianFAQ';
import { useRouter } from 'next/navigation';

export default function BlogListGlobal() {
    const [visiblePosts, setVisiblePosts] = useState(6);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    const { user } = useContext(AuthContext);
    const router = useRouter();

    useEffect(() => {
        if (!user || (Array.isArray(user) && user?.length === 0)) {
            router.push('/');
        }
    }, [user, router]);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return null;
    }

    const user_type = user?.user_type || ''

    // Filter blogs based on search and category
    const filteredBlogs = useMemo(() => {
        return blogs.filter(blog => {
            const matchesSearch =
                blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                blog.content.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesCategory =
                activeCategory === 'All' ||
                blog.category === activeCategory;

            return matchesSearch && matchesCategory;
        });
    }, [blogs, searchQuery, activeCategory]);

    const categories = ['All', ...new Set(blogs.map(blog => blog.category || 'General'))];

    const loadMore = () => {
        setIsLoading(true);
        setTimeout(() => {
            setVisiblePosts(prev => prev + 3);
            setIsLoading(false);
        }, 300);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        // Search is handled reactively via filteredBlogs
    };

    const navigateToBlogDetails = (slug) => {
        if (!user_type) {
            return `/blog/${slug}`;
        }

        if (user_type === 'users') {
            return `/user-dashboard/blog/${slug}`;
        }

        if (user_type === 'company') {
            return `/company-dashboard/blog/${slug}`;
        }

        if (user_type === 'BME_ADMIN' || user_type === 'BME_EDITOR') {
            return `/admin-dashboard/blog/${slug}`;
        }

        return `/blog/${slug}`;
    };


    return (
        <>
            <AccordianFAQ />

            <main className="bg-bme_grey min-h-screen max-w-bme mx-auto">
                {/* Hero Section */}


                <section className="mt-10 text-white">
                    <div className="mx-auto text-center">
                        <h1 className="text-2xl font-bold mb-3">BME Bharat Insights</h1>
                        <p className="text-base max-w-3xl mx-auto mb-4">
                            Discover the latest industry trends, expert analysis, and valuable resources
                        </p>
                        {/* Functional Search */}
                        <form onSubmit={handleSearch} className="max-w-md mx-auto relative">
                            <input
                                type="text"
                                  autoComplete="off"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search blogs..."
                                className="w-full px-5 py-3 rounded-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                            />
                            <button
                                type="submit"
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-bme_blue p-2 rounded-full"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </button>
                        </form>
                    </div>
                </section>

                {/* Blog List */}
                <section className=" mx-auto px-4 sm:px-0 py-8">
                    {filteredBlogs.length === 0 ? (
                        <div className="text-center py-12">
                            <h3 className="text-xl font-medium text-gray-700">No articles found</h3>
                            <p className="text-gray-500 mt-2">Try adjusting your search or filter criteria</p>
                            <button
                                onClick={() => {
                                    setSearchQuery('');
                                    setActiveCategory('All');
                                }}
                                className="mt-4 px-4 py-2 text-bme_blue hover:underline"
                            >
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredBlogs.slice(0, visiblePosts).map((blog) => (
                                    <article
                                        key={blog.slug}
                                        className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                                    >
                                        <Link href={navigateToBlogDetails(blog?.slug)} className="block h-full">

                                            <div className="p-6">
                                                <div className="flex items-center gap-3 mb-4">
                                                    <span className="text-xs font-medium px-3 py-1 bg-blue-100 text-bme_blue rounded-full">
                                                        {blog.category || 'General'}
                                                    </span>
                                                    <time className="text-xs text-gray-500">
                                                        {new Date(blog.publishedAt).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </time>
                                                </div>
                                                <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-bme_blue transition">
                                                    {blog.title}
                                                </h2>
                                                <p className="text-gray-600 mb-4 line-clamp-3">
                                                    {blog.excerpt}
                                                </p>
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
                                            </div>
                                        </Link>
                                    </article>
                                ))}
                            </div>

                            {/* Load More Button */}
                            {visiblePosts < filteredBlogs.length && (
                                <div className="mt-12 text-center">
                                    <button
                                        onClick={loadMore}
                                        disabled={isLoading}
                                        className={`px-8 py-3 bg-bme_blue text-white font-medium rounded-lg hover:bg-bme_dark_blue transition flex items-center mx-auto ${isLoading ? 'opacity-75' : ''}`}
                                    >
                                        {isLoading ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Loading...
                                            </>
                                        ) : (
                                            'Load More Articles'
                                        )}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </main>
        </>
    );
}