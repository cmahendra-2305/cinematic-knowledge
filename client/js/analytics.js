/* ==========================================================================
   CINEMATIC KNOWLEDGE - ANALYTICS TRACKER
   ========================================================================== */

(function() {
  const Analytics = {
    id: typeof CONFIG !== 'undefined' ? CONFIG.ANALYTICS_ID : 'CK-ANALYTICS-DEFAULT',

    track(eventName, eventParams = {}) {
      const payload = {
        event: eventName,
        params: eventParams,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        referrer: document.referrer
      };

      console.log(`[Analytics Tracked]: ${eventName}`, payload);
      
      // In production, this can send beacon to server or analytics service
      if (navigator.sendBeacon) {
        // navigator.sendBeacon('/api/analytics', JSON.stringify(payload));
      }
    }
  };

  window.analytics = Analytics;

  // Track initial page view
  document.addEventListener('DOMContentLoaded', () => {
    Analytics.track('page_view', { title: document.title, path: window.location.pathname });

    // Track social clicks
    document.querySelectorAll('a[href*="instagram.com"], a[href*="youtube.com"]').forEach(link => {
      link.addEventListener('click', (e) => {
        Analytics.track('external_social_click', { href: link.href });
      });
    });
  });
})();
