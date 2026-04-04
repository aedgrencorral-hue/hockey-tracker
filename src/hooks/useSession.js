import { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../lib/supabase';

const STORAGE_KEY = 'hockey_tracker_sessions';

export function useSessions(userId) {
  const [sessions, setSessions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch { return []; }
  });
  const [loadingCloud, setLoadingCloud] = useState(false);

  // Load from Supabase when user is logged in
  useEffect(() => {
    if (!userId) return;
    setLoadingCloud(true);
    supabase
      .from('sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          setSessions(data);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
        setLoadingCloud(false);
      });
  }, [userId]);

  const saveSession = useCallback(async (session) => {
    const record = { ...session, user_id: userId || null };
    setSessions(prev => {
      const idx = prev.findIndex(s => s.id === session.id);
      const updated = idx >= 0
        ? prev.map(s => s.id === session.id ? session : s)
        : [session, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
    if (userId) {
      await supabase.from('sessions').upsert(record, { onConflict: 'id' });
    }
  }, [userId]);

  const deleteSession = useCallback(async (id) => {
    setSessions(prev => {
      const updated = prev.filter(s => s.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
    if (userId) {
      await supabase.from('sessions').delete().eq('id', id);
    }
  }, [userId]);

  return { sessions, saveSession, deleteSession, loadingCloud };
}

export function useActiveSession(initialData, saveSession) {
  const [session, setSession] = useState(() => ({
    id: uuidv4(),
    created_at: new Date().toISOString(),
    ...initialData,
    events: [],
    stats: {
      shots: 0, shotsOnGoal: 0, goals: 0,
      passAttempts: 0, passCompleted: 0,
      hits: 0, penaltyMinutes: 0
    }
  }));

  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [period, setPeriod] = useState(1);
  const intervalRef = useRef(null);
  const autoSaveRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  // Auto-save every 10 seconds
  useEffect(() => {
    autoSaveRef.current = setInterval(() => {
      if (running) {
        setSession(s => { saveSession(s); return s; });
      }
    }, 10000);
    return () => clearInterval(autoSaveRef.current);
  }, [running, saveSession]);

  const addEvent = useCallback((eventType, note = '') => {
    if (navigator.vibrate) navigator.vibrate(50);
    const periodLength = (session.period_length || 20) * 60;
    const withinPeriod = elapsed % periodLength;
    const mins = Math.floor(withinPeriod / 60);
    const secs = withinPeriod % 60;
    const gameTime = `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
    const videoTimestamp = elapsed + (session.video_offset || 120);

    const event = {
      id: uuidv4(),
      event_type: eventType,
      session_timestamp: elapsed,
      video_timestamp: videoTimestamp,
      game_time: gameTime,
      period,
      note
    };

    setSession(s => {
      const events = [event, ...s.events];
      const stats = { ...s.stats };
      if (eventType === 'shot') stats.shots++;
      if (eventType === 'shot_on_goal') { stats.shots++; stats.shotsOnGoal++; }
      if (eventType === 'goal') { stats.shots++; stats.shotsOnGoal++; stats.goals++; }
      if (eventType === 'pass_attempt') stats.passAttempts++;
      if (eventType === 'pass_completed') { stats.passAttempts++; stats.passCompleted++; }
      if (eventType === 'hit') stats.hits++;
      if (eventType === 'penalty_2') stats.penaltyMinutes += 2;
      if (eventType === 'penalty_4') stats.penaltyMinutes += 4;
      if (eventType === 'penalty_5') stats.penaltyMinutes += 5;
      return { ...s, events, stats };
    });

    return event;
  }, [elapsed, period, session.video_offset, session.period_length]);

  const undoLastEvent = useCallback(() => {
    if (navigator.vibrate) navigator.vibrate([50, 30, 50]);
    setSession(s => {
      if (s.events.length === 0) return s;
      const [last, ...rest] = s.events;
      const stats = { ...s.stats };
      const t = last.event_type;
      if (t === 'shot') stats.shots = Math.max(0, stats.shots - 1);
      if (t === 'shot_on_goal') { stats.shots = Math.max(0, stats.shots - 1); stats.shotsOnGoal = Math.max(0, stats.shotsOnGoal - 1); }
      if (t === 'goal') { stats.shots = Math.max(0, stats.shots - 1); stats.shotsOnGoal = Math.max(0, stats.shotsOnGoal - 1); stats.goals = Math.max(0, stats.goals - 1); }
      if (t === 'pass_attempt') stats.passAttempts = Math.max(0, stats.passAttempts - 1);
      if (t === 'pass_completed') { stats.passAttempts = Math.max(0, stats.passAttempts - 1); stats.passCompleted = Math.max(0, stats.passCompleted - 1); }
      if (t === 'hit') stats.hits = Math.max(0, stats.hits - 1);
      if (t === 'penalty_2') stats.penaltyMinutes = Math.max(0, stats.penaltyMinutes - 2);
      if (t === 'penalty_4') stats.penaltyMinutes = Math.max(0, stats.penaltyMinutes - 4);
      if (t === 'penalty_5') stats.penaltyMinutes = Math.max(0, stats.penaltyMinutes - 5);
      return { ...s, events: rest, stats };
    });
  }, []);

  const deleteEvent = useCallback((id) => {
    setSession(s => {
      const event = s.events.find(e => e.id === id);
      if (!event) return s;
      const stats = { ...s.stats };
      const t = event.event_type;
      if (t === 'shot') stats.shots = Math.max(0, stats.shots - 1);
      if (t === 'shot_on_goal') { stats.shots = Math.max(0, stats.shots - 1); stats.shotsOnGoal = Math.max(0, stats.shotsOnGoal - 1); }
      if (t === 'goal') { stats.shots = Math.max(0, stats.shots - 1); stats.shotsOnGoal = Math.max(0, stats.shotsOnGoal - 1); stats.goals = Math.max(0, stats.goals - 1); }
      if (t === 'pass_attempt') stats.passAttempts = Math.max(0, stats.passAttempts - 1);
      if (t === 'pass_completed') { stats.passAttempts = Math.max(0, stats.passAttempts - 1); stats.passCompleted = Math.max(0, stats.passCompleted - 1); }
      if (t === 'hit') stats.hits = Math.max(0, stats.hits - 1);
      if (t === 'penalty_2') stats.penaltyMinutes = Math.max(0, stats.penaltyMinutes - 2);
      if (t === 'penalty_4') stats.penaltyMinutes = Math.max(0, stats.penaltyMinutes - 4);
      if (t === 'penalty_5') stats.penaltyMinutes = Math.max(0, stats.penaltyMinutes - 5);
      return { ...s, events: s.events.filter(e => e.id !== id), stats };
    });
  }, []);

  return {
    session, setSession,
    running, setRunning,
    elapsed, period, setPeriod,
    addEvent, undoLastEvent, deleteEvent
  };
}
