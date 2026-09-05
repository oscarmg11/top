export function steamVideo(value: unknown): string {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      url.hostname.endsWith('.steamstatic.com') &&
      /\.(mp4|webm|m3u8)$/.test(url.pathname)
      ? url.href
      : '';
  } catch {
    return '';
  }
}

export function steamTrailer(movies: any): string {
  if (!Array.isArray(movies)) return '';
  const sorted = [...movies]
    .filter(Boolean)
    .sort((a, b) => Number(!!b.highlight) - Number(!!a.highlight));
  for (const movie of sorted) {
    for (const candidate of [
      movie.mp4?.max,
      movie.mp4?.['480'],
      movie.webm?.max,
      movie.hls_h264,
    ]) {
      const url = steamVideo(candidate);
      if (url) return url;
    }
  }
  return '';
}

export function movieTrailer(videos: any): string {
  if (!Array.isArray(videos)) return '';
  const video = videos.find(
    (v) =>
      v?.site === 'YouTube' &&
      v.type === 'Trailer' &&
      v.official === true &&
      typeof v.key === 'string' &&
      /^[\w-]{11}$/.test(v.key),
  );
  return video ? `https://www.youtube.com/watch?v=${video.key}` : '';
}
