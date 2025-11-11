'use client';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ImSearch } from 'react-icons/im';
import Fuse from 'fuse.js';
import { toast } from 'react-toastify';
import apiClient from './apiClient';

const SearchComponent = ({
  endpoint,
  command,
  searchKeys,
  onSearchResults,
  onQueryChange,
  categories = [],
  placeholder = 'Search...',
  manualSearchQuery = ''
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [allResults, setAllResults] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [inputDisabled, setInputDisabled] = useState(false);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);

useEffect(() => {
  // Focus only on desktop
  if (!inputDisabled && searchInputRef.current && window.innerWidth > 768) {
    searchInputRef.current.focus();
  }
}, [inputDisabled]);


  // Handle empty query state
  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setInputDisabled(true);
      setShowSuggestions(false);

      const timeout = setTimeout(() => {
        setInputDisabled(false);
      }, 800);

      return () => clearTimeout(timeout);
    }
  }, [searchQuery]);



  useEffect(() => {
    if (manualSearchQuery) {
      setSearchQuery(manualSearchQuery);
      // setInputDisabled(false);
    }
  }, [manualSearchQuery]);

  const fuse = useMemo(() => {
    return new Fuse(allResults, {
      keys: searchKeys,
      includeScore: true,
      threshold: 0.4,
      minMatchCharLength: 2,
    });
  }, [allResults]);

  useEffect(() => {
    if (onQueryChange) {
      onQueryChange(searchQuery);
    }
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim().length >= 1) {
        fetchSearchResults(searchQuery.trim());
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const fetchSearchResults = async (query) => {
    setIsSearching(true);
    try {
      const response = await apiClient.post(endpoint, {
        command,
        searchQuery: query,
        limit: 100,
        categories: categories,
      });

      if (response.data.status === 'success') {
        const results = response.data.response;
        if (query.trim().length > 3) {
          setAllResults(results);
        }

        // Fuse search for better suggestions
        const fuseResults = fuse.search(query).map((r) => r.item);
        setSuggestions(fuseResults.length ? fuseResults : results);
        setShowSuggestions(true);
        onSearchResults(fuseResults.length ? fuseResults : results);
      } else {
        setSuggestions([]);
        onSearchResults([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Error fetching search results');
      setSuggestions([]);
      onSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
  };

  const handleSuggestionClick = (item) => {
    setSearchQuery(item[searchKeys[0]]);
    setShowSuggestions(false);
    onSearchResults([item]);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex justify-center mb-6" ref={searchRef}>
      <div className="max-w-xs w-full relative">
        <input
          type="text"
          ref={searchInputRef}
            autoComplete="off"
          className="w-full pl-10 py-3 text-base bme-input border border-bme_blue rounded-lg focus:outline-none focus:border-bme_blue focus:ring-1 focus:ring-bme_blue"
          placeholder={inputDisabled ? 'Please wait...' : placeholder}
          value={searchQuery}
          onChange={handleSearchChange}
    disabled={(manualSearchQuery.length === 0) && inputDisabled}
          onFocus={() => searchQuery.trim() && setShowSuggestions(true)}
        />
        <button
          className="absolute top-0 right-0 border-l border bg-bme_white border-bme_blue focus:outline-none h-full w-14 flex justify-center items-center hover:bg-bme_blue rounded-r-lg group"

        >
          <ImSearch className="w-6 h-6 group-hover:w-7 group-hover:h-7 fill-bme_blue transition-colors duration-200 group-hover:fill-white" />
        </button>

    
      </div>
    </div>
  );
};

export default SearchComponent;
