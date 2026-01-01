import React, { useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Animated,
  Keyboard,
} from 'react-native';

interface OTPInputProps {
  length?: number;
  value: string[];
  onChange: (value: string[]) => void;
  error?: boolean;
  autoFocus?: boolean;
}

export const OTPInput: React.FC<OTPInputProps> = ({
  length = 4,
  value,
  onChange,
  error = false,
  autoFocus = true,
}) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const scaleValues = useRef(
    Array.from({ length }, () => new Animated.Value(1))
  ).current;

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      // Small delay to ensure keyboard is ready
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [autoFocus]);

  const handleChange = (index: number, text: string) => {
    // Only allow numeric input
    const numericValue = text.replace(/[^0-9]/g, '');
    if (numericValue.length > 1) {
      // Handle paste: fill multiple inputs
      const pastedDigits = numericValue.slice(0, length);
      const newValue = [...value];
      pastedDigits.split('').forEach((digit, i) => {
        if (index + i < length) {
          newValue[index + i] = digit;
        }
      });
      onChange(newValue);
      
      // Focus the next empty input or the last one
      const nextEmptyIndex = newValue.findIndex((v, i) => i >= index && !v);
      const focusIndex = nextEmptyIndex !== -1 ? nextEmptyIndex : Math.min(index + pastedDigits.length, length - 1);
      inputRefs.current[focusIndex]?.focus();
      return;
    }

    const newValue = [...value];
    newValue[index] = numericValue.slice(-1);
    onChange(newValue);

    // Animate input
    Animated.sequence([
      Animated.spring(scaleValues[index], {
        toValue: 1.2,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.spring(scaleValues[index], {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
    ]).start();

    // Auto-advance to next input
    if (numericValue && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {Array.from({ length }).map((_, index) => (
        <Animated.View
          key={index}
          style={[
            styles.inputWrapper,
            { transform: [{ scale: scaleValues[index] }] },
          ]}
        >
          <TextInput
            ref={ref => (inputRefs.current[index] = ref)}
            style={[
              styles.input,
              value[index] && styles.inputFilled,
              error && styles.inputError,
            ]}
            value={value[index] || ''}
            onChangeText={text => handleChange(index, text)}
            onKeyPress={({ nativeEvent }) =>
              handleKeyPress(index, nativeEvent.key)
            }
            keyboardType="number-pad"
            maxLength={1}
            selectTextOnFocus
            autoFocus={autoFocus && index === 0}
          />
        </Animated.View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 24,
    paddingHorizontal: 8,
  },
  inputWrapper: {
    flex: 1,
    marginHorizontal: 4,
  },
  input: {
    width: '100%',
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  inputFilled: {
    borderColor: '#00CFFF',
    backgroundColor: 'rgba(0, 207, 255, 0.1)',
  },
  inputError: {
    borderColor: '#FF3B30',
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
});

