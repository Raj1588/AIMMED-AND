import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook for real-time notifications without page reloads.
 * Uses event-based updates instead of forcing full page refreshes.
 */
export const useRealtimeNotifications = () => {
  const channelRef = useRef<any>(null);

  // Create a stable callback that dispatches custom events
  const handleNotification = useCallback((payload: any) => {
    // Dispatch a custom event that components can listen to
    const event = new CustomEvent('lab-notification', { 
      detail: { 
        type: payload.new?.type,
        data: payload.new 
      }
    });
    window.dispatchEvent(event);
  }, []);

  useEffect(() => {
    // Only create channel if not already subscribed
    if (channelRef.current) return;

    channelRef.current = supabase
      .channel('notifications-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications'
        },
        handleNotification
      )
      .subscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [handleNotification]);
};
