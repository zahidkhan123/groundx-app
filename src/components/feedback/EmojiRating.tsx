import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface EmojiRatingProps {
  selectedRating: number | null;
  onSelect: (rating: number) => void;
}

const EMOJIS = [
  { emoji: '😡', rating: 1, },
  { emoji: '😕', rating: 2 },
  { emoji: '😐', rating: 3, },
  { emoji: '🙂', rating: 4, },
  { emoji: '😍', rating: 5, },
];

export const EmojiRating: React.FC<EmojiRatingProps> = ({
  selectedRating,
  onSelect,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>How would you rate your experience?</Text>
      <View style={styles.emojiContainer}>
        {EMOJIS.map(({ emoji, rating, label }) => (
          <TouchableOpacity
            key={rating}
            style={[
              styles.emojiButton,
              selectedRating === rating && styles.emojiButtonSelected,
            ]}
            onPress={() => onSelect(rating)}
            activeOpacity={0.7}
          >
            <Text style={styles.emoji}>{emoji}</Text>
            {/* <Text
              style={[
                styles.label,
                selectedRating === rating && styles.labelSelected,
              ]}
            >
              {label}
            </Text> */}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 24,
    textAlign: 'center',
  },
  emojiContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    width: '100%',
    gap: 0,
    paddingHorizontal: 0,
  },
  emojiButton: {
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 5,
    marginHorizontal: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 48,
    minHeight: 58,
    justifyContent: 'flex-end',
  },
  emojiButtonSelected: {
    backgroundColor: 'rgba(0, 255, 163, 0.12)',
    borderColor: '#00FFA3',
  },
  emoji: {
    fontSize: 35,
    marginBottom: 3,
    lineHeight: 50,
    textAlign: 'center',
  },
  label: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    marginTop: 0,
    minWidth: 44,
  },
  labelSelected: {
    color: '#00FFA3',
    fontWeight: '600',
  },
});

