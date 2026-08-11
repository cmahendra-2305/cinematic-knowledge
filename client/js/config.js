/* ==========================================================================
   CINEMATIC KNOWLEDGE - GLOBAL CONFIGURATION
   ========================================================================== */

const CONFIG = {
  CREATOR_NAME: "Mahi Ai Visuals",
  CREATOR_TAGLINE: "AI Video Creator | Cinematic Storyteller | Visual Content Creator",
  PHONE: "8522014217",
  API_BASE_URL: "/api",
  
  SOCIAL_LINKS: {
    INSTAGRAM: "https://www.instagram.com/mahi.aivisuals?igsh=MWVqcjE3MDZsdjQ2OA==",
    YOUTUBE: "https://www.youtube.com/@MahiAIVisuals",
    EMAIL: "mahiaivisuals@gmail.com"
  },

  ANALYTICS_ID: "CK-ANALYTICS-2026",

  DEFAULT_STATS: {
    instagramFollowers: "28.5K+",
    instagramViews: "4.2M+",
    instagramEngagement: "6.8%",
    youtubeSubscribers: "19.4K+",
    youtubeViews: "3.1M+",
    totalVideos: "145+"
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
