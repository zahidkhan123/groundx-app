import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { SlotDemandIndicator, SlotMeta } from './SlotDemandIndicator';

export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
  status: 'available' | 'booked' | 'past';
  price?: number;
  isPeak?: boolean;
  slotMeta?: SlotMeta;
}

interface SlotSelectorProps {
  slots: TimeSlot[];
  selectedSlot: { start: string; end: string } | null;
  onSelectSlot: (slot: { start: string; end: string }) => void;
  formatTime?: (time: string) => string;
  onHoldExpired?: () => void;
  localHoldExpiresAt?: Map<string, Date>; // Local hold state: key = "start-end"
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

const CARD_GAP = 12; // Increased gap for less noise
const NUM_CARDS_PER_ROW = 2;
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CONTAINER_PADDING = 18; // Increased for more breathing room

// Helper function for status chip (moved before SlotCard)
const getSlotStatusChip = (slot: TimeSlot) => {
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
  return null;
};

// Memoized slot card component for performance
const SlotCard = React.memo<{
  slot: TimeSlot;
  isSelected: boolean;
  isDisabled: boolean;
  cardWidth: number;
  extraCardStyle: any;
  statusStyle: any;
  formatTime: (time: string) => string;
  onPress: () => void;
  localHoldExpiresAt?: Date;
  onHoldExpired?: () => void;
}>(({ 
  slot, 
  isSelected, 
  isDisabled, 
  cardWidth, 
  extraCardStyle, 
  statusStyle, 
  formatTime, 
  onPress,
  localHoldExpiresAt,
  onHoldExpired,
}) => {
  // If we have "sub-content" like SlotDemandIndicator with viewers, apply extra spacing
  const hasViewing =
    (slot.slotMeta && typeof slot.slotMeta.activeViewers === "number" && slot.slotMeta.activeViewers > 0)
    || (slot.slotMeta && slot.slotMeta.isPopular)
    || (slot.slotMeta && slot.slotMeta.locked);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        styles.shadow,
        statusStyle,
        { width: cardWidth, minWidth: cardWidth },
        extraCardStyle,
        isDisabled && styles.cardDisabled,
        isSelected && styles.cardSelected,
        hasViewing && styles.cardWithIndicator
      ]}
      disabled={isDisabled}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={hasViewing ? styles.cardMainContentWithIndicator : styles.cardMainContent}>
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

        {/* Subtle demand hint - single line, muted, or viewers/locked, etc */}
        <View style={styles.demandIndicatorWrapper}>
          <SlotDemandIndicator
            slotMeta={slot.slotMeta}
            holdExpiresAt={isSelected ? localHoldExpiresAt : null}
            onHoldExpired={onHoldExpired}
          />
        </View>
      </View>
      <View style={styles.chipWrapperBottomRight}>{getSlotStatusChip(slot)}</View>
    </TouchableOpacity>
  );
}, (prevProps, nextProps) => {
  // Custom comparison for React.memo
  return (
    prevProps.slot.start === nextProps.slot.start &&
    prevProps.slot.end === nextProps.slot.end &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.isDisabled === nextProps.isDisabled &&
    prevProps.localHoldExpiresAt?.getTime() === nextProps.localHoldExpiresAt?.getTime() &&
    prevProps.slot.slotMeta?.isPopular === nextProps.slot.slotMeta?.isPopular &&
    prevProps.slot.slotMeta?.activeViewers === nextProps.slot.slotMeta?.activeViewers &&
    prevProps.slot.slotMeta?.recentBookingAt === nextProps.slot.slotMeta?.recentBookingAt &&
    prevProps.slot.slotMeta?.locked === nextProps.slot.slotMeta?.locked
  );
});

SlotCard.displayName = 'SlotCard';

export const SlotSelector: React.FC<SlotSelectorProps> = ({
  slots,
  selectedSlot,
  onSelectSlot,
  formatTime = (time) => time,
  onHoldExpired,
  localHoldExpiresAt,
}) => {
  const rows = useMemo(() => chunkSlotsToRows(slots), [slots]);

  // Card sizing math (each row always fills width, with gap in between, and padding on each side)
  const getCardWidth = useCallback((cardsInRow: number) =>
    (SCREEN_WIDTH - CONTAINER_PADDING * 2 - CARD_GAP * (cardsInRow - 1)) / cardsInRow, []);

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
            // Add vertical margin for more space around cards
            extraCardStyle = { ...extraCardStyle, marginVertical: 2 };

            // Determine card background color based on status
            let statusStyle = styles.cardAvailable;
            if (slot.status === 'booked') {
              statusStyle = styles.cardBooked;
            } else if (slot.status === 'past') {
              statusStyle = styles.cardPast;
            } else if (slot.isPeak && slot.available && slot.status === 'available') {
              statusStyle = styles.cardPeak;
            } else if (slot.available && slot.status === 'available') {
              statusStyle = styles.cardAvailable;
            }

            const slotKey = `${slot.start}-${slot.end}`;
            const holdExpires = localHoldExpiresAt?.get(slotKey);

            return (
              <SlotCard
                key={slotKey}
                slot={slot}
                isSelected={isSelected}
                isDisabled={isDisabled}
                cardWidth={cardWidth}
                extraCardStyle={extraCardStyle}
                statusStyle={statusStyle}
                formatTime={formatTime}
                onPress={() => {
                  if (slot.available) {
                    onSelectSlot({ start: slot.start, end: slot.end });
                  }
                }}
                localHoldExpiresAt={isSelected ? holdExpires : undefined}
                onHoldExpired={onHoldExpired}
              />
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

// Increased card height for more visual room for content and to reduce "noisy" feeling
const CARD_HEIGHT = 72;

const styles = StyleSheet.create({
  container: {
    marginVertical: 14,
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
    borderRadius: 14,
    // marginRight is now handled dynamically in code above to allow symmetric spacing
    minWidth: 90,
    height: CARD_HEIGHT,
    paddingHorizontal: 18,
    paddingVertical: 13,
    alignItems: 'flex-start',
    justifyContent: 'center',
    borderWidth: 1,
    position: 'relative',
    marginBottom: 0,
  },
  cardWithIndicator: {
    paddingBottom: 14, // more padding when sub-content present (demand indicator, viewers)
    paddingTop: 16,
  },
  shadow: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
    },
    android: {
      elevation: 2,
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
  cardMainContentWithIndicator: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
    paddingBottom: 9, // extra spacing below when indicator below
    paddingTop: 3,
  },

  demandIndicatorWrapper: {
    marginTop: 7,
    marginBottom: 0,
    marginRight: 2,
    width: '100%',
  },

  // Previously top-right, now bottom-right for the chip
  chipWrapperBottomRight: {
    position: 'absolute',
    bottom: 9,
    right: 11,
    zIndex: 1,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
    minHeight: 20,
    minWidth: 44,
    justifyContent: 'center',
    marginTop: 6,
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
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '700',
    marginLeft: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.35,
  },
  // Typography hierarchy
  time: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
    lineHeight: 22,
    marginBottom: 6,
    marginTop: 1,
  },
  timeDisabled: {
    color: '#666',
  },
  timeSelected: {
    color: '#000',
    fontWeight: '800',
  },
  price: {
    fontSize: 13,
    color: '#00FFA3',
    marginTop: 3,
    fontWeight: '600',
  },
  priceSelected: {
    color: '#000000',
  },
});

export default SlotSelector;

