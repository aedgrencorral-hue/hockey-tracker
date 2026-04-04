import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useProfile(userId) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single()
      .then(({ data }) => {
        setProfile(data || null);
        setLoading(false);
      });
  }, [userId]);

  const saveProfile = useCallback(async (data) => {
    const record = { ...data, user_id: userId };
    const { data: saved } = await supabase
      .from('profiles')
      .upsert(record, { onConflict: 'user_id' })
      .select()
      .single();
    if (saved) setProfile(saved);
    return saved;
  }, [userId]);

  return { profile, loading, saveProfile };
}
