"use client";

import React, { createContext, useState, useEffect } from "react";
import { usePathname } from "next/navigation";

export const FetchMoreContext = createContext();

export const FetchMoreProvider = ({ children }) => {
    const [isFetchingMoreContext, setIsFetchingMoreContext] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const allowedPaths = [
            "/user-dashboard/jobs",
            "/user-dashboard/company",
            "/user-dashboard/product",
            "/user-dashboard/forums",
            "/user-dashboard/resources",
            "/user-dashboard/service",
            "/user-dashboard/events",
            "/user-dashboard/users",
            "/user-dashboard/job-seekers",

            "/company-dashboard/jobs",
            "/company-dashboard/company",
            "/company-dashboard/product",
            "/company-dashboard/forums",
            "/company-dashboard/resources",
            "/company-dashboard/service",
            "/company-dashboard/events",
            "/company-dashboard/users",
            "/company-dashboard/job-seekers",

            "/admin-dashboard/jobs",
            "/admin-dashboard/company",
            "/admin-dashboard/product",
            "/admin-dashboard/forums",
            "/admin-dashboard/resources",
            "/admin-dashboard/service",
            "/admin-dashboard/events",
            "/admin-dashboard/users",
            "/admin-dashboard/job-seekers",
        ];

        // If user navigates away from allowed paths, force reset to false
        const isAllowed = allowedPaths.includes(pathname);
        if (!isAllowed && isFetchingMoreContext) {
            setIsFetchingMoreContext(false);
        }
    }, [pathname, isFetchingMoreContext]);

    return (
        <FetchMoreContext.Provider value={{ isFetchingMoreContext, setIsFetchingMoreContext }}>
            {children}
        </FetchMoreContext.Provider>
    );
};
