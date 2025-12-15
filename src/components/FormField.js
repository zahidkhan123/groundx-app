import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Switch,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from 'react-native-vector-icons/Ionicons';

const FormField = ({ field, value, onChange, error }) => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const renderField = () => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
        return (
          <TextInput
            style={[styles.input, error && styles.inputError]}
            placeholder={field.placeholder || field.label}
            placeholderTextColor="#666"
            value={value?.toString() || ''}
            onChangeText={onChange}
            keyboardType={
              field.type === 'email'
                ? 'email-address'
                : field.type === 'phone'
                ? 'phone-pad'
                : 'default'
            }
            secureTextEntry={field.type === 'password'}
          />
        );

      case 'number':
        return (
          <TextInput
            style={[styles.input, error && styles.inputError]}
            placeholder={field.placeholder || field.label}
            placeholderTextColor="#666"
            value={value?.toString() || ''}
            onChangeText={text => {
              // Allow empty string or valid number
              if (text === '' || text === '-') {
                onChange(text);
              } else {
                // Try to parse as number, but keep as string for now
                // The validation will handle conversion
                onChange(text);
              }
            }}
            keyboardType="numeric"
          />
        );

      case 'textarea':
        return (
          <TextInput
            style={[styles.textarea, error && styles.inputError]}
            placeholder={field.placeholder || field.label}
            placeholderTextColor="#666"
            value={value?.toString() || ''}
            onChangeText={onChange}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        );

      case 'switch':
        return (
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>{field.label}</Text>
            <Switch
              value={value || false}
              onValueChange={onChange}
              trackColor={{ false: '#333', true: '#00FFA3' }}
              thumbColor="#FFFFFF"
            />
          </View>
        );

      case 'select':
        const selectedOption = value || '';
        const displayText = selectedOption || `Select ${field.label}`;
        return (
          <View style={styles.pickerContainer}>
            <Text style={styles.label}>
              {field.label}
              {field.required && <Text style={styles.required}> *</Text>}
            </Text>
            <TouchableOpacity
              style={[
                styles.dropdownButton,
                error && styles.inputError,
                selectedOption && styles.dropdownButtonSelected,
              ]}
              onPress={() => setShowDropdown(true)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !selectedOption && styles.dropdownPlaceholder,
                ]}
              >
                {displayText}
              </Text>
              <Ionicons
                name="chevron-down"
                size={20}
                color={selectedOption ? '#00FFA3' : '#999'}
              />
            </TouchableOpacity>

            <Modal
              visible={showDropdown}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setShowDropdown(false)}
            >
              <View style={styles.modalOverlay}>
                <Pressable
                  style={styles.modalBackdrop}
                  onPress={() => setShowDropdown(false)}
                />
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{field.label}</Text>
                    <TouchableOpacity
                      onPress={() => setShowDropdown(false)}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>

                  <ScrollView style={styles.optionsList}>
                    {field.options?.map(option => (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.optionItem,
                          selectedOption === option &&
                            styles.optionItemSelected,
                        ]}
                        onPress={() => {
                          onChange(option);
                          setShowDropdown(false);
                        }}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.optionItemText,
                            selectedOption === option &&
                              styles.optionItemTextSelected,
                          ]}
                        >
                          {option}
                        </Text>
                        {selectedOption === option && (
                          <Ionicons
                            name="checkmark-circle"
                            size={24}
                            color="#00FFA3"
                          />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </Modal>
          </View>
        );

      case 'multiselect':
        const selectedValues = Array.isArray(value) ? value : [];
        const toggleOption = option => {
          const newValues = selectedValues.includes(option)
            ? selectedValues.filter(v => v !== option)
            : [...selectedValues, option];
          onChange(newValues);
        };
        return (
          <View style={styles.multiselectContainer}>
            <Text style={styles.label}>{field.label}</Text>
            <View style={styles.optionsContainer}>
              {field.options?.map(option => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    selectedValues.includes(option) &&
                      styles.optionButtonSelected,
                  ]}
                  onPress={() => toggleOption(option)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      selectedValues.includes(option) &&
                        styles.optionTextSelected,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'date':
        const dateValue = value ? new Date(value) : new Date();
        return (
          <View>
            <TouchableOpacity
              style={[styles.input, error && styles.inputError]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateText}>
                {value
                  ? dateValue.toLocaleDateString()
                  : field.placeholder || 'Select date'}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={dateValue}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    onChange(selectedDate.toISOString().split('T')[0]);
                  }
                }}
              />
            )}
          </View>
        );

      default:
        return (
          <TextInput
            style={[styles.input, error && styles.inputError]}
            placeholder={field.placeholder || field.label}
            placeholderTextColor="#666"
            value={value?.toString() || ''}
            onChangeText={onChange}
          />
        );
    }
  };

  return (
    <View style={styles.fieldContainer}>
      {field.type !== 'switch' &&
        field.type !== 'select' &&
        field.type !== 'multiselect' && (
          <Text style={styles.label}>
            {field.label}
            {field.required && <Text style={styles.required}> *</Text>}
          </Text>
        )}
      {renderField()}
      {field.helperText && !error && (
        <Text style={styles.helperText}>{field.helperText}</Text>
      )}
      {error && <Text style={styles.errorText}>{error.message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  required: {
    color: '#FF3B30',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  textarea: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    minHeight: 100,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  switchLabel: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  pickerContainer: {
    marginBottom: 20,
  },
  dropdownButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 56,
  },
  dropdownButtonSelected: {
    borderColor: 'rgba(0, 255, 163, 0.5)',
    backgroundColor: 'rgba(0, 255, 163, 0.05)',
  },
  dropdownText: {
    fontSize: 16,
    color: '#FFFFFF',
    flex: 1,
  },
  dropdownPlaceholder: {
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 4,
  },
  optionsList: {
    maxHeight: 400,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  optionItemSelected: {
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
  },
  optionItemText: {
    fontSize: 16,
    color: '#FFFFFF',
    flex: 1,
  },
  optionItemTextSelected: {
    color: '#00FFA3',
    fontWeight: '600',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
  },
  helperText: {
    color: '#999',
    fontSize: 12,
    marginTop: 4,
  },
  multiselectContainer: {
    marginBottom: 20,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  optionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionButtonSelected: {
    backgroundColor: '#00FFA3',
    borderColor: '#00FFA3',
  },
  optionText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  optionTextSelected: {
    color: '#0D0D0D',
    fontWeight: '600',
  },
  dateText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
});

export default FormField;
