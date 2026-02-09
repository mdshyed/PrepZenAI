// Environment configuration for the frontend application
// This file centralizes all environment variables used in the app

export const config = {
  // API Configuration
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3333",

  // Environment
  NODE_ENV: import.meta.env.VITE_NODE_ENV || "development",

  // Google OAuth Configuration
  GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",

  // Application Configuration
  APP_NAME: import.meta.env.VITE_APP_NAME || "PrepZenAI",
  APP_VERSION: import.meta.env.VITE_APP_VERSION || "1.0.0",

  // Utility functions
  isDevelopment: () => {
    return import.meta.env.DEV || import.meta.env.VITE_NODE_ENV === "development";
  },

  isProduction: () => {
    return import.meta.env.PROD || import.meta.env.VITE_NODE_ENV === "production";
  },

  // Debug logging (only in development)
  log: (...args) => {
    if (config.isDevelopment()) {
      console.log("[PrepZenAI]", ...args);
    }
  },

  // Error logging
  error: (...args) => {
    console.error("[PrepZenAI Error]", ...args);
  }
};

export default config;
