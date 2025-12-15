// path: SportsHub/src/screens/main/PricingManagementScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { groundsAPI } from '../../api/grounds';
import Toast from 'react-native-toast-message';

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

interface PeakHourRule {
  start: string;
  end: string;
  adjustmentType: 'fixed' | 'percentage';
  adjustmentValue: number;
}

interface PeakDayRule {
  days: number[];
  adjustmentType: 'fixed' | 'percentage';
  adjustmentValue: number;
}

interface PricingManagementScreenProps {
  navigation: any;
  route: {
    params: {
      groundId: string;
    };
  };
}

export default function PricingManagementScreen({
  navigation,
  route,
}: PricingManagementScreenProps) {
  const { groundId } = route.params;
  const [loading, setLoading] = useState(false);
  const [loadingRules, setLoadingRules] = useState(true);
  const [basePrice, setBasePrice] = useState('');
  const [currency, setCurrency] = useState('PKR');
  const [peakHourRules, setPeakHourRules] = useState<PeakHourRule[]>([]);
  const [peakDayRules, setPeakDayRules] = useState<PeakDayRule[]>([]);
  const [editingHourRule, setEditingHourRule] = useState<number | null>(null);
  const [editingDayRule, setEditingDayRule] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [previewDate, setPreviewDate] = useState(new Date());
  const [previewStartTime, setPreviewStartTime] = useState('');
  const [previewEndTime, setPreviewEndTime] = useState('');

  useEffect(() => {
    if (groundId) {
      loadPricingRules();
    }
  }, [groundId]);

  const loadPricingRules = async () => {
    try {
      setLoadingRules(true);
      const response = await groundsAPI.getPricingRules(groundId);
      if (response.success) {
        setBasePrice(response.data.basePrice.toString());
        setCurrency(response.data.currency || 'PKR');
        setPeakHourRules(response.data.peakHourRules || []);
        setPeakDayRules(response.data.peakDayRules || []);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to load pricing rules',
      });
    } finally {
      setLoadingRules(false);
    }
  };

  const handleUpdateBasePrice = async () => {
    try {
      setLoading(true);
      const response = await groundsAPI.updateBasePrice(groundId, parseFloat(basePrice));
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Base price updated successfully',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to update base price',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update base price',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddPeakHourRule = async (rule: PeakHourRule) => {
    try {
      setLoading(true);
      const response = await groundsAPI.addPeakHourRule(groundId, rule);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Peak hour rule added successfully',
        });
        await loadPricingRules();
        setEditingHourRule(null);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to add peak hour rule',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to add peak hour rule',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePeakHourRule = async (index: number, rule: Partial<PeakHourRule>) => {
    try {
      setLoading(true);
      const response = await groundsAPI.updatePeakHourRule(groundId, index, rule);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Peak hour rule updated successfully',
        });
        await loadPricingRules();
        setEditingHourRule(null);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to update peak hour rule',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update peak hour rule',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePeakHourRule = async (index: number) => {
    Alert.alert(
      'Delete Rule',
      'Are you sure you want to delete this peak hour rule?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const response = await groundsAPI.deletePeakHourRule(groundId, index);
              if (response.success) {
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: 'Peak hour rule deleted successfully',
                });
                await loadPricingRules();
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Error',
                  text2: response.message || 'Failed to delete peak hour rule',
                });
              }
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.message || 'Failed to delete peak hour rule',
              });
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleAddPeakDayRule = async (rule: PeakDayRule) => {
    try {
      setLoading(true);
      const response = await groundsAPI.addPeakDayRule(groundId, rule);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Peak day rule added successfully',
        });
        await loadPricingRules();
        setEditingDayRule(null);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to add peak day rule',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to add peak day rule',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePeakDayRule = async (index: number, rule: Partial<PeakDayRule>) => {
    try {
      setLoading(true);
      const response = await groundsAPI.updatePeakDayRule(groundId, index, rule);
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Peak day rule updated successfully',
        });
        await loadPricingRules();
        setEditingDayRule(null);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to update peak day rule',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update peak day rule',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePeakDayRule = async (index: number) => {
    Alert.alert(
      'Delete Rule',
      'Are you sure you want to delete this peak day rule?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const response = await groundsAPI.deletePeakDayRule(groundId, index);
              if (response.success) {
                Toast.show({
                  type: 'success',
                  text1: 'Success',
                  text2: 'Peak day rule deleted successfully',
                });
                await loadPricingRules();
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Error',
                  text2: response.message || 'Failed to delete peak day rule',
                });
              }
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.message || 'Failed to delete peak day rule',
              });
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handlePreviewPricing = async () => {
    if (!previewStartTime || !previewEndTime) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill in all preview fields',
      });
      return;
    }

    try {
      setLoading(true);
      const dateStr = previewDate.toISOString().split('T')[0];
      const response = await groundsAPI.previewPricing(groundId, previewStartTime, previewEndTime, dateStr);
      if (response.success) {
        setPreviewData(response.data);
        setShowPreview(true);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to preview pricing',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to preview pricing',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loadingRules) {
    return (
      <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FFA3" />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#000000', '#0d0d3a', '#1a1a2e']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-back" size={24} color="#00FFA3" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Peak Pricing</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Base Price */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Base Price</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={basePrice}
                onChangeText={setBasePrice}
                placeholder="Base price per hour"
                placeholderTextColor="#666"
                keyboardType="numeric"
              />
              <TouchableOpacity
                style={styles.updateButton}
                onPress={handleUpdateBasePrice}
                disabled={loading}
              >
                <Text style={styles.updateButtonText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Peak Hour Rules */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Peak Hour Rules</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setEditingHourRule(-1)}
              >
                <Icon name="add" size={20} color="#00FFA3" />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            {editingHourRule === -1 && (
              <PeakHourRuleForm
                onSubmit={(rule) => handleAddPeakHourRule(rule)}
                onCancel={() => setEditingHourRule(null)}
                loading={loading}
              />
            )}
            {peakHourRules.map((rule, index) => (
              <View key={index} style={styles.ruleCard}>
                {editingHourRule === index ? (
                  <PeakHourRuleForm
                    initialData={rule}
                    onSubmit={(updatedRule) => handleUpdatePeakHourRule(index, updatedRule)}
                    onCancel={() => setEditingHourRule(null)}
                    loading={loading}
                  />
                ) : (
                  <View style={styles.ruleContent}>
                    <View style={styles.ruleInfo}>
                      <Text style={styles.ruleText}>{rule.start} - {rule.end}</Text>
                      <Text style={styles.ruleSubtext}>
                        {rule.adjustmentType === 'fixed'
                          ? `+${rule.adjustmentValue} ${currency}/hour`
                          : `+${rule.adjustmentValue}%`}
                      </Text>
                    </View>
                    <View style={styles.ruleActions}>
                      <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => setEditingHourRule(index)}
                      >
                        <Icon name="create-outline" size={20} color="#00FFA3" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeletePeakHourRule(index)}
                      >
                        <Icon name="trash-outline" size={20} color="#F44336" />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Peak Day Rules */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Peak Day Rules</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setEditingDayRule(-1)}
              >
                <Icon name="add" size={20} color="#00FFA3" />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            {editingDayRule === -1 && (
              <PeakDayRuleForm
                onSubmit={(rule) => handleAddPeakDayRule(rule)}
                onCancel={() => setEditingDayRule(null)}
                loading={loading}
              />
            )}
            {peakDayRules.map((rule, index) => (
              <View key={index} style={styles.ruleCard}>
                {editingDayRule === index ? (
                  <PeakDayRuleForm
                    initialData={rule}
                    onSubmit={(updatedRule) => handleUpdatePeakDayRule(index, updatedRule)}
                    onCancel={() => setEditingDayRule(null)}
                    loading={loading}
                  />
                ) : (
                  <View style={styles.ruleContent}>
                    <View style={styles.ruleInfo}>
                      <Text style={styles.ruleText}>
                        {rule.days.map((d) => DAYS_OF_WEEK.find((day) => day.value === d)?.label).join(', ')}
                      </Text>
                      <Text style={styles.ruleSubtext}>
                        {rule.adjustmentType === 'fixed'
                          ? `+${rule.adjustmentValue} ${currency}`
                          : `+${rule.adjustmentValue}%`}
                      </Text>
                    </View>
                    <View style={styles.ruleActions}>
                      <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => setEditingDayRule(index)}
                      >
                        <Icon name="create-outline" size={20} color="#00FFA3" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeletePeakDayRule(index)}
                      >
                        <Icon name="trash-outline" size={20} color="#F44336" />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Pricing Preview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pricing Preview</Text>
            <View style={styles.previewContainer}>
              <TextInput
                style={styles.input}
                placeholder="Start Time (HH:mm)"
                placeholderTextColor="#666"
                value={previewStartTime}
                onChangeText={setPreviewStartTime}
              />
              <TextInput
                style={styles.input}
                placeholder="End Time (HH:mm)"
                placeholderTextColor="#666"
                value={previewEndTime}
                onChangeText={setPreviewEndTime}
              />
              <TouchableOpacity
                style={styles.previewButton}
                onPress={handlePreviewPricing}
                disabled={loading}
              >
                <Text style={styles.previewButtonText}>Preview</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Preview Modal */}
        <Modal
          visible={showPreview}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPreview(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Price Breakdown</Text>
                <TouchableOpacity onPress={() => setShowPreview(false)}>
                  <Icon name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              {previewData && (
                <View style={styles.breakdownContainer}>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Base Price:</Text>
                    <Text style={styles.breakdownValue}>
                      {previewData.priceBreakdown.basePrice.toFixed(2)} {currency}
                    </Text>
                  </View>
                  {previewData.priceBreakdown.peakHourAdjustments?.length > 0 && (
                    <View style={styles.breakdownSection}>
                      {previewData.priceBreakdown.peakHourAdjustments.map((adj: any, idx: number) => (
                        <View key={idx} style={styles.breakdownRow}>
                          <Text style={styles.breakdownAdjustmentLabel}>{adj.rule}:</Text>
                          <Text style={styles.breakdownAdjustmentValue}>
                            +{adj.amount.toFixed(2)} {currency}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {previewData.priceBreakdown.peakDayAdjustments?.length > 0 && (
                    <View style={styles.breakdownSection}>
                      {previewData.priceBreakdown.peakDayAdjustments.map((adj: any, idx: number) => (
                        <View key={idx} style={styles.breakdownRow}>
                          <Text style={styles.breakdownAdjustmentLabel}>{adj.rule}:</Text>
                          <Text style={styles.breakdownAdjustmentValue}>
                            +{adj.amount.toFixed(2)} {currency}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <View style={[styles.breakdownRow, styles.finalPriceRow]}>
                    <Text style={styles.finalPriceLabel}>Final Price:</Text>
                    <Text style={styles.finalPriceValue}>
                      {previewData.priceBreakdown.finalPrice.toFixed(2)} {currency}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

function PeakHourRuleForm({
  initialData,
  onSubmit,
  onCancel,
  loading,
}: {
  initialData?: PeakHourRule;
  onSubmit: (rule: PeakHourRule) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [start, setStart] = useState(initialData?.start || '');
  const [end, setEnd] = useState(initialData?.end || '');
  const [adjustmentType, setAdjustmentType] = useState<'fixed' | 'percentage'>(initialData?.adjustmentType || 'fixed');
  const [adjustmentValue, setAdjustmentValue] = useState(initialData?.adjustmentValue.toString() || '');

  const handleSubmit = () => {
    if (!start || !end || !adjustmentValue) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill in all fields',
      });
      return;
    }
    onSubmit({
      start,
      end,
      adjustmentType,
      adjustmentValue: parseFloat(adjustmentValue),
    });
  };

  return (
    <View style={styles.formContainer}>
      <TextInput
        style={styles.input}
        placeholder="Start Time (HH:mm)"
        placeholderTextColor="#666"
        value={start}
        onChangeText={setStart}
      />
      <TextInput
        style={styles.input}
        placeholder="End Time (HH:mm)"
        placeholderTextColor="#666"
        value={end}
        onChangeText={setEnd}
      />
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={adjustmentType}
          onValueChange={(value: 'fixed' | 'percentage') => setAdjustmentType(value)}
          style={styles.picker}
          dropdownIconColor="#00FFA3"
        >
          <Picker.Item label="Fixed Amount" value="fixed" />
          <Picker.Item label="Percentage" value="percentage" />
        </Picker>
      </View>
      <TextInput
        style={styles.input}
        placeholder={adjustmentType === 'fixed' ? 'Amount (PKR/hour)' : 'Percentage (%)'}
        placeholderTextColor="#666"
        value={adjustmentValue}
        onChangeText={setAdjustmentValue}
        keyboardType="numeric"
      />
      <View style={styles.formActions}>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.submitButtonText}>{initialData ? 'Update' : 'Add'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel} disabled={loading}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function PeakDayRuleForm({
  initialData,
  onSubmit,
  onCancel,
  loading,
}: {
  initialData?: PeakDayRule;
  onSubmit: (rule: PeakDayRule) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [selectedDays, setSelectedDays] = useState<number[]>(initialData?.days || []);
  const [adjustmentType, setAdjustmentType] = useState<'fixed' | 'percentage'>(initialData?.adjustmentType || 'fixed');
  const [adjustmentValue, setAdjustmentValue] = useState(initialData?.adjustmentValue.toString() || '');

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = () => {
    if (selectedDays.length === 0 || !adjustmentValue) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please select at least one day and fill in adjustment value',
      });
      return;
    }
    onSubmit({
      days: selectedDays,
      adjustmentType,
      adjustmentValue: parseFloat(adjustmentValue),
    });
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.daysLabel}>Select Days</Text>
      <View style={styles.daysContainer}>
        {DAYS_OF_WEEK.map((day) => (
          <TouchableOpacity
            key={day.value}
            style={[
              styles.dayButton,
              selectedDays.includes(day.value) && styles.dayButtonSelected,
            ]}
            onPress={() => toggleDay(day.value)}
          >
            <Text
              style={[
                styles.dayButtonText,
                selectedDays.includes(day.value) && styles.dayButtonTextSelected,
              ]}
            >
              {day.label.substring(0, 3)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={adjustmentType}
          onValueChange={(value: 'fixed' | 'percentage') => setAdjustmentType(value)}
          style={styles.picker}
          dropdownIconColor="#00FFA3"
        >
          <Picker.Item label="Fixed Amount" value="fixed" />
          <Picker.Item label="Percentage" value="percentage" />
        </Picker>
      </View>
      <TextInput
        style={styles.input}
        placeholder={adjustmentType === 'fixed' ? 'Amount (PKR)' : 'Percentage (%)'}
        placeholderTextColor="#666"
        value={adjustmentValue}
        onChangeText={setAdjustmentValue}
        keyboardType="numeric"
      />
      <View style={styles.formActions}>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.submitButtonText}>{initialData ? 'Update' : 'Add'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel} disabled={loading}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  updateButton: {
    backgroundColor: '#00FFA3',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  updateButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00FFA3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  ruleCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  ruleContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ruleInfo: {
    flex: 1,
  },
  ruleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  ruleSubtext: {
    fontSize: 14,
    color: '#999',
  },
  ruleActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
  },
  formContainer: {
    gap: 12,
  },
  pickerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    color: '#FFFFFF',
  },
  formActions: {
    flexDirection: 'row',
    gap: 8,
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#00FFA3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  daysLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  dayButtonSelected: {
    backgroundColor: '#00FFA3',
    borderColor: '#00FFA3',
  },
  dayButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  dayButtonTextSelected: {
    color: '#000',
    fontWeight: 'bold',
  },
  previewContainer: {
    gap: 8,
  },
  previewButton: {
    backgroundColor: '#00FFA3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  previewButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  breakdownContainer: {
    gap: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#999',
  },
  breakdownValue: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  breakdownSection: {
    marginLeft: 16,
    gap: 8,
  },
  breakdownAdjustmentLabel: {
    fontSize: 12,
    color: '#FF9800',
  },
  breakdownAdjustmentValue: {
    fontSize: 12,
    color: '#FF9800',
  },
  finalPriceRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  finalPriceLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  finalPriceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00FFA3',
  },
});

