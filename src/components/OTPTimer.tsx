import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';

interface OTPTimerProps {
  initialSeconds?: number;
  onExpire?: () => void;
}

export const OTPTimer: React.FC<OTPTimerProps> = ({
  initialSeconds = 300, // 5 minutes = 300 seconds
  onExpire,
}) => {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) {
      onExpire?.();
      return;
    }

    const timer = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds, onExpire]);

  const formatTime = (totalSeconds: number): string => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <Text style={styles.timerText}>
      Code expires in {formatTime(seconds)}
    </Text>
  );
};

const styles = StyleSheet.create({
  timerText: {
    fontSize: 14,
    color: '#9cabba',
    textAlign: 'center',
    marginTop: 8,
  },
});

