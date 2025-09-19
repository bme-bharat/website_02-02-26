'use client'

import DOMPurify from 'dompurify';
import { useEffect, useState } from 'react';

const RichTextDisplay = ({ content, className = '', limit, searchQuery }) => {
  const [renderedContent, setRenderedContent] = useState('');
  const [isPlainText, setIsPlainText] = useState(false);

  useEffect(() => {
    const raw = content || '';

    // Check if content contains HTML tags
    const hasHtml = /<\/?[a-z][\s\S]*>/i.test(raw);
    setIsPlainText(!hasHtml);

    // Sanitize content
    let sanitized = DOMPurify.sanitize(raw, {
      ALLOWED_TAGS: [
        'p', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'br', 'b',
      ],
      ALLOWED_ATTR: ['href', 'target', 'rel']
    });

    // Apply character limit if specified
    let processedContent = sanitized;
    if (limit) {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = sanitized;
      const plainText = tempDiv.textContent || tempDiv.innerText || '';
      processedContent = plainText.length > limit ?
        plainText.slice(0, limit) + '...' :
        plainText;

      // If we truncated, it's now plain text
      if (plainText.length > limit) {
        setIsPlainText(true);
      }
    }

    // Apply search highlighting if query exists
    if (searchQuery && searchQuery.trim()) {
      const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedQuery})`, 'gi');

      if (isPlainText) {
        processedContent = processedContent.replace(
          regex,
          `<mark class="bg-bme_blue text-white dark:bg-white dark:text-black rounded-sm">$1</mark>`
        );
      } else {
        // For HTML content, we need to highlight text nodes while preserving HTML structure
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = processedContent;
        highlightTextNodes(tempDiv, regex);
        processedContent = tempDiv.innerHTML;
      }
    }

    setRenderedContent(processedContent);
  }, [content, limit, searchQuery]);

  // Helper function to highlight text nodes in HTML
  const highlightTextNodes = (node, regex) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const newText = node.nodeValue.replace(
        regex,
        `<mark class="bg-bme_blue text-white dark:bg-white dark:text-black rounded-sm">$1</mark>`
      );
      if (newText !== node.nodeValue) {
        const newSpan = document.createElement('span');
        newSpan.innerHTML = newText;
        node.parentNode.replaceChild(newSpan, node);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE && node.childNodes) {
      Array.from(node.childNodes).forEach(child => highlightTextNodes(child, regex));
    }
  };

  if (isPlainText) {
    // Plain text: show in <p> with text-justify
    return (
      <p
        style={{ whiteSpace: "pre-wrap" }}
        className={`dark:text-white ${className}`}
        dangerouslySetInnerHTML={{ __html: renderedContent  }}
      />
    );
  }

  // Rich HTML content
return (
  <div
    className={`rich-text-content ${className} dark:text-white 
      leading-normal [&>ul]:my-2 [&>ul>li]:mb-1`}
    dangerouslySetInnerHTML={{ __html: renderedContent }}
  />
);
};

export default RichTextDisplay;