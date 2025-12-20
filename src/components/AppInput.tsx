import React, { useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  Animated,
} from 'react-native';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: object;
}

const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  containerStyle,
  onFocus,
  onBlur,
  ...textInputProps
}) => {
  const borderColorAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const borderColorInterpolation = borderColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.border.secondary, colors.border.focus],
  });

  const handleFocus = (e: any) => {
    Animated.parallel([
      Animated.spring(borderColorAnim, {
        toValue: 1,
        useNativeDriver: false,
        tension: 50,
        friction: 7,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1.01,
        useNativeDriver: false,
        tension: 50,
        friction: 7,
      }),
    ]).start();
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    Animated.parallel([
      Animated.spring(borderColorAnim, {
        toValue: 0,
        useNativeDriver: false,
        tension: 50,
        friction: 7,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: false,
        tension: 50,
        friction: 7,
      }),
    ]).start();
    onBlur?.(e);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Animated.View
        style={[
          styles.inputWrapper,
          {
            borderColor: borderColorInterpolation,
            shadowOpacity: borderColorAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.3],
            }),
            shadowRadius: borderColorAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 8],
            }),
            shadowColor: colors.primary.glow,
            shadowOffset: { width: 0, height: 0 },
            transform: [{ scale: scaleAnim }],
          },
          error && styles.inputError,
        ]}
      >
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.text.tertiary}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...textInputProps}
        />
      </Animated.View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.main,
    marginBottom: spacing.sm,
  },
  inputWrapper: {
    backgroundColor: colors.card.background,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    paddingVertical: spacing.sm,
  },
  inputError: {
    borderColor: colors.error.main,
  },
  errorText: {
    color: colors.error.main,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xs,
  },
});

export default AppInput;

