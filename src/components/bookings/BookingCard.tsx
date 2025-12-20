import React, { memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Booking } from '../../api/bookings';
import { formatTimeRange12Hour } from '../../utils/timeFormat';
import { BookingStatusBadge } from './BookingStatusBadge';

interface BookingCardProps {
  booking: Booking;
  onPress: (bookingId: string) => void;
  onUploadProof: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onWriteReview: (bookingId: string) => void;
}

export const BookingCard = memo<BookingCardProps>(({
  booking,
  onPress,
  onUploadProof,
  onCancelBooking,
  onWriteReview,
}) => {
  const handleCardPress = () => {
    onPress(booking._id);
  };

  const handleUploadProof = (e: any) => {
    e.stopPropagation();
    onUploadProof(booking._id);
  };

  const handleCancel = (e: any) => {
    e.stopPropagation();
    onCancelBooking(booking._id);
  };

  const handleWriteReview = (e: any) => {
    e.stopPropagation();
    onWriteReview(booking._id);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handleCardPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.groundName} numberOfLines={1}>
          {booking.ground?.name || 'Ground'}
        </Text>
        <BookingStatusBadge status={booking.status} />
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Icon name="calendar-outline" size={16} color="#999" />
          <Text style={styles.detailText}>
            {new Date(booking.date).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="time-outline" size={16} color="#999" />
          <Text style={styles.detailText}>
            {formatTimeRange12Hour(booking.startTime, booking.endTime)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="cash-outline" size={16} color="#999" />
          <Text style={styles.detailText}>PKR {booking.totalAmount}</Text>
        </View>
      </View>

      {booking.status === 'pending_payment' && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleUploadProof}
          activeOpacity={0.7}
        >
          <Icon name="cloud-upload-outline" size={16} color="#000" />
          <Text style={styles.actionButtonText}>Upload Payment Proof</Text>
        </TouchableOpacity>
      )}

      {booking.status === 'confirmed' && (
        <TouchableOpacity
          style={[styles.actionButton, styles.cancelButton]}
          onPress={handleCancel}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelButtonText}>Cancel Booking</Text>
        </TouchableOpacity>
      )}

      {booking.status === 'completed' && booking.attended && (
        <TouchableOpacity
          style={[styles.actionButton, styles.reviewButton]}
          onPress={handleWriteReview}
          activeOpacity={0.7}
        >
          <Icon name="star" size={16} color="#FFD700" />
          <Text style={styles.reviewButtonText}>Write Review</Text>
        </TouchableOpacity>
      )}

      {booking.status === 'completed' && !booking.attended && (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Waiting for owner to mark as attended
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
});

BookingCard.displayName = 'BookingCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  groundName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  details: {
    marginBottom: 16,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#999',
  },
  actionButton: {
    backgroundColor: '#00FFA3',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  cancelButtonText: {
    color: '#F44336',
    fontSize: 14,
    fontWeight: '600',
  },
  reviewButton: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  reviewButtonText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  infoText: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
  },
});

