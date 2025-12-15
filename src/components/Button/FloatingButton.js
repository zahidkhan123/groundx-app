import React from 'react';
import { TouchableOpacity, View, StyleSheet, Text } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FloatingButton = ({
  onPress,
  title,
  colors = ['#00FFA3', '#00CFFF'],
}) => {
  const insets = useSafeAreaInsets();
  // Tab bar height (60) + safe area bottom + some padding
  const bottomOffset = 60 + insets.bottom + 20;

  return (
    <View style={[styles.container, { bottom: bottomOffset }]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.button}
        >
          <Text style={styles.buttonText}>{title}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    zIndex: 1001,
  },
  button: {
    borderRadius: 28,
    paddingHorizontal: 20,
    height: 56,
    width: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    // Shadow for iOS
    shadowColor: '#00CFFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,

    // Elevation for Android
    elevation: 8,
  },
  icon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
});

export default FloatingButton;
