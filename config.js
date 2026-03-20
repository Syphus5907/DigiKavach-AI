/**
 * DigiKavach AI — Central API Key Configuration
 * SyphusLabs | Developer: Vatsal Nath
 *
 * Update all your API keys here in one place.
 * After changing keys, restart the server for changes to take effect.
 */

export const CONFIG = {
  GOOGLE_SAFE_BROWSING_API_KEY: process.env.GOOGLE_SAFE_BROWSING_API_KEY || "",
  HUGGINGFACE_API_KEY: process.env.HUGGINGFACE_API_KEY || "",
  APP_NAME: "DigiKavach AI",
  BRAND: "SyphusLabs",
  DEVELOPER: "Vatsal Nath",
  GOOGLE_SAFE_BROWSING_URL:
    "https://safebrowsing.googleapis.com/v4/threatMatches:find",
  HUGGINGFACE_MODEL:
    "facebook/bart-large-mnli",
};
