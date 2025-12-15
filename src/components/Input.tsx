import React, { useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: object;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  containerStyle,
  leftIcon,
  rightIcon,
  onRightIconPress,
  onFocus,
  onBlur,
  ...textInputProps
}) => {
  const borderColorAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const borderColorInterpolation = borderColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255, 255, 255, 0.1)', '#00CFFF'],
  });

  const handleFocus = (e: any) => {
    Animated.parallel([
      Animated.spring(borderColorAnim, {
        toValue: 1,
        useNativeDriver: false, // ✅ keep JS-driven
        tension: 50,
        friction: 7,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1.02,
        useNativeDriver: false, // ❗ changed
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
        useNativeDriver: false, // ✅
        tension: 50,
        friction: 7,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: false, // ❗ changed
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
            // borderWidth: borderColorAnim.interpolate({
            //   inputRange: [0, 1],
            //   outputRange: [1, 2],
            // }),
            // shadowColor: borderColorInterpolation,
            shadowOpacity: borderColorAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.5],
            }),
            shadowRadius: borderColorAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 8],
            }),
            shadowOffset: { width: 0, height: 0 },
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {leftIcon && (
          <View style={styles.iconContainer}>
            <Icon name={leftIcon} size={20} color="#9cabba" />
          </View>
        )}
        <TextInput
          style={[
            styles.input,
            leftIcon && styles.inputWithLeftIcon,
            rightIcon && styles.inputWithRightIcon,
          ]}
          placeholderTextColor="#666"
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...textInputProps}
        />
        {rightIcon && (
          <TouchableOpacity
            style={styles.iconContainer}
            onPress={onRightIconPress}
            activeOpacity={0.7}
          >
            <Icon name={rightIcon} size={20} color="#9cabba" />
          </TouchableOpacity>
        )}
      </Animated.View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    minHeight: 48,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#FFFFFF',
  },
  inputWithLeftIcon: {
    paddingLeft: 6,
  },
  inputWithRightIcon: {
    paddingRight: 6,
  },
  iconContainer: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
  },
});

export default Input;
