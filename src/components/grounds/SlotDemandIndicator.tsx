import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';

export interface SlotMeta {
  isPopular?: boolean;
  recentBookingAt?: string; // ISO date string
  activeViewers?: number;
  holdExpiresAt?: string; // ISO date string
}

// Feature flag - can be controlled via app config or environment
const SLOT_DEMAND_ENABLED = true;

interface SlotDemandIndicatorProps {
  slotMeta?: SlotMeta;
  holdExpiresAt?: Date | null; // Local hold state (not from server)
  onHoldExpired?: () => void;
}

/**
 * SlotDemandHint Component
 * 
 * Premium, subtle one-line demand indicators:
 * - 🔥 Popular today
 * - 👀 3 viewing
 * - ⚡ Booked 20m ago
 * - 🔒 Held 4:30 (inline, only when selected)
 * 
 * Priority: Popular > Viewing > Recent > Hold
 * Pure component - no side effects, no network calls
 */
export const SlotDemandIndicator = React.memo<SlotDemandIndicatorProps>(({
  slotMeta,
  holdExpiresAt,
  onHoldExpired,
}) => {
  const [holdTimeRemaining, setHoldTimeRemaining] = useState<number | null>(null);

  // Calculate relative time for recent booking (memoized)
  const getRelativeTime = useCallback((dateString: string): string => {
    const bookingTime = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - bookingTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    }
    return '';
  }, []);

  // Handle hold timer countdown (isolated, no refetches)
  useEffect(() => {
    if (!holdExpiresAt) {
      setHoldTimeRemaining(null);
      return;
    }

    const updateTimer = () => {
      const now = new Date();
      const remaining = Math.max(0, Math.floor((holdExpiresAt.getTime() - now.getTime()) / 1000));

      if (remaining <= 0) {
        setHoldTimeRemaining(null);
        if (onHoldExpired) {
          onHoldExpired();
        }
      } else {
        setHoldTimeRemaining(remaining);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [holdExpiresAt, onHoldExpired]);

  // Format hold timer (MM:SS)
  const formatHoldTimer = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Determine which indicator to show (priority: Popular > Viewing > Recent > Hold)
  const indicatorText = useMemo(() => {
    if (!SLOT_DEMAND_ENABLED) return null;

    // Priority 1: Popular
    if (slotMeta?.isPopular) {
      return '🔥 Popular today';
    }

    // Priority 2: Viewers (only if ≥2)
    if (slotMeta?.activeViewers && slotMeta.activeViewers >= 2) {
      return `👀 ${slotMeta.activeViewers} viewing`;
    }

    // Priority 3: Recent booking
    if (slotMeta?.recentBookingAt) {
      const relativeTime = getRelativeTime(slotMeta.recentBookingAt);
      if (relativeTime) {
        return `⚡ Booked ${relativeTime}`;
      }
    }

    // Priority 4: Hold timer (only if active and selected)
    if (holdExpiresAt && holdTimeRemaining !== null) {
      return `🔒 Held ${formatHoldTimer(holdTimeRemaining)}`;
    }

    return null;
  }, [slotMeta, holdExpiresAt, holdTimeRemaining, getRelativeTime, formatHoldTimer]);

  // Don't render if no indicator
  if (!indicatorText) {
    return null;
  }

  // Determine if this is a hold timer (for styling)
  const isHoldTimer = holdExpiresAt && holdTimeRemaining !== null;

  return (
    <Text 
      style={[
        styles.hintText,
        isHoldTimer && styles.holdText,
      ]}
      numberOfLines={1}
    >
      {indicatorText}
    </Text>
  );
}, (prevProps, nextProps) => {
  // Custom comparison for React.memo
  return (
    prevProps.slotMeta?.isPopular === nextProps.slotMeta?.isPopular &&
    prevProps.slotMeta?.activeViewers === nextProps.slotMeta?.activeViewers &&
    prevProps.slotMeta?.recentBookingAt === nextProps.slotMeta?.recentBookingAt &&
    prevProps.holdExpiresAt?.getTime() === nextProps.holdExpiresAt?.getTime()
  );
});

const styles = StyleSheet.create({
  hintText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.65)',
    fontWeight: '500',
    marginTop: 2,
    letterSpacing: 0.1,
  },
  holdText: {
    color: '#FFB84D', // Soft amber for hold timer
    fontWeight: '600',
  },
});

export default SlotDemandIndicator;

