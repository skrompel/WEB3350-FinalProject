import React, { useState, useRef, useEffect } from "react";
import { searchSounds } from "../utils/freesoundApi.js";
import styles from "../styles/SoundSearch.module.css";

const SoundSearch = ({ onSoundSelect }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsSearching(true);
    try {
      const data = await searchSounds(query);
      setResults(data.results || []);
      setShowResults(true);
    } catch (error) {
      console.error("Search error:", error);
      alert("Failed to search sounds. Please check your API key.");
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleSoundClick = (sound) => {
    onSoundSelect(sound);
    setShowResults(false);
    setQuery("");
  };

  return (
    <div className={styles.searchWrapper} ref={searchRef}>
      <div className={styles.searchContainer}>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Search sounds..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          onFocus={() => results.length > 0 && setShowResults(true)}
        />
        <button
          className={styles.searchButton}
          onClick={handleSearch}
          disabled={isSearching || !query.trim()}
        >
          <div className={styles.searchIcon}></div>
        </button>
      </div>

      {showResults && (
        <div className={styles.searchResults}>
          {isSearching ? (
            <div className={styles.loading}>SEARCHING...</div>
          ) : results.length > 0 ? (
            results.map((sound) => (
              <div
                key={sound.id}
                className={styles.searchResultItem}
                onClick={() => handleSoundClick(sound)}
              >
                <span className={styles.resultName}>{sound.name}</span>
                <span className={styles.resultUser}>by {sound.username}</span>
              </div>
            ))
          ) : (
            <div className={styles.noResults}>No results found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default SoundSearch;
