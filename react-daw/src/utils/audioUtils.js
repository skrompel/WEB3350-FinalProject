import * as Tone from "tone";

/**
 * Load an audio file into a Tone.Player
 * @param {string} url - Audio file URL
 * @returns {Promise<Tone.Player>} Loaded Tone.Player
 */
export const loadAudioBuffer = async (url) => {
  try {
    const player = new Tone.Player({
      url,
      onload: () => {
        console.log("Audio loaded:", url);
      },
      onerror: (error) => {
        console.error("Error loading audio:", error);
      },
    });

    // Connect to destination but don't use toDestination() to avoid reference issues
    player.connect(Tone.getDestination());

    // Wait for the specific player to load
    await new Promise((resolve, reject) => {
      const checkLoaded = setInterval(() => {
        if (player.loaded) {
          clearInterval(checkLoaded);
          resolve();
        }
      }, 100);

      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(checkLoaded);
        if (!player.loaded) {
          reject(new Error("Audio loading timeout"));
        }
      }, 10000);
    });

    return player;
  } catch (error) {
    console.error("Error loading audio:", error);
    throw new Error(
      "Failed to load audio file. The sound may not support direct playback."
    );
  }
};

/**
 * Create a scheduled loop for playing sounds
 * @param {Array} players - Array of Tone.Player objects
 * @param {Array} activeStates - Array of boolean states for each player
 * @param {number} bpm - Beats per minute
 * @returns {Tone.Loop} Configured Tone.Loop
 */
export const createLoop = (players, activeStates, bpm = 120) => {
  const loop = new Tone.Loop((time) => {
    players.forEach((player, index) => {
      if (activeStates[index] && player && player.loaded) {
        player.start(time);
      }
    });
  }, "4n"); // Quarter note (1 beat)

  return loop;
};

/**
 * Initialize Tone.js Transport
 */
export const initializeTransport = () => {
  Tone.Transport.bpm.value = 120;
  Tone.Transport.timeSignature = 4;
};

/**
 * Start the Tone.js Transport
 */
export const startTransport = async () => {
  await Tone.start();
  Tone.Transport.start();
};

/**
 * Stop the Tone.js Transport
 */
export const stopTransport = () => {
  Tone.Transport.stop();
};

/**
 * Set BPM
 * @param {number} bpm - Beats per minute
 */
export const setBPM = (bpm) => {
  Tone.Transport.bpm.value = bpm;
};

/**
 * Dispose of a player
 * @param {Tone.Player} player - Player to dispose
 */
export const disposePlayer = (player) => {
  if (player) {
    player.dispose();
  }
};

/**
 * Set player volume
 * @param {Tone.Player} player - Player to adjust
 * @param {number} volume - Volume in decibels (-60 to 0)
 */
export const setPlayerVolume = (player, volume) => {
  if (player) {
    player.volume.value = volume;
  }
};

export default {
  loadAudioBuffer,
  createLoop,
  initializeTransport,
  startTransport,
  stopTransport,
  setBPM,
  disposePlayer,
  setPlayerVolume,
};
