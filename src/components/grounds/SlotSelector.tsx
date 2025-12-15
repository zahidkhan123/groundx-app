import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
  status: 'available' | 'booked' | 'past';
  price?: number;
  isPeak?: boolean;
}

interface SlotSelectorProps {
  slots: TimeSlot[];
  selectedSlot: { start: string; end: string } | null;
  onSelectSlot: (slot: { start: string; end: string }) => void;
  formatTime?: (time: string) => string;
}

function chunkSlotsToRows(slots: TimeSlot[]) {
  // Always fill rows of 2; if one is left at the end, stretch it to full row width.
  const rows: TimeSlot[][] = [];
  for (let i = 0; i < slots.length; ) {
    // If 2 or more slots left, take 2
    if (i + 1 < slots.length) {
      rows.push([slots[i], slots[i + 1]]);
      i += 2;
    } else {
      // Last one, single row
      rows.push([slots[i]]);
      i += 1;
    }
  }
  return rows;
}

const CARD_GAP = 12;
const NUM_CARDS_PER_ROW = 2;
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CONTAINER_PADDING = 16;

export const SlotSelector: React.FC<SlotSelectorProps> = ({
  slots,
  selectedSlot,
  onSelectSlot,
  formatTime = (time) => time,
}) => {
  const rows = chunkSlotsToRows(slots);

  // Card sizing math (each row always fills width, with gap in between, and padding on each side)
  const getCardWidth = (cardsInRow: number) =>
    (SCREEN_WIDTH - CONTAINER_PADDING * 2 - CARD_GAP * (cardsInRow - 1)) / cardsInRow;

  const getSlotStatusChip = (slot: TimeSlot) => {
    // Only consider one chip at a time – priority: Booked > Past > Peak > Available
    if (slot.status === 'booked') {
      return (
        <View style={[styles.chip, styles.chipBooked]}>
          <Text style={styles.chipText}>Booked</Text>
        </View>
      );
    }
    if (slot.status === 'past') {
      return (
        <View style={[styles.chip, styles.chipPast]}>
          <Text style={styles.chipText}>Past</Text>
        </View>
      );
    }
    if (slot.isPeak && slot.available && slot.status === 'available') {
      return (
        <View style={[styles.chip, styles.chipPeak]}>
          <Icon name="flash" size={10} color="#fff" style={{ marginRight: 2 }} />
          <Text style={styles.chipText}>Peak</Text>
        </View>
      );
    }
    // Remove 'Available' chip for regular available slots (per instruction)
    // if (slot.status === 'available') {
    //   return (
    //     <View style={[styles.chip, styles.chipAvailable]}>
    //       <Text style={styles.chipText}>Available</Text>
    //     </View>
    //   );
    // }
    return null;
  };

  return (
    <View style={styles.container}>
      {rows.map((row, rowIdx) => (
        // The row is now centered for two-card rows; for one card, it stretches.
        <View
          style={[
            styles.row,
            row.length === 2 && styles.rowCenter,
          ]}
          key={rowIdx}
        >
          {row.map((slot, idx) => {
            const isSelected =
              selectedSlot?.start === slot.start && selectedSlot?.end === slot.end;
            const isDisabled = !slot.available;
            const cardsInRow = row.length;
            const cardWidth = getCardWidth(cardsInRow);

            // We'll add marginRight ONLY for the left card of 2-card rows and marginLeft ONLY for the right card
            let extraCardStyle: any = {};
            if (cardsInRow === 2) {
              if (idx === 0) {
                extraCardStyle = { marginRight: CARD_GAP / 2, marginLeft: CARD_GAP / 2 };
              } else if (idx === 1) {
                extraCardStyle = { marginLeft: CARD_GAP / 2, marginRight: CARD_GAP / 2 };
              }
            }

            return (
              <TouchableOpacity
                key={slot.start + slot.end}
                style={[
                  styles.card,
                  styles.shadow,
                  { width: cardWidth, minWidth: cardWidth },
                  extraCardStyle,
                  isDisabled && styles.cardDisabled,
                  isSelected && styles.cardSelected,
                  // Make sure card height is fixed (this is set below in styles as well)
                ]}
                disabled={isDisabled}
                onPress={() => {
                  if (slot.available) {
                    onSelectSlot({ start: slot.start, end: slot.end });
                  }
                }}
                activeOpacity={0.75}
              >
                {/* Main area */}
                <View style={styles.cardMainContent}>
                  <Text
                    style={[
                      styles.time,
                      isDisabled && styles.timeDisabled,
                      isSelected && styles.timeSelected,
                    ]}
                    numberOfLines={1}
                  >
                    {formatTime(slot.start)} – {formatTime(slot.end)}
                  </Text>

                  {typeof slot.price === 'number' && (
                    <Text
                      style={[
                        styles.price,
                        isSelected && styles.priceSelected,
                      ]}
                    >
                      PKR {slot.price.toFixed(0)}
                    </Text>
                  )}
                </View>
                {/* Chip in bottom-right corner */}
                <View style={styles.chipWrapperBottomRight}>{getSlotStatusChip(slot)}</View>
              </TouchableOpacity>
            );
          })}
          {/* Ensure that if only one card in this row, it fills row width */}
          {row.length === 1 && (
            <View style={{ flex: 1, height: 0 }} />
          )}
        </View>
      ))}
    </View>
  );
};

