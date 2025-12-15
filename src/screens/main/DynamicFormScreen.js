import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Switch,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useForm, Controller } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import Joi from 'joi';
import { api } from '../../services/api';
import FormField from '../../components/FormField';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useCredits } from '../../hooks/useCredits';

const DynamicFormScreen = ({ route, navigation }) => {
  const { sportType, listingType } = route.params;
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isBoosted, setIsBoosted] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const { boostCredits, featuredCredits } = useCredits();
  const [formConfig, setFormConfig] = useState({
    validationSchema: Joi.object({}),
    defaultValues: {},
  });

  useEffect(() => {
    loadFormSchema();
  }, [sportType, listingType]);

  const loadFormSchema = async () => {
    try {
      setLoading(true);
      const response = await api.get('/form-schema', {
        params: { sport: sportType, type: listingType },
      });
      setSchema(response.data.data);

      // Build Joi schema for validation
      const joiFields = {};
      const defaultValues = {};

      response.data.data.fields.forEach(field => {
        let joiField = null;

        if (field.type === 'text' || field.type === 'textarea') {
          joiField = Joi.string().trim();
          if (field.required) {
            joiField = joiField.required().messages({
              'string.empty': `${field.label || field.name} is required`,
              'any.required': `${field.label || field.name} is required`,
            });
          } else {
            joiField = joiField.allow('', null);
          }
        } else if (field.type === 'email') {
          joiField = Joi.string()
            .trim()
            .email({ tlds: { allow: false } })
            .messages({
              'string.email': 'Please enter a valid email address',
            });
          if (field.required) {
            joiField = joiField.required().messages({
              'string.empty': `${field.label || field.name} is required`,
              'any.required': `${field.label || field.name} is required`,
            });
          } else {
            joiField = joiField.allow('', null);
          }
        } else if (field.type === 'phone') {
          joiField = Joi.string()
            .trim()
            .pattern(/^[\+]?[1-9][\d]{0,15}$/)
            .messages({
              'string.pattern.base': 'Please enter a valid phone number',
            });
          if (field.required) {
            joiField = joiField.required().messages({
              'string.empty': `${field.label || field.name} is required`,
              'any.required': `${field.label || field.name} is required`,
            });
          } else {
            joiField = joiField.allow('', null);
          }
        } else if (field.type === 'number') {
          joiField = Joi.alternatives()
            .try(
              Joi.number(),
              Joi.string()
                .pattern(/^-?\d*\.?\d+$/)
                .custom((value, helpers) => {
                  if (value === '' || value === null || value === undefined) {
                    return value;
                  }
                  const num = Number(value);
                  if (isNaN(num)) {
                    return helpers.error('number.base');
                  }
                  return num;
                }),
            )
            .messages({
              'number.base': `${
                field.label || field.name
              } must be a valid number`,
              'string.pattern.base': `${
                field.label || field.name
              } must be a valid number`,
            });
          if (field.required) {
            joiField = joiField.required().messages({
              'any.required': `${field.label || field.name} is required`,
            });
          } else {
            joiField = joiField.allow(null, '');
          }
        } else if (field.type === 'switch') {
          joiField = Joi.boolean();
          if (field.required) {
            joiField = joiField.required().messages({
              'any.required': `${field.label || field.name} is required`,
            });
          } else {
            joiField = joiField.allow(null);
          }
        } else if (field.type === 'date') {
          joiField = Joi.alternatives()
            .try(
              Joi.date(),
              Joi.string().isoDate(),
              Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
            )
            .messages({
              'date.base': 'Please enter a valid date',
              'string.isoDate':
                'Please enter a valid date in YYYY-MM-DD format',
            });
          if (field.required) {
            joiField = joiField.required().messages({
              'any.required': `${field.label || field.name} is required`,
            });
          } else {
            joiField = joiField.allow(null, '');
          }
        } else if (field.type === 'select') {
          joiField = Joi.string().trim();
          if (field.options && field.options.length > 0) {
            joiField = joiField.valid(...field.options).messages({
              'any.only': `Please select a valid option for ${
                field.label || field.name
              }`,
            });
          }
          if (field.required) {
            joiField = joiField.required().messages({
              'string.empty': `${field.label || field.name} is required`,
              'any.required': `${field.label || field.name} is required`,
            });
          } else {
            joiField = joiField.allow('', null);
          }
        } else if (field.type === 'multiselect') {
          joiField = Joi.array().items(Joi.string());
          if (field.required) {
            joiField = joiField
              .min(1)
              .required()
              .messages({
                'array.min': `Please select at least one option for ${
                  field.label || field.name
                }`,
                'any.required': `${field.label || field.name} is required`,
              });
          } else {
            joiField = joiField.allow(null, []);
          }
          if (field.options && field.options.length > 0) {
            joiField = joiField.items(Joi.string().valid(...field.options));
          }
        } else {
          console.warn(
            `Unhandled field type: ${field.type} for field: ${field.name}`,
          );
          joiField = Joi.string().trim();
          if (field.required) {
            joiField = joiField.required().messages({
              'string.empty': `${field.label || field.name} is required`,
              'any.required': `${field.label || field.name} is required`,
            });
          } else {
            joiField = joiField.allow('', null);
          }
        }

        if (joiField) {
          joiFields[field.name] = joiField;
        }

        // Set default values
        if (field.defaultValue !== undefined) {
          defaultValues[field.name] = field.defaultValue;
        } else if (field.type === 'switch') {
          defaultValues[field.name] = false;
        } else if (field.type === 'multiselect') {
          defaultValues[field.name] = [];
        } else if (field.type === 'number') {
          defaultValues[field.name] = '';
        } else {
          defaultValues[field.name] = '';
        }
      });

      // Ensure all fields have a validation rule
      response.data.data.fields.forEach(field => {
        if (!joiFields[field.name]) {
          console.warn(
            `Field ${field.name} missing from validation schema, adding as optional string`,
          );
          joiFields[field.name] = Joi.string().allow('', null);
        }
      });

      const validationSchema = Joi.object(joiFields);

      // Update form config to trigger re-render with proper validation
      setFormConfig({
        validationSchema,
        defaultValues,
      });
    } catch (error) {
      console.error('Error loading form schema:', error);
      alert('Failed to load form. Please try again.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: formConfig.validationSchema
      ? joiResolver(formConfig.validationSchema)
      : undefined,
    defaultValues: formConfig.defaultValues,
    mode: 'onChange', // Changed to onChange for better UX
    reValidateMode: 'onChange',
  });

  const onSubmit = async data => {
    try {
      setSubmitting(true);

      console.log('Form data received:', data);
      console.log('Form errors:', errors);

      const cleanedData = {};
      Object.keys(data).forEach(key => {
        const value = data[key];
        const field = schema?.fields?.find(f => f.name === key);
        const isRequired = field?.required || false;

        if (value === undefined || value === null) {
          if (isRequired) {
            cleanedData[key] = null;
          }
          return;
        }

        if (Array.isArray(value)) {
          if (value.length > 0 || isRequired) {
            cleanedData[key] = value;
          }
          return;
        }

        if (typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed === '' && !isRequired) {
            return;
          }
          if (field?.type === 'number') {
            const num = Number(trimmed);
            if (!isNaN(num) && trimmed !== '') {
              cleanedData[key] = num;
            } else if (isRequired && trimmed === '') {
              cleanedData[key] = null;
            } else if (!isRequired && trimmed === '') {
              return;
            }
          } else if (field?.type === 'date') {
            cleanedData[key] = trimmed || null;
          } else {
            cleanedData[key] = trimmed;
          }
          return;
        }

        if (typeof value === 'number') {
          cleanedData[key] = value;
          return;
        }

        if (typeof value === 'boolean') {
          cleanedData[key] = value;
          return;
        }

        cleanedData[key] = value;
      });

      console.log('Cleaned data:', cleanedData);

      const title =
        cleanedData.title ||
        cleanedData.teamName ||
        cleanedData.playerName ||
        'New Listing';

      let location = {};
      if (cleanedData.location) {
        try {
          if (typeof cleanedData.location === 'string') {
            location = JSON.parse(cleanedData.location);
          } else if (typeof cleanedData.location === 'object') {
            location = cleanedData.location;
          }
        } catch (e) {
          console.warn('Failed to parse location:', e);
          if (typeof cleanedData.location === 'string') {
            location = { address: cleanedData.location };
          }
        }
      }
      console.log('cleanedData', cleanedData);

      // Build contact object only with non-empty values
      const contact = {};
      const phone = cleanedData.contactNumber || cleanedData.phone;
      const email = cleanedData.email;

      if (phone && phone.trim() !== '') {
        contact.phone = phone.trim();
      }
      if (email && email.trim() !== '') {
        contact.email = email.trim();
      }

      // Check credits for boost/featured
      if (isBoosted && boostCredits < 1) {
        Alert.alert(
          'Insufficient Boost Credits',
          "You don't have boost credits. Buy a package to get boost credits.",
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'View Packages',
              onPress: () => navigation.navigate('Packages'),
            },
          ],
        );
        setSubmitting(false);
        return;
      }

      if (isFeatured && featuredCredits < 1) {
        Alert.alert(
          'Insufficient Featured Credits',
          "You don't have featured credits. Buy a package to get featured credits.",
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'View Packages',
              onPress: () => navigation.navigate('Packages'),
            },
          ],
        );
        setSubmitting(false);
        return;
      }

      const listingData = {
        sportType,
        listingType,
        title,
        description: cleanedData.description || '',
        data: cleanedData,
        ...(Object.keys(contact).length > 0 ? { contact } : {}),
        location: Object.keys(location).length > 0 ? location : undefined,
        isBoosted: isBoosted,
        isFeatured: isFeatured,
      };

      await api.post('/listings', listingData);
      alert('Listing created successfully!');
      navigation.navigate('MainTabs');
    } catch (error) {
      console.error('Error creating listing:', error);

      if (
        error.response?.data?.errors &&
        Array.isArray(error.response.data.errors)
      ) {
        const errorMessages = error.response.data.errors.join('\n');
        alert(`Validation Errors:\n${errorMessages}`);
      } else {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          'Failed to create listing';
        alert(errorMessage);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00FFA3" />
          <Text style={styles.loadingText}>Loading listing types...</Text>
        </View>
      </LinearGradient>
    );
  }

  if (!schema) {
    return (
      <LinearGradient
        colors={['#000000', '#0d0d3a', '#1a1a2e']}
        style={styles.container}
      >
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Form schema not found</Text>
        </View>
      </LinearGradient>
    );
  }

  // Intuitive form description based on selection
  const generateFormDescription = () => {
    let sportDisplay = sportType
      ? sportType.charAt(0).toUpperCase() + sportType.slice(1)
      : 'Sport';
    let roleDisplay = listingType
      ? listingType.replace(/([A-Z])/g, ' $1').trim()
      : 'Role';
    return `You are about to create a ${roleDisplay.toLowerCase()} listing in ${sportDisplay}. Please provide the required details to help others find or join you!`;
  };

  return (
    <LinearGradient
      colors={['#000000', '#0d0d3a', '#1a1a2e']}
      style={styles.container}
    >
      <View style={styles.header}>
        {/* <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity> */}
        {/* <Text style={styles.headerTitle}>Select Listing Type</Text> */}
        <View
          style={[
            styles.introContainer,
            { alignItems: 'flex-start', paddingHorizontal: 16 },
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons
              name="sparkles"
              color="#00FFA3"
              size={20}
              style={{ marginRight: 5 }}
            />
            <Text style={styles.introTitle}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>
                Create Your Perfect Game Listing!
              </Text>
            </Text>
          </View>
          <Text
            style={[
              styles.introSubText,
              { alignSelf: 'flex-start', marginTop: 2 },
            ]}
          >
            {generateFormDescription()}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formCard}>
            {schema.fields.map(field => (
              <Controller
                key={field.name}
                control={control}
                name={field.name}
                render={({ field: { onChange, value } }) => (
                  <FormField
                    field={field}
                    value={value || ''}
                    onChange={onChange}
                    error={errors[field.name]}
                  />
                )}
              />
            ))}

            {/* Credits Display */}
            <View style={styles.creditsContainer}>
              <Text style={styles.creditsTitle}>Your Credits</Text>
              <View style={styles.creditsRow}>
                <View style={styles.creditItem}>
                  <Text style={styles.creditLabel}>Boost</Text>
                  <Text style={styles.creditValue}>{boostCredits}</Text>
                </View>
                <View style={styles.creditItem}>
                  <Text style={styles.creditLabel}>Featured</Text>
                  <Text
                    style={[
                      styles.creditValue,
                      featuredCredits === 0 && styles.creditValueWarning,
                    ]}
                  >
                    {featuredCredits}
                  </Text>
                </View>
              </View>
            </View>

            {/* Boost Option */}
            <View style={styles.optionContainer}>
              <View style={styles.optionContent}>
                <View>
                  <Text style={styles.optionTitle}>Boost this listing</Text>
                  <Text style={styles.optionDescription}>
                    Your listing will appear at the top for 24 hours
                  </Text>
                  {boostCredits === 0 && (
                    <Text style={styles.optionWarning}>
                      Boost Credits: {boostCredits} (Buy package to get boost
                      credits)
                    </Text>
                  )}
                  {boostCredits > 0 && (
                    <Text style={styles.optionSuccess}>
                      Boost Credits: {boostCredits} available
                    </Text>
                  )}
                </View>
                <Switch
                  value={isBoosted}
                  onValueChange={setIsBoosted}
                  disabled={boostCredits === 0}
                  trackColor={{ false: '#767577', true: '#00FFA3' }}
                  thumbColor={isBoosted ? '#0D0D0D' : '#f4f3f4'}
                />
              </View>
            </View>

            {/* Featured Option */}
            <View style={styles.optionContainer}>
              <View style={styles.optionContent}>
                <View>
                  <Text style={styles.optionTitle}>
                    Make this a featured listing
                  </Text>
                  <Text style={styles.optionDescription}>
                    Your listing will appear at the top of listings
                  </Text>
                  {featuredCredits === 0 && (
                    <Text style={styles.optionWarning}>
                      Featured Credits: {featuredCredits} (Buy package to get
                      featured credits)
                    </Text>
                  )}
                  {featuredCredits > 0 && (
                    <Text style={styles.optionSuccess}>
                      Featured Credits: {featuredCredits} available
                    </Text>
                  )}
                </View>
                <Switch
                  value={isFeatured}
                  onValueChange={setIsFeatured}
                  disabled={featuredCredits === 0}
                  trackColor={{ false: '#767577', true: '#00FFA3' }}
                  thumbColor={isFeatured ? '#0D0D0D' : '#f4f3f4'}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                submitting && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={submitting}
            >
              <LinearGradient
                colors={['#00FFA3', '#00CFFF']}
                style={styles.submitGradient}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#0D0D0D" />
                ) : (
                  <Text style={styles.submitText}>Create Listing</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  formCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitGradient: {
    padding: 2,
    alignItems: 'center',
  },
  submitText: {
    color: '#0D0D0D',
    fontSize: 16,
    fontWeight: 'bold',
    paddingVertical: 14, // Increase vertical padding
    paddingHorizontal: 40, // Increase horizontal padding
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#999',
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  list: {
    padding: 16,
  },
  introContainer: {
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 8,
  },
  introTitle: {
    fontSize: 20,
    color: '#00FFCB',
    fontWeight: '700',
    marginBottom: 4,
  },
  introSubText: {
    color: '#D0D0D0',
    opacity: 0.75,
    fontSize: 14,
  },
  creditsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  creditsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  creditsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  creditItem: {
    alignItems: 'center',
  },
  creditLabel: {
    fontSize: 12,
    color: '#CCCCCC',
    marginBottom: 4,
  },
  creditValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
  creditValueWarning: {
    color: '#FFA500',
  },
  optionContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 12,
    color: '#CCCCCC',
    marginBottom: 8,
  },
  optionWarning: {
    fontSize: 11,
    color: '#FFA500',
    marginTop: 4,
  },
  optionSuccess: {
    fontSize: 11,
    color: '#00FFA3',
    marginTop: 4,
  },
});

export default DynamicFormScreen;
