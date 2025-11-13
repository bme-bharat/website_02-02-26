'use client'

import DOMPurify from 'dompurify';
import { useEffect, useState } from 'react';

const RichTextDisplay = ({ content, className = '', limit, searchQuery }) => {
  const [renderedContent, setRenderedContent] = useState('');

  // Enhanced function to convert URLs to anchor tags
  const convertUrlsToLinks = (text) => {
    // Comprehensive URL pattern that matches all common URL formats
    const urlPattern = /(https?:\/\/[^\s<>"]+|\b(www\.[^\s<>"]+)\b)/gi;
    
    return text.replace(urlPattern, (match) => {
      let fullUrl = match;
      let displayUrl = match;    
      
      // Add protocol if it's a www URL without protocol
      if (match.startsWith('www.')) {
        fullUrl = 'https://' + match;
      }       
      
      // Validate URL and create link
      try {
        const urlObj = new URL(fullUrl);
        
        // Additional validation - ensure it has a valid hostname
        if (urlObj.hostname && urlObj.hostname.includes('.')) {
          // Truncate display URL if too long
          if (displayUrl.length > 50) {
            displayUrl = displayUrl.substring(0, 47) + '...';
          }
          
          return `<a href="${fullUrl}" target="_blank" rel="noopener noreferrer" class="text-blue-500 underline hover:text-blue-700 transition-colors duration-200 cursor-pointer">${displayUrl}</a>`;
        }
        
        return match;
      } catch {
        // If not a valid URL, return original text
        return match;
      }
    });
  };

  // Handle link navigation safely
  const handleLinkClick = (event) => {
    // Only handle clicks on our generated links
    if (event.target.tagName === 'A' && event.target.getAttribute('target') === '_blank') {
      event.preventDefault();
      const href = event.target.getAttribute('href');
      
      if (href) {
        // Additional safety check
        try {
          const url = new URL(href);
          // Only allow http/https protocols
          if (url.protocol === 'http:' || url.protocol === 'https:') {
            window.open(href, '_blank', 'noopener,noreferrer');
          }
        } catch (error) {
          console.warn('Invalid URL:', href);
        }
      }
    }
  };

  useEffect(() => {
    const raw = content || '';

    // Clean up the content - remove spaces but preserve line breaks
    let cleanedContent = raw
      .replace(/>\s+</g, '><')
      .trim()
      .replace(/<p>\s*<\/p>/g, '')
      .replace(/<div>\s*<\/div>/g, '');

    // Convert URLs to links BEFORE sanitization
    // First, extract text content to find URLs, then convert them
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = cleanedContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';

    // Convert URLs in plain text
    let contentWithLinks = cleanedContent;
    
    // If the content is mostly plain text, apply URL conversion directly
    if (!cleanedContent.includes('<') || cleanedContent.trim() === textContent.trim()) {
      contentWithLinks = convertUrlsToLinks(cleanedContent);
    } else {
      // For HTML content, process text nodes to convert URLs
      const processNode = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent;
          const withLinks = convertUrlsToLinks(text);
          if (withLinks !== text) {
            const span = document.createElement('span');
            span.innerHTML = withLinks;
            node.parentNode.replaceChild(span, node);
          }
        } else if (node.nodeType === Node.ELEMENT_NODE && node.childNodes) {
          Array.from(node.childNodes).forEach(processNode);
        }
      };
      
      processNode(tempDiv);
      contentWithLinks = tempDiv.innerHTML;
    }

    // Sanitize content with enhanced URL safety
    let sanitized = DOMPurify.sanitize(contentWithLinks, {
      ALLOWED_TAGS: [
        'p', 'div', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'br', 'b', 'span', 'mark'
      ],
      ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'style'],
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
      ADD_ATTR: ['target', 'rel']
    });

    let processedContent = sanitized;

    // Apply character limit if specified - FIXED VERSION
    if (limit && limit > 0) {
      const plainText = getPlainText(sanitized);
      
      if (plainText.length > limit) {
        processedContent = truncateHtml(sanitized, limit);
      }
    }

    // Apply search highlighting if query exists
    if (searchQuery && searchQuery.trim()) {
      const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedQuery})`, 'gi');

      const highlightDiv = document.createElement('div');
      highlightDiv.innerHTML = processedContent;
      highlightTextNodes(highlightDiv, regex);
      processedContent = highlightDiv.innerHTML;
    }

    setRenderedContent(processedContent);
  }, [content, limit, searchQuery]);

  // Helper function to get plain text from HTML
  const getPlainText = (html) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  };

  // Helper function to highlight text nodes in HTML
  const highlightTextNodes = (node, regex) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const textContent = node.nodeValue;
      if (textContent.trim()) {
        const newText = textContent.replace(
          regex,
          `<mark class="bg-bme_blue text-white dark:bg-white dark:text-black rounded-sm px-1">$1</mark>`
        );
        if (newText !== textContent) {
          const newSpan = document.createElement('span');
          newSpan.innerHTML = newText;
          node.parentNode.replaceChild(newSpan, node);
        }
      }
    } else if (node.nodeType === Node.ELEMENT_NODE && node.childNodes) {
      Array.from(node.childNodes).forEach(child => highlightTextNodes(child, regex));
    }
  };

  // FIXED Helper function to truncate HTML while preserving structure
  const truncateHtml = (html, limit) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    let charCount = 0;
    let shouldTruncate = false;
    
    function traverseNodes(node) {
      if (charCount >= limit) return;
      
      if (node.nodeType === Node.TEXT_NODE) {
        const nodeText = node.textContent;
        const remaining = limit - charCount;
        
        if (nodeText.length > remaining) {
          // Truncate this text node
          node.textContent = nodeText.substring(0, remaining);
          charCount += remaining;
          shouldTruncate = true;
        } else {
          charCount += nodeText.length;
        }
      } else if (node.nodeType === Node.ELEMENT_NODE && node.childNodes) {
        // Process children in order
        for (let i = 0; i < node.childNodes.length; i++) {
          if (charCount >= limit) {
            // Remove remaining siblings if we've reached the limit
            while (node.childNodes.length > i) {
              node.removeChild(node.childNodes[i]);
            }
            shouldTruncate = true;
            break;
          }
          traverseNodes(node.childNodes[i]);
        }
      }
    }
    
    traverseNodes(tempDiv);
    
    // Add ellipsis if content was truncated
    if (shouldTruncate) {
      const ellipsis = document.createTextNode('...');
      tempDiv.appendChild(ellipsis);
    }
    
    return tempDiv.innerHTML;
  };

  // Alternative simpler truncation method
  const truncateHtmlSimple = (html, limit) => {
    const plainText = getPlainText(html);
    
    if (plainText.length <= limit) {
      return html;
    }
    
    // Simple approach: strip HTML, truncate, and return as plain text with ellipsis
    const truncatedText = plainText.substring(0, limit) + '...';
    return truncatedText;
  };

  return (
    <div 
      className={`rich-text-content ${className} dark:text-white 
        [&>p]:mb-2 [&>p:last-child]:mb-0
        [&>div]:mb-2 [&>div:last-child]:mb-0
        [&>ul]:my-2 [&>ul>li]:mb-1 [&>ul>li]:list-disc [&>ul>li]:ml-4
        [&>ol]:my-2 [&>ol>li]:mb-1 [&>ol>li]:list-decimal [&>ol>li]:ml-4
        [&_a]:text-blue-500 [&_a]:underline [&_a:hover]:text-blue-700 [&_a]:cursor-pointer
        [&_strong]:font-bold [&_em]:italic
        whitespace-normal break-words leading-relaxed`}
      dangerouslySetInnerHTML={{ __html: renderedContent }}
      onClick={handleLinkClick}
    />
  );
};

export default RichTextDisplay;