// Reduced height for the card as per instruction
const CARD_HEIGHT = 56;

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    paddingHorizontal: CONTAINER_PADDING,
  },
  row: {
    flexDirection: 'row',
    marginBottom: CARD_GAP,
  },
  rowCenter: {
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'transparent', // let background come from status style
    borderRadius: 12,
    // marginRight is now handled dynamically in code above to allow symmetric spacing
    minWidth: 80,
    height: CARD_HEIGHT,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'flex-start',
    justifyContent: 'center',
    borderWidth: 1,
    position: 'relative',
    marginBottom: 0,
  },
  shadow: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.07,
      shadowRadius: 4,
    },
    android: {
      elevation: 1,
    },
    default: {},
  }),
  cardSelected: {
    backgroundColor: '#00FFA3',
    borderColor: '#00FFA3',
  },
  cardDisabled: {
    opacity: 0.5,
  },

  // Card backgrounds (do NOT change color values)
  cardBooked: {
    backgroundColor: 'rgba(244, 67, 54, 0.15)',
    borderColor: 'rgba(244, 67, 54, 0.5)',
  },
  cardPast: {
    backgroundColor: 'rgba(158, 158, 158, 0.15)',
    borderColor: 'rgba(158, 158, 158, 0.5)',
  },
  cardAvailable: {
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderColor: 'rgba(76, 175, 80, 0.5)',
  },
  cardPeak: {
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    borderColor: 'rgba(255, 152, 0, 0.6)',
  },

  cardMainContent: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },

  // Previously top-right, now bottom-right for the chip
  chipWrapperBottomRight: {
    position: 'absolute',
    bottom: 7,
    right: 9,
    zIndex: 1,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
    minHeight: 16,
    minWidth: 36,
    justifyContent: 'center',
  },
  chipBooked: {
    backgroundColor: '#F44336',
  },
  chipPast: {
    backgroundColor: '#9E9E9E',
  },
  chipPeak: {
    backgroundColor: '#FF9800',
  },
  chipAvailable: {
    backgroundColor: '#4CAF50',
  },
  chipText: {
    fontSize: 9,
    color: '#FFFFFF',
    fontWeight: '700',
    marginLeft: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  // Typography hierarchy
  time: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFF',
    lineHeight: 20,
    marginBottom: 4,
    marginTop: 2,
  },
  timeDisabled: {
    color: '#666',
  },
  timeSelected: {
    color: '#000',
    fontWeight: '800',
  },
  price: {
    fontSize: 12,
    color: '#00FFA3',
    marginTop: 2,
    fontWeight: '600',
  },
  priceSelected: {
    color: '#000000',
  },
});

export default SlotSelector;

