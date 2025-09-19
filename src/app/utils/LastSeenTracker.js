'use client'

import { useEffect } from 'react'
import apiClient from './apiClient'

export default function LastSeenTracker({ user_id }) {
    useEffect(() => {
        const updateLastSeen = async () => {
            try {
                const res = await apiClient.post('/updateLastSeen', {
                    command: 'updateLastSeen',
                    user_id,
                })
                if (res.data?.errorType === 'Error') {
                    console.error('Error updating last seen:', res.data.errorMessage)
                }
            } catch (err) {
                console.error('Failed to update last seen:', err)
            }
        }

        const handleBeforeUnload = () => {
            updateLastSeen()
        }

        window.addEventListener('beforeunload', handleBeforeUnload)

        let idleTimeout
        const IDLE_TIME = 5 * 60 * 1000

        const resetIdleTimer = () => {
            clearTimeout(idleTimeout)
            idleTimeout = setTimeout(updateLastSeen, IDLE_TIME)
        }

        window.addEventListener('mousemove', resetIdleTimer)
        window.addEventListener('keydown', resetIdleTimer)
        resetIdleTimer()

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload)
            window.removeEventListener('mousemove', resetIdleTimer)
            window.removeEventListener('keydown', resetIdleTimer)
            clearTimeout(idleTimeout)
        }
    }, [user_id])

    return null
}
