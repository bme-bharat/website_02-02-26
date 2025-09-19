export default function extractPlainTextFromHTML(html = '', limit = null) {
  const textOnly = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

  if (limit && typeof limit === 'number') {
    return textOnly.length > limit ? textOnly.slice(0, limit) + '...' : textOnly;
  }

  return textOnly;
}
