import React from "react";
import styles from "../styles/PadGrid.module.css";

const Pad = ({ pad, onToggle }) => {
  const handleClick = () => {
    if (pad.sound) {
      onToggle(pad.id);
    }
  };

  const padClasses = `${styles.pad} ${pad.active ? styles.active : ""}`;

  return (
    <div className={padClasses} onClick={handleClick}>
      <div className={styles.padNumber}>{pad.id + 1}</div>

      {pad.sound ? (
        <div className={styles.padName}>{pad.sound.name}</div>
      ) : (
        <div className={styles.padEmpty}>Empty</div>
      )}
    </div>
  );
};

export default Pad;
