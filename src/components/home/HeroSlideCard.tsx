// path: mobile/src/components/home/HeroSlideCard.tsx
import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Banner } from '../../api/homepage';
import { S3Image } from '../S3Image';

interface HeroSlideCardProps {
  banner: Banner;
  onPress: () => void;
}

const { width } = Dimensions.get('window');

export const HeroSlideCard: React.FC<HeroSlideCardProps> = ({
  banner,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <S3Image
        s3Key={banner.imageKey || banner.image}
        style={styles.image}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width - 32,
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginHorizontal: 16,
    alignSelf: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

