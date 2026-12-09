const YOUTUBE_PATTERNS = [
  /(?:youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/,
  /(?:youtu\.be\/)([\w-]{11})/,
  /(?:youtube\.com\/embed\/)([\w-]{11})/,
  /(?:youtube\.com\/shorts\/)([\w-]{11})/,
  /(?:youtube\.com\/live\/)([\w-]{11})/,
  /^([\w-]{11})$/,
];

/**
 * Extract an 11 character YouTube video id from any common YouTube URL.
 * Returns null when the input is not a valid YouTube link.
 */
export function extractVideoId(input = '') {
  const value = String(input).trim();
  if (!value) return null;

  for (const pattern of YOUTUBE_PATTERNS) {
    const match = value.match(pattern);
    if (match) return match[1];
  }

  // Accept URLs with an id inside a query string that we did not explicitly match.
  try {
    const url = new URL(value.startsWith('http') ? value : `https://${value}`);
    const v = url.searchParams.get('v');
    if (v && /^[\w-]{11}$/.test(v)) return v;
  } catch {
    // ignore malformed URLs
  }

  return null;
}

export function canonicalYoutubeUrl(videoId) {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function youtubeThumbnail(videoId) {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
