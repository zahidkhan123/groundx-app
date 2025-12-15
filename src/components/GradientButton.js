import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const GradientButton = ({
  title,
  onPress,
  colors = ['#00FFA3', '#00CFFF'],
  disabled = false,
  loading = false,
  loadingText = 'Loading...',
  style,
  textStyle,
  fullWidth = true,
}) => {
  const gradientColors = disabled ? ['#444', '#222'] : colors;

  return (
    <View style={[styles.container, fullWidth && styles.centerContainer]}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, fullWidth && { width: '90%' }, style]}
      >
        <TouchableOpacity
          style={styles.touchable}
          activeOpacity={0.85}
          onPress={onPress}
          disabled={disabled || loading}
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="small"
                color="#fff"
                style={{ marginRight: 8 }}
              />
              <Text style={[styles.text, textStyle]}>{loadingText}</Text>
            </View>
          ) : (
            <Text style={[styles.text, textStyle]}>{title}</Text>
          )}
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContainer: {
    width: '100%',
    marginVertical: 20,
  },
  gradient: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#00CFFF',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  touchable: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default GradientButton;
