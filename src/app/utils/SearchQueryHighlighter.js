'use client';
import React from 'react';

// Utility to escape regex special characters
const escapeRegExp = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& means the whole match
};

const SearchQueryHighlighter = ({ text = '', query = '', maxLength, nonHighlightClass }) => {
  if (!text) return null;

  const truncatedText = text.length > maxLength ? text.slice(0, maxLength) + '...' : text;

  if (!query) {
    return <span className={nonHighlightClass}>{truncatedText}</span>;
  }

  const safeQuery = escapeRegExp(query); // ✅ escape special chars
  const regex = new RegExp(`(${safeQuery})`, 'gi');
  const parts = truncatedText.split(regex);

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={index}
            className="bg-bme_blue text-white dark:bg-white dark:text-black rounded-sm"
          >
            {part}
          </mark>
        ) : (
          <span key={index} className={nonHighlightClass}>
            {part}
          </span>
        )
      )}
    </>
  );
};

export default SearchQueryHighlighter;
