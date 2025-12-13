import React from "react";
import Pad from "./Pad.jsx";
import styles from "../styles/PadGrid.module.css";

const PadGrid = ({ pads, onTogglePad }) => {
  return (
    <div className={styles.padGrid}>
      {pads.map((pad) => (
        <Pad key={pad.id} pad={pad} onToggle={onTogglePad} />
      ))}
    </div>
  );
};

export default PadGrid;
