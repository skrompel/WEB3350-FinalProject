import axios from "axios";

const API_BASE_URL = "https://freesound.org/apiv2";
const API_KEY = import.meta.env.VITE_FREESOUND_API_KEY;

/**
 * Search for sounds on FreeSound
 * @param {string} query - Search query
 * @param {number} page - Page number (default: 1)
 * @returns {Promise<Object>} Search results
 */
export const searchSounds = async (query, page = 1) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/search/text/`, {
      params: {
        query,
        page,
        page_size: 15,
        fields: "id,name,username,previews,duration",
        token: API_KEY,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error searching sounds:", error);
    throw new Error(
      "Failed to search sounds. Please check your API key and try again."
    );
  }
};

/**
 * Get sound details by ID
 * @param {number} soundId - Sound ID
 * @returns {Promise<Object>} Sound details
 */
export const getSoundById = async (soundId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/sounds/${soundId}/`, {
      params: {
        token: API_KEY,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error getting sound details:", error);
    throw new Error("Failed to get sound details.");
  }
};

/**
 * Get default drum sounds for initial load
 * @returns {Promise<Object>} Default sounds
 */
export const getDefaultDrumSounds = async () => {
  const drumSearchTerms = [
    "kick drum",
    "snare drum",
    "hi-hat",
    "clap",
    "tom",
    "crash",
    "ride",
    "shaker",
  ];

  try {
    // Search for first result of each drum type
    const promises = drumSearchTerms.map(async (term) => {
      try {
        const results = await searchSounds(term, 1);
        // Return first result that has a preview
        if (results.results && results.results.length > 0) {
          const sound = results.results[0];
          if (
            sound.previews &&
            (sound.previews["preview-hq-mp3"] ||
              sound.previews["preview-lq-mp3"])
          ) {
            return sound;
          }
        }
        return null;
      } catch (err) {
        console.error(`Error searching for ${term}:`, err);
        return null;
      }
    });

    const sounds = await Promise.all(promises);
    return sounds.filter((sound) => sound !== null).slice(0, 8); // Get up to 8 sounds
  } catch (error) {
    console.error("Error getting default sounds:", error);
    return [];
  }
};

export default {
  searchSounds,
  getSoundById,
  getDefaultDrumSounds,
};
