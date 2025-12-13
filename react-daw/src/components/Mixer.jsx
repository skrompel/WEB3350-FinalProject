import React from "react";
import styles from "../styles/Mixer.module.css";

const Mixer = ({ pads, onVolumeChange, onMuteToggle, onClearPad }) => {
  // Convert dB to percentage (0% to 100%)
  const dbToPercent = (db) => {
    // Map -40dB to 0dB -> 0% to 100%
    return Math.round(((db + 40) / 40) * 100);
  };

  // Convert percentage to dB
  const percentToDb = (percent) => {
    return (percent / 100) * 40 - 40;
  };

  return (
    <div className={styles.mixerContainer}>
      <div className={styles.mixerHeader}>
        <div className={styles.headerIcon}></div>
        <h2 className={styles.mixerTitle}>MIXER</h2>
        <div className={`${styles.headerIcon} ${styles.right}`}></div>
      </div>

      <div className={styles.mixerGrid}>
        {pads.map((pad) => (
          <div key={pad.id} className={styles.mixerChannel}>
            <div className={styles.channelHeader}>
              <span className={styles.padLabel}>PAD {pad.id + 1}</span>
              <div className={styles.channelControls}>
                <button
                  className={`${styles.muteButton} ${
                    pad.muted ? styles.muted : ""
                  }`}
                  onClick={() => onMuteToggle(pad.id)}
                  title={pad.muted ? "Unmute" : "Mute"}
                  disabled={!pad.sound}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    {pad.muted ? (
                      // Muted icon (speaker with X)
                      <>
                        <path
                          d="M8 3L4 6H1v4h3l4 3V3z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          fill="none"
                        />
                        <line
                          x1="10"
                          y1="6"
                          x2="14"
                          y2="10"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <line
                          x1="14"
                          y1="6"
                          x2="10"
                          y2="10"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                      </>
                    ) : (
                      // Unmuted icon (speaker with waves)
                      <>
                        <path
                          d="M8 3L4 6H1v4h3l4 3V3z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          fill="none"
                        />
                        <path
                          d="M10 6c1 1 1 3 0 4"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          fill="none"
                        />
                        <path
                          d="M12 4c2 2 2 6 0 8"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          fill="none"
                        />
                      </>
                    )}
                  </svg>
                </button>
                {pad.sound && (
                  <button
                    className={styles.clearButton}
                    onClick={() => onClearPad(pad.id)}
                    title="Clear pad"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            <div className={styles.sliderContainer}>
              <input
                type="range"
                min="0"
                max="100"
                value={dbToPercent(pad.volume)}
                onChange={(e) => {
                  const percent = parseInt(e.target.value, 10);
                  const db = percentToDb(percent);
                  onVolumeChange(pad.id, db);
                }}
                className={styles.verticalSlider}
                disabled={!pad.sound}
              />
            </div>

            <div className={styles.volumeDisplay}>
              {pad.sound ? `${dbToPercent(pad.volume)}%` : "--"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Mixer;
