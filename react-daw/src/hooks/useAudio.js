import { useState, useEffect, useCallback, useRef } from "react";
import * as Tone from "tone";
import {
  loadAudioBuffer,
  initializeTransport,
  startTransport,
  stopTransport,
  setBPM,
  disposePlayer,
  setPlayerVolume,
} from "../utils/audioUtils.js";

const useAudio = (initialBPM = 120) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpmState] = useState(initialBPM);
  const [pads, setPads] = useState(
    Array(8)
      .fill(null)
      .map((_, index) => ({
        id: index,
        player: null,
        sound: null,
        active: false,
        volume: -10, // dB
        muted: false,
      }))
  );
  const loopRef = useRef(null);
  const isInitialized = useRef(false);
  const padsRef = useRef(pads);

  // Keep padsRef in sync with pads state
  useEffect(() => {
    padsRef.current = pads;
  }, [pads]);

  // Initialize Transport
  useEffect(() => {
    if (!isInitialized.current) {
      initializeTransport();
      isInitialized.current = true;
    }

    return () => {
      // Cleanup on unmount
      if (loopRef.current) {
        loopRef.current.dispose();
      }
      pads.forEach((pad) => {
        if (pad.player) {
          try {
            if (pad.player.state === "started") {
              pad.player.stop();
            }
            disposePlayer(pad.player);
          } catch (e) {
            console.error("Cleanup error:", e);
          }
        }
      });
      stopTransport();
    };
  }, []);

  // Update BPM
  const updateBPM = useCallback((newBPM) => {
    setBpmState(newBPM);
    setBPM(newBPM);
    // Note: BPM is stored but doesn't affect continuous looping players
    // Each sound loops at its natural tempo
  }, []);

  // Load sound into a pad
  const loadSound = useCallback(
    async (padIndex, sound) => {
      try {
        // Get the preview URL (prefer high quality)
        const previewUrl =
          sound.previews["preview-hq-mp3"] || sound.previews["preview-lq-mp3"];

        if (!previewUrl) {
          throw new Error("No preview URL available");
        }

        // Dispose of existing player if any
        if (pads[padIndex].player) {
          try {
            if (pads[padIndex].player.state === "started") {
              pads[padIndex].player.stop();
            }
            disposePlayer(pads[padIndex].player);
          } catch (e) {
            console.error("Error disposing old player:", e);
          }
        }

        // Load new audio - no loop, let it play full length
        const player = await loadAudioBuffer(previewUrl);
        player.loop = false; // Don't loop - play full sample each trigger
        player.volume.value = pads[padIndex].volume;

        setPads((prevPads) => {
          const newPads = [...prevPads];
          newPads[padIndex] = {
            ...newPads[padIndex],
            player,
            sound,
            active: false, // Start inactive
          };
          return newPads;
        });

        return true;
      } catch (error) {
        console.error("Error loading sound:", error);
        const errorMsg =
          error.message.includes("CORS") || error.message.includes("timeout")
            ? "Unable to load this sound (CORS/network issue). Try a different sound."
            : "Failed to load sound. Please try another one.";

        alert(errorMsg);
        return false;
      }
    },
    [pads]
  );

  // Toggle pad active state
  const togglePad = useCallback((padIndex) => {
    setPads((prevPads) => {
      const newPads = [...prevPads];
      const newActiveState = !newPads[padIndex].active;

      newPads[padIndex] = {
        ...newPads[padIndex],
        active: newActiveState,
      };

      // No need to manually start/stop when using loop-based triggering
      // The loop will handle playing active pads

      return newPads;
    });
  }, []);

  // Clear a pad
  const clearPad = useCallback(
    (padIndex) => {
      if (pads[padIndex].player) {
        try {
          if (pads[padIndex].player.state === "started") {
            pads[padIndex].player.stop();
          }
          disposePlayer(pads[padIndex].player);
        } catch (e) {
          console.error("Error clearing pad:", e);
        }
      }

      setPads((prevPads) => {
        const newPads = [...prevPads];
        newPads[padIndex] = {
          ...newPads[padIndex],
          player: null,
          sound: null,
          active: false,
        };
        return newPads;
      });
    },
    [pads]
  );

  // Update pad volume
  const updatePadVolume = useCallback((padIndex, volume) => {
    setPads((prevPads) => {
      const newPads = [...prevPads];
      newPads[padIndex] = {
        ...newPads[padIndex],
        volume,
      };

      if (newPads[padIndex].player && !newPads[padIndex].muted) {
        setPlayerVolume(newPads[padIndex].player, volume);
      }

      return newPads;
    });
  }, []);

  // Toggle pad mute
  const toggleMute = useCallback((padIndex) => {
    setPads((prevPads) => {
      const newPads = [...prevPads];
      const newMutedState = !newPads[padIndex].muted;

      newPads[padIndex] = {
        ...newPads[padIndex],
        muted: newMutedState,
      };

      if (newPads[padIndex].player) {
        if (newMutedState) {
          // Set volume to -Infinity to mute
          setPlayerVolume(newPads[padIndex].player, -Infinity);
        } else {
          // Restore original volume
          setPlayerVolume(newPads[padIndex].player, newPads[padIndex].volume);
        }
      }

      return newPads;
    });
  }, []);

  // Play/Stop transport
  const togglePlayback = useCallback(async () => {
    if (!isPlaying) {
      // Create and start loop
      if (loopRef.current) {
        loopRef.current.dispose();
      }

      // Start Tone context
      await Tone.start();

      // Create a loop that triggers on each beat
      loopRef.current = new Tone.Loop((time) => {
        // Use padsRef to get current pad states
        padsRef.current.forEach((pad) => {
          if (pad.active && pad.player && pad.player.loaded && !pad.muted) {
            // Start the player at the scheduled time
            // Don't use sync() - just trigger directly with time
            pad.player.start(time);
          }
        });
      }, "4n"); // Quarter note (1 beat)

      loopRef.current.start(0);
      Tone.Transport.start();
      setIsPlaying(true);
    } else {
      // Stop transport - don't unsync players, just stop the loop
      if (loopRef.current) {
        loopRef.current.stop();
      }
      Tone.Transport.stop();
      setIsPlaying(false);
    }
  }, [isPlaying]);

  return {
    pads,
    isPlaying,
    bpm,
    loadSound,
    togglePad,
    clearPad,
    updatePadVolume,
    updateBPM,
    togglePlayback,
    toggleMute,
  };
};

export default useAudio;
