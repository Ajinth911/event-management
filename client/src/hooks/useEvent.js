import { useState, useEffect, useCallback } from 'react';
import { publicApi } from '../services/api';
import { useTheme } from '../context/ThemeContext';

/**
 * Fetches the live published event (or specific slug) from the API along with
 * all dynamic sections, speakers, schedule, ticket tiers, and custom form fields.
 */
export function useEvent(slug = null) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { applyThemeTokens } = useTheme();

  const fetchEvent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await publicApi.getLiveEvent(slug);
      const payload = response.data?.data;
      setData(payload);
      if (payload?.theme) {
        applyThemeTokens(payload.theme);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load the event right now. Please make sure the server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, [slug, applyThemeTokens]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  return {
    event: data?.event || null,
    sections: data?.sections || [],
    speakers: data?.speakers || [],
    schedule: data?.schedule || [],
    tickets: data?.tickets || [],
    formFields: data?.formFields || [],
    theme: data?.theme || null,
    loading,
    error,
    refetch: fetchEvent,
  };
}

export default useEvent;

