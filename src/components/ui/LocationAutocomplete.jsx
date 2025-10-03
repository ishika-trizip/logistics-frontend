import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { buildGoogleMapsUrl } from '@/api/googleMapsApi';

const LocationAutocomplete = ({ 
  label, 
  value, 
  onChange, 
  onLocationSelect, 
  placeholder = "Search for a location...",
  required = false,
  error = null,
  className = "",
  disabled = false
}) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [coordinates, setCoordinates] = useState(null);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);
  
  // Debounce the search query to avoid too many API calls
  const debouncedQuery = useDebounce(query, 300);

  // Handle clicks outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target) &&
          inputRef.current && !inputRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle value prop changes (for form reset and edit mode)
  useEffect(() => {
    if (value !== query) {
      setQuery(value || '');
      if (!value) {
        // Reset all state when value is cleared
        setSelectedLocation(null);
        setCoordinates(null);
        setSuggestions([]);
        setShowSuggestions(false);
        setHasUserInteracted(false);
      }
    }
  }, [value]);

  // Search for locations when query changes
  // IMPORTANT: Skip searching if a location is already selected to avoid
  // triggering an extra autocomplete request right after selection
  // Also skip if user hasn't interacted with the input yet (prevents auto-opening on form load)
  useEffect(() => {
    if (selectedLocation) {
      return; // prevent extra API call after selecting a suggestion
    }

    // Only search if user has interacted with the input
    if (hasUserInteracted && debouncedQuery && debouncedQuery.length >= 3) {
      searchLocations(debouncedQuery);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [debouncedQuery, selectedLocation, hasUserInteracted]);

  // Search locations using Google Places API
  const searchLocations = async (searchQuery) => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    try {
      // First try to use Places API for autocomplete
      const placesResponse = await fetch(buildGoogleMapsUrl('PLACES_AUTOCOMPLETE') + `?input=${encodeURIComponent(searchQuery)}`);
      
      if (placesResponse.ok) {
        const placesData = await placesResponse.json();
        if (placesData.predictions && placesData.predictions.length > 0) {
          setSuggestions(placesData.predictions);
          setShowSuggestions(true);
          return;
        }
      }

      // Fallback to geocoding if Places API doesn't return results
      const geocodeResponse = await fetch(buildGoogleMapsUrl('GEOCODE_SEARCH') + `?address=${encodeURIComponent(searchQuery)}`);
      
      if (geocodeResponse.ok) {
        const geocodeData = await geocodeResponse.json();
        if (geocodeData.results && geocodeData.results.length > 0) {
          // Convert geocoding results to suggestion format
          const geocodeSuggestions = geocodeData.results.map(result => ({
            place_id: result.place_id,
            description: result.formatted_address,
            structured_formatting: {
              main_text: result.formatted_address.split(',')[0],
              secondary_text: result.formatted_address.split(',').slice(1).join(',').trim()
            }
          }));
          setSuggestions(geocodeSuggestions);
          setShowSuggestions(true);
        }
      }
    } catch (error) {
      console.error('Error searching locations:', error);
      // Fallback to basic suggestions
      setSuggestions([{ 
        place_id: 'fallback', 
        description: searchQuery,
        structured_formatting: { main_text: searchQuery, secondary_text: '' }
      }]);
      setShowSuggestions(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle location selection
  const handleLocationSelect = async (suggestion) => {
    try {
      // Get detailed place information using the place_id
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'}/places/details?place_id=${suggestion.place_id}`
      );

      if (response.ok) {
        const placeDetails = await response.json();
        
        if (placeDetails.status === 'OK' && placeDetails.result) {
          const result = placeDetails.result;
          const coordinates = result.geometry?.location;

          if (coordinates && coordinates.lat && coordinates.lng) {
            const locationData = {
              place_id: suggestion.place_id,
              formatted_address: result.formatted_address || suggestion.description,
              coordinates: coordinates,
              components: result.address_components || []
            };

            setSelectedLocation(locationData);
            setCoordinates(coordinates);
            setQuery(result.formatted_address || suggestion.description);
            setShowSuggestions(false);

            onChange(result.formatted_address || suggestion.description);
            if (onLocationSelect) {
              onLocationSelect(locationData);
            }
          } else {
            // Fallback if no coordinates in place details
            const fallbackData = {
              place_id: suggestion.place_id,
              formatted_address: suggestion.description,
              coordinates: null,
              components: []
            };

            setSelectedLocation(fallbackData);
            setQuery(suggestion.description);
            setShowSuggestions(false);

            onChange(suggestion.description);
            if (onLocationSelect) {
              onLocationSelect(fallbackData);
            }
          }
        } else {
          throw new Error('Failed to get place details');
        }
      } else {
        throw new Error('Failed to fetch place details');
      }
    } catch (error) {
      console.error('Error in location selection:', error);
      // Fallback to basic selection
      const fallbackData = {
        place_id: suggestion.place_id,
        formatted_address: suggestion.description,
        coordinates: null,
        components: []
      };

      setSelectedLocation(fallbackData);
      setQuery(suggestion.description);
      setShowSuggestions(false);

      onChange(suggestion.description);
      if (onLocationSelect) {
        onLocationSelect(fallbackData);
      }
    }
  };

  // Handle input change
  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setQuery(newValue);
    setShowSuggestions(false);
    setHasUserInteracted(true); // Mark that user has interacted
    
    // Clear selected location if user is typing
    if (selectedLocation) {
      setSelectedLocation(null);
      setCoordinates(null);
    }
    
    // Call parent onChange
    onChange(newValue);
  };

  // Clear the input
  const handleClear = () => {
    setQuery('');
    setSelectedLocation(null);
    setCoordinates(null);
    setSuggestions([]);
    setShowSuggestions(false);
    onChange('');
    if (onLocationSelect) {
      onLocationSelect(null);
    }
  };

  // Handle input focus
  const handleFocus = () => {
    setHasUserInteracted(true); // Mark that user has interacted
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className={`space-y-1 ${className}`}>
      <label className="flex items-center gap-2 text-xs font-medium text-gray-700">
        <MapPin className="w-4 h-4" />
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={handleFocus}
            placeholder={placeholder}
            disabled={disabled}
            className={`w-full bg-white pl-10 pr-10 py-2.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
              error ? 'border-red-500' : ''
            } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          
          {query && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          </div>
        )}

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          >
            {suggestions.map((suggestion, index) => (
              <button
                key={suggestion.place_id || index}
                type="button"
                onClick={() => handleLocationSelect(suggestion)}
                className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors border-b border-gray-100 last:border-b-0"
              >
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {suggestion.structured_formatting?.main_text || suggestion.description}
                    </div>
                    {suggestion.structured_formatting?.secondary_text && (
                      <div className="text-xs text-gray-500 truncate">
                        {suggestion.structured_formatting.secondary_text}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="text-red-500 text-xs">{error}</p>
      )}
    </div>
  );
};

export default LocationAutocomplete;
