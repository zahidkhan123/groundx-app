// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   ScrollView,
//   KeyboardAvoidingView,
//   Platform,
// } from 'react-native';
// import LinearGradient from 'react-native-linear-gradient';
// import { useAuth } from '../../context/AuthContext';
// import GradientButton from '../../components/GradientButton';

// const RegisterScreen = ({ navigation }) => {
//   const [name, setName] = useState('');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [phone, setPhone] = useState('');
//   const [loading, setLoading] = useState(false);
//   const { register } = useAuth();

//   const handleRegister = async () => {
//     if (!name || !email || !password) {
//       alert('Please fill in all required fields');
//       return;
//     }

//     setLoading(true);
//     const result = await register({ name, email, password, phone });
//     setLoading(false);

//     if (!result.success) {
//       alert(result.message);
//     }
//   };

//   return (
//     <LinearGradient colors={['#0D0D0D', '#1C1C1C']} style={styles.container}>
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         style={styles.keyboardView}
//       >
//         <ScrollView contentContainerStyle={styles.scrollContent}>
//           <View style={styles.header}>
//             <Text style={styles.title}>Create Account</Text>
//             <Text style={styles.subtitle}>Join SportsConnect today</Text>
//           </View>

//           <View style={styles.card}>
//             <TextInput
//               style={styles.input}
//               placeholder="Full Name"
//               placeholderTextColor="#666"
//               value={name}
//               onChangeText={setName}
//             />

//             <TextInput
//               style={styles.input}
//               placeholder="Email"
//               placeholderTextColor="#666"
//               value={email}
//               onChangeText={setEmail}
//               keyboardType="email-address"
//               autoCapitalize="none"
//             />

//             <TextInput
//               style={styles.input}
//               placeholder="Phone (Optional)"
//               placeholderTextColor="#666"
//               value={phone}
//               onChangeText={setPhone}
//               keyboardType="phone-pad"
//             />

//             <TextInput
//               style={styles.input}
//               placeholder="Password"
//               placeholderTextColor="#666"
//               value={password}
//               onChangeText={setPassword}
//               secureTextEntry
//             />

//             <GradientButton
//               title={loading ? 'Creating...' : 'Sign Up'}
//               onPress={handleRegister}
//               disabled={loading}
//               loading={loading}
//               loadingText="Creating..."
//               wrapperStyle={{ padding: 0, marginTop: 8, marginBottom: 24 }}
//             />

//             <View style={styles.loginContainer}>
//               <Text style={styles.loginText}>Already have an account? </Text>
//               <TouchableOpacity onPress={() => navigation.navigate('Login')}>
//                 <Text style={styles.loginLink}>Sign In</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </ScrollView>
//       </KeyboardAvoidingView>
//     </LinearGradient>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   keyboardView: {
//     flex: 1,
//   },
//   scrollContent: {
//     flexGrow: 1,
//     justifyContent: 'center',
//     padding: 20,
//   },
//   header: {
//     alignItems: 'center',
//     marginBottom: 40,
//   },
//   title: {
//     fontSize: 32,
//     fontWeight: 'bold',
//     color: '#FFFFFF',
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontSize: 16,
//     color: '#999',
//   },
//   card: {
//     backgroundColor: 'rgba(255, 255, 255, 0.05)',
//     borderRadius: 20,
//     padding: 24,
//     borderWidth: 1,
//     borderColor: 'rgba(255, 255, 255, 0.1)',
//   },
//   input: {
//     backgroundColor: 'rgba(255, 255, 255, 0.05)',
//     borderRadius: 12,
//     padding: 16,
//     fontSize: 16,
//     color: '#FFFFFF',
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: 'rgba(255, 255, 255, 0.1)',
//   },
//   loginContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//   },
//   loginText: {
//     color: '#999',
//     fontSize: 14,
//   },
//   loginLink: {
//     color: '#00FFA3',
//     fontSize: 14,
//     fontWeight: 'bold',
//   },
// });

// export default RegisterScreen;
