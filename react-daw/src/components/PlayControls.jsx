import React from "react";
import styles from "../styles/PlayControls.module.css";

const PlayControls = ({ isPlaying, bpm, onTogglePlayback, onBPMChange }) => {
  return (
    <div className={styles.playControls}>
      <button
        className={`${styles.playButton} ${isPlaying ? styles.playing : ""}`}
        onClick={onTogglePlayback}
      >
        {isPlaying ? (
          <>
            <div className={styles.stopIcon}></div>
            STOP
          </>
        ) : (
          <>
            <div className={styles.playIcon}></div>
            PLAY
          </>
        )}
      </button>

      <div className={styles.bpmControl}>
        <label className={styles.bpmLabel} htmlFor="bpm-slider">
          BPM
        </label>
        <div className={styles.sliderContainer}>
          <input
            id="bpm-slider"
            type="range"
            min="60"
            max="180"
            value={bpm}
            onChange={(e) => onBPMChange(parseInt(e.target.value, 10))}
            className={styles.slider}
          />
        </div>
        <div className={styles.bpmValue}>{bpm}</div>
      </div>
    </div>
  );
};

export default PlayControls;
