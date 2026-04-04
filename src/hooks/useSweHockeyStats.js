import { useState } from 'react';
import { fetchSweHockeyStats } from '../utils/scraper';

export function useSweHockeyStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetch(homeTeam, awayTeam, date) {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchSweHockeyStats(homeTeam, awayTeam, date);
      setStats(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return { stats, loading, error, fetchStats: fetch };
}
