export function secondsToGameTime(totalSeconds, periodLength = 20 * 60) {
  const period = Math.floor(totalSeconds / periodLength) + 1;
  const withinPeriod = totalSeconds % periodLength;
  const mins = Math.floor(withinPeriod / 60);
  const secs = withinPeriod % 60;
  return {
    period,
    display: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  };
}

export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function buildVideoLink(matchUrl, videoTimestamp) {
  if (!matchUrl) return null;
  try {
    const url = new URL(matchUrl);
    url.searchParams.set('t', videoTimestamp);
    return url.toString();
  } catch {
    const sep = matchUrl.includes('?') ? '&' : '?';
    return `${matchUrl}${sep}t=${videoTimestamp}`;
  }
}
