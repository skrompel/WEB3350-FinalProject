import React, { useState, useEffect } from "react";
import PlayControls from "./components/PlayControls.jsx";
import SoundSearch from "./components/SoundSearch.jsx";
import PadGrid from "./components/PadGrid.jsx";
import Mixer from "./components/Mixer.jsx";
import useAudio from "./hooks/useAudio.js";
import { getDefaultDrumSounds } from "./utils/freesoundApi.js";
import styles from "./styles/App.module.css";

function App() {
  const {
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
  } = useAudio(120);

  const [selectedPad, setSelectedPad] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load default sounds on mount
  useEffect(() => {
    const loadDefaults = async () => {
      try {
        const defaultSounds = await getDefaultDrumSounds();

        // Load sounds into pads
        for (let i = 0; i < Math.min(defaultSounds.length, 8); i++) {
          if (defaultSounds[i]) {
            await loadSound(i, defaultSounds[i]);
          }
        }

        setIsLoading(false);
      } catch (err) {
        console.error("Error loading default sounds:", err);
        setError(
          "Failed to load default sounds. You can still search and add sounds manually."
        );
        setIsLoading(false);
      }
    };

    loadDefaults();
  }, []);

  const handleSoundSelect = async (sound) => {
    // Find the first empty pad or use pad 0
    let padIndex = pads.findIndex((pad) => !pad.sound);
    if (padIndex === -1) {
      padIndex = 0;
    }

    const success = await loadSound(padIndex, sound);
    if (success) {
      console.log(`Sound loaded into pad ${padIndex + 1}`);
    } else {
      alert("Failed to load sound. Please try another one.");
    }
  };

  if (isLoading) {
    return (
      <div className={styles.app}>
        <div className={styles.container}>
          <div className={styles.loading}>LOADING DEFAULT SOUNDS...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}></div>
            <h1 className={styles.title}>React BeatLab</h1>
            <div className={styles.logoIcon}></div>
          </div>
          <p className={styles.subtitle}>——— NEO-SYNTHWAVE DRUM MACHINE ———</p>
        </header>

        {error && <div className={styles.error}>{error}</div>}

        {/* Control Panel */}
        <div className={styles.controlPanel}>
          <div className={styles.controls}>
            <PlayControls
              isPlaying={isPlaying}
              bpm={bpm}
              onTogglePlayback={togglePlayback}
              onBPMChange={updateBPM}
            />
            <SoundSearch onSoundSelect={handleSoundSelect} />
          </div>
        </div>

        {/* Pad Grid Section */}
        <div className={styles.padSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}></div>
            <h2 className={styles.sectionTitle}>PAD GRID</h2>
            <div className={`${styles.sectionIcon} ${styles.right}`}></div>
          </div>
          <PadGrid pads={pads} onTogglePad={togglePad} isPlaying={isPlaying} />
        </div>

        {/* Mixer Section */}
        <Mixer
          pads={pads}
          onVolumeChange={updatePadVolume}
          onMuteToggle={toggleMute}
          onClearPad={clearPad}
        />
      </div>
    </div>
  );
}

export default App;
