'use client';

import { useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/app/context/AuthContext';
import NotAuthorized from './NotAuthorized';

export default function ProtectedRoute({ children }) {
    const { user, loading, isLoggingOut } = useContext(AuthContext);
    const router = useRouter();

    if (loading) return null;
    if (isLoggingOut) return null

    if (!user || (Array.isArray(user) && user.length === 0)) {
        console.warn ("403 forbidden : You do not have permission to access this page. Please return to the homepage")
        return <NotAuthorized />;
    }
    return children;
}
