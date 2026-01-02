'use client'
import { useEffect, useRef, useState, useMemo } from "react";
import { Search, X } from "lucide-react";
import Fuse from "fuse.js";

const SearchWithSuggestions = ({
  data = [],
  value = "",
  onSearch,
  keys = [],
  placeholder = "Search...",
  renderItem,
}) => {
  const [query, setQuery] = useState(value);
  const [showDropdown, setShowDropdown] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const wrapperRef = useRef(null);

  const fuse = useMemo(() => {
    return new Fuse(data, {
      keys,
      threshold: 0.6,
      ignoreLocation: true,
      minMatchCharLength: 2,
    });
  }, [data, keys]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (val) => {
    setQuery(val);

    if (!val.trim()) {
      setSuggestions([]);
      setShowDropdown(false);
      onSearch("");
      return;
    }

    const results = fuse.search(val).slice(0, 8).map(r => r.item);
    setSuggestions(results);
    setShowDropdown(true);
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    setShowDropdown(false);
    onSearch("");
  };

  return (
    <div ref={wrapperRef} className="relative w-full md:w-80">
      {/* INPUT */}
      <div className="relative mb-2">
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onSearch(query);
              setShowDropdown(false);
            }
            if (e.key === "Escape") handleClear();
          }}
          className="
            w-full pl-10 pr-10 py-2 text-lg
            border border-gray-300 rounded-lg
            outline-none
            focus:outline-none
            focus:border-blue-300
            focus:ring-1
            focus:ring-blue-300
          "

          />

        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* DROPDOWN */}
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute z-20 w-full bg-white border rounded-md shadow max-h-56 overflow-auto">
          {suggestions.map((item, idx) => (
            <div
              key={idx}
              onClick={() => {
                onSearch(item.job_title || item.company_name || item.title);
                setQuery(item.job_title || item.company_name || item.title);
                setShowDropdown(false);
              }}
              className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
            >
              {renderItem ? renderItem(item) : (
                <p className="text-sm">{item.company_name}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchWithSuggestions;
