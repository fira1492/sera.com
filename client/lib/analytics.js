// Visitor tracking utility
import { v4 as uuidv4 } from 'uuid';

class Analytics {
    constructor() {
        this.sessionId = null;
        this.apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://sera-inventory.com/api';
        this.lastTrackTime = 0;
        this.lastUserTrackTime = 0;
        this.trackingInProgress = false;
        this.userTrackingInProgress = false;
    }

    // Initialize session
    init() {
        if (typeof window === 'undefined') return;

        // Get or create session ID
        this.sessionId = sessionStorage.getItem('visitor_session');
        if (!this.sessionId) {
            this.sessionId = uuidv4();
            sessionStorage.setItem('visitor_session', this.sessionId);
        }

        // Track initial page view (anonymous)
        this.trackPageView();

        // Track user activity if logged in
        this.trackUserActivity();

        // Track page changes (for SPAs)
        if (typeof window !== 'undefined') {
            const originalPushState = window.history.pushState;
            window.history.pushState = function(...args) {
                originalPushState.apply(window.history, args);
                setTimeout(() => {
                    analytics.trackPageView();
                    analytics.trackUserActivity();
                }, 100);
            };
        }
    }

    // Track page view
    async trackPageView() {
        if (typeof window === 'undefined') return;

        // Throttle: Only track once every 5 seconds
        const now = Date.now();
        if (now - this.lastTrackTime < 5000) {
            return; // Skip if tracked recently
        }

        // Prevent duplicate calls
        if (this.trackingInProgress) return;

        this.trackingInProgress = true;
        this.lastTrackTime = now;

        try {
            const data = {
                page_url: window.location.pathname,
                page_title: document.title,
                referrer: document.referrer,
                session_id: this.sessionId
            };

            await fetch(`${this.apiUrl}/analytics/track`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } catch (error) {
            console.error('Analytics tracking error:', error);
        } finally {
            this.trackingInProgress = false;
        }
    }

    // Track logged-in user activity
    async trackUserActivity(actionType = 'page_view') {
        if (typeof window === 'undefined') return;

        // Throttle: Only track once every 10 seconds
        const now = Date.now();
        if (now - this.lastUserTrackTime < 10000) {
            return; // Skip if tracked recently
        }

        // Prevent duplicate calls
        if (this.userTrackingInProgress) return;

        try {
            // Get auth token from localStorage
            const token = localStorage.getItem('token');
            if (!token) return; // Not logged in, skip user tracking

            this.userTrackingInProgress = true;
            this.lastUserTrackTime = now;

            const data = {
                action_type: actionType,
                page_url: window.location.pathname,
                page_title: document.title
            };

            await fetch(`${this.apiUrl}/analytics/user-activity`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });
        } catch (error) {
            // Silently fail - user might not be logged in
            console.debug('User activity tracking skipped:', error.message);
        } finally {
            this.userTrackingInProgress = false;
        }
    }

    // Track custom event
    async trackEvent(eventName, eventData = {}) {
        if (typeof window === 'undefined') return;

        try {
            const data = {
                event_name: eventName,
                event_data: eventData,
                page_url: window.location.pathname,
                session_id: this.sessionId
            };

            await fetch(`${this.apiUrl}/analytics/event`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } catch (error) {
            console.error('Event tracking error:', error);
        }
    }
}

// Create singleton instance
const analytics = new Analytics();

// Auto-initialize on client side
if (typeof window !== 'undefined') {
    analytics.init();
}

export default analytics;
