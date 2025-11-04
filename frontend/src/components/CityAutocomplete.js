import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { searchCities } from '../data/cities';
import './CityAutocomplete.css';

const CityAutocomplete = ({ value, onChange, onCitySelect, placeholder = "Начните вводить название города..." }) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [suggestionsPosition, setSuggestionsPosition] = useState({ top: 0, left: 0, width: 0 });
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  const updateSuggestionsPosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setSuggestionsPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }
  };

  useEffect(() => {
    const searchCitiesAsync = async () => {
      if (query.length >= 2) {
        setLoading(true);
        try {
          const results = await searchCities(query);
          setSuggestions(results);
          setShowSuggestions(results.length > 0);
          if (results.length > 0) {
            updateSuggestionsPosition();
          }
        } catch (error) {
          console.error('Ошибка поиска городов:', error);
          setSuggestions([]);
          setShowSuggestions(false);
        } finally {
          setLoading(false);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
      setSelectedIndex(-1);
    };

    // Добавляем задержку для уменьшения количества запросов
    const timeoutId = setTimeout(searchCitiesAsync, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target) && 
          inputRef.current && !inputRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    const handleScroll = () => {
      if (showSuggestions) {
        updateSuggestionsPosition();
      }
    };

    const handleResize = () => {
      if (showSuggestions) {
        updateSuggestionsPosition();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [showSuggestions]);

  const handleInputChange = (e) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    onChange(newQuery);
  };

  const handleCitySelect = (city) => {
    setQuery(`${city.name}, ${city.country}`);
    setShowSuggestions(false);
    onCitySelect(city);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleCitySelect(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
      default:
        // Игнорируем другие клавиши
        break;
    }
  };

  return (
    <div className="city-autocomplete">
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (query.length >= 2 && suggestions.length > 0) {
            setShowSuggestions(true);
            updateSuggestionsPosition();
          }
        }}
        placeholder={placeholder}
        className="city-input"
        autoComplete="off"
      />
      
      {showSuggestions && createPortal(
        <div 
          ref={suggestionsRef} 
          className="suggestions"
          style={{
            position: 'absolute',
            top: suggestionsPosition.top,
            left: suggestionsPosition.left,
            width: suggestionsPosition.width,
            zIndex: 999999
          }}
        >
          {loading ? (
            <div className="suggestion loading">
              <div className="loading-spinner"></div>
              <span>🔍 Ищем города...</span>
            </div>
          ) : suggestions.length > 0 ? (
            suggestions.map((city, index) => (
              <div
                key={`${city.name}-${city.country}`}
                className={`suggestion ${index === selectedIndex ? 'selected' : ''}`}
                onClick={() => handleCitySelect(city)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className="suggestion-main">
                  <span className="city-name">{city.name}</span>
                  <span className="city-country">{city.country}</span>
                </div>
                <div className="suggestion-coords">
                  {city.lat.toFixed(4)}, {city.lon.toFixed(4)}
                </div>
              </div>
            ))
          ) : (
            <div className="suggestion no-results">
              <span>🌍 Город не найден</span>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
};

export default CityAutocomplete;
