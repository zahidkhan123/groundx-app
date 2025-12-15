// path: SportsHub/src/screens/main/CreatePostScreen.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';

const CreatePostScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  const handleCreateGround = () => {
    if (user?.role === 'ground_owner') {
      // Navigate to create ground screen
      // For now, navigate to owner dashboard where they can add grounds
      navigation.navigate('OwnerDashboard');
    } else {
      // Show message that only owners can create grounds
      navigation.navigate('Profile');
    }
  };

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.wrapper} edges={['top', 'bottom']}>
        <View style={styles.content}>
          <Ionicons name="football" size={64} color="#00FFA3" style={styles.icon} />
          <Text style={styles.title}>Create Ground</Text>
          <Text style={styles.subtitle}>
            {user?.role === 'ground_owner'
              ? 'Add a new sports ground to start accepting bookings'
              : 'Only ground owners can create grounds. Switch to owner account to continue.'}
          </Text>
          
          {user?.role === 'ground_owner' ? (
            <TouchableOpacity
              style={styles.button}
              onPress={handleCreateGround}
            >
              <LinearGradient
                colors={['#00FFA3', '#00CFFF']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.buttonText}>Add Ground</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.secondaryButtonText}>Go to Profile</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  wrapper: {
    flex: 1,
    width: '100%',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    width: '100%',
  },
  icon: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  button: {
    width: '100%',
    maxWidth: 300,
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  secondaryButton: {
    width: '100%',
    maxWidth: 300,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00FFA3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#00FFA3',
  },
});

export default CreatePostScreen;
