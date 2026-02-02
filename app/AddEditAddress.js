import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "./themes/colors";
import { router, useLocalSearchParams } from "expo-router";
import { addAddressApi, updateAddressApi, getAddressByIdApi } from "./api/secure.api";

const AddEditAddress = () => {
  const params = useLocalSearchParams();
  const isEditMode = !!params.addressId || !!params.id;
  const addressId = params.addressId || params.id;
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [label, setLabel] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("India");
  const [zipCode, setZipCode] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState("HOME");

  const addressLabels = [
    { id: 1, label: "Home", value: "HOME", icon: "home-outline" },
    { id: 2, label: "Office", value: "OFFICE", icon: "business-outline" },
    { id: 3, label: "Other", value: "OTHER", icon: "location-outline" },
  ];

  // Initialize form with existing data if editing
  useEffect(() => {
    if (isEditMode && addressId) {
      fetchAddressDetails();
    }
  }, [isEditMode, addressId]);

  const fetchAddressDetails = async () => {
    try {
      setFetching(true);
      console.log('Fetching address details for ID:', addressId);
      
      const response = await getAddressByIdApi(parseInt(addressId));
      console.log('Address details response:', response.data);
      
      if (response.data && response.data.success === true) {
        const addressData = response.data.data;
        populateFormWithExistingData(addressData);
      } else {
        Alert.alert("Error", "Failed to load address details");
        router.back();
      }
    } catch (error) {
      console.error('Error fetching address details:', error);
      Alert.alert("Error", "Failed to load address details. Please try again.");
      router.back();
    } finally {
      setFetching(false);
    }
  };

  const populateFormWithExistingData = (addressData) => {
    console.log('Populating form with:', addressData);
    
    setAddressLine1(addressData.addressLine1 || "");
    setAddressLine2(addressData.addressLine2 || "");
    setLandmark(addressData.landmark || "");
    setCity(addressData.city || "");
    setState(addressData.state || "");
    setCountry(addressData.country || "India");
    setZipCode(addressData.pincode || "");
    setIsDefault(addressData.isDefault || false);
    
    // Set the address type
    const addressType = addressData.addressType || "HOME";
    setSelectedLabel(addressType);
    
    // Find corresponding display label
    const labelObj = addressLabels.find(item => item.value === addressType);
    if (labelObj) {
      setLabel(labelObj.label);
    }
  };

  const validateForm = () => {
    const errors = [];
    
    if (!addressLine1.trim()) {
      errors.push("Please enter your full address (Address Line 1)");
    }
    if (!city.trim()) {
      errors.push("Please enter your city");
    }
    if (!state.trim()) {
      errors.push("Please enter your state");
    }
    if (!zipCode.trim() || zipCode.length < 6) {
      errors.push("Please enter a valid 6-digit pincode");
    }
    
    if (errors.length > 0) {
      Alert.alert(
        "Required Fields",
        errors.join("\n"),
        [{ text: "OK" }]
      );
      return false;
    }
    
    return true;
  };

  const prepareAddressData = () => {
    const data = {
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state: state.trim(),
      country: country.trim(),
      pincode: zipCode.trim(),
      addressType: selectedLabel,
      isDefault: isDefault
    };

    // Remove empty fields for cleaner payload
    Object.keys(data).forEach(key => {
      if (data[key] === "") {
        delete data[key];
      }
    });

    console.log('Prepared address data:', data);
    return data;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const addressData = prepareAddressData();
      let response;

      console.log(isEditMode ? 'Updating address...' : 'Adding address...');
      
      if (isEditMode) {
        // Update existing address
        response = await updateAddressApi(parseInt(addressId), addressData);
      } else {
        // Add new address
        response = await addAddressApi(addressData);
      }

      console.log('Save response:', response?.data);

      if (response.data && response.data.success === true) {
        Alert.alert(
          "Success", 
          isEditMode ? "Address updated successfully!" : "Address added successfully!",
          [
            { 
              text: "OK", 
              onPress: () => {
                // Navigate back to addresses screen with refresh flag
                router.push({
                  pathname: "AddressScreen",
                  params: { refresh: true }
                });
              }
            }
          ]
        );
      } else {
        Alert.alert(
          "Error",
          response.data?.message || "Failed to save address. Please try again."
        );
      }
    } catch (error) {
      console.error('Error saving address:', error);
      
      let errorMessage = "An error occurred. Please try again.";
      
      if (error.response) {
        console.log('Error response:', error.response.data);
        if (error.response.status === 403) {
          errorMessage = "Access denied. Please check your permissions or login again.";
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data?.error) {
          errorMessage = error.response.data.error;
        } else {
          errorMessage = `Server error (${error.response.status})`;
        }
      } else if (error.request) {
        console.log('No response received');
        errorMessage = "No response from server. Check your internet connection.";
      } else {
        console.log('Request setup error:', error.message);
        errorMessage = error.message || "Request failed. Please try again.";
      }
      
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    const hasChanges = addressLine1 || city || state || zipCode || addressLine2 || landmark;
    
    if (hasChanges) {
      Alert.alert(
        "Discard Changes?",
        "You have unsaved changes. Are you sure you want to cancel?",
        [
          { text: "No", style: "cancel" },
          { text: "Yes", onPress: () => router.back() }
        ]
      );
    } else {
      router.back();
    }
  };

  const handleLabelSelect = (labelValue) => {
    setSelectedLabel(labelValue);
    const selected = addressLabels.find(l => l.value === labelValue);
    setLabel(selected?.label || '');
  };

  // Show loading while fetching address details
  if (fetching) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading address details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={handleCancel}
              disabled={loading}
            >
              <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>
              {isEditMode ? "Edit Address" : "Add New Address"}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Address Details</Text>
            
            {/* Address Label Selection */}
            <Text style={styles.label}>Address Type</Text>
            <View style={styles.labelContainer}>
              {addressLabels.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.labelButton,
                    selectedLabel === item.value && styles.labelButtonActive
                  ]}
                  onPress={() => handleLabelSelect(item.value)}
                  disabled={loading}
                >
                  <Ionicons 
                    name={item.icon} 
                    size={18} 
                    color={selectedLabel === item.value ? Colors.white : Colors.primary} 
                  />
                  <Text 
                    style={[
                      styles.labelButtonText,
                      selectedLabel === item.value && styles.labelButtonTextActive
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Address Inputs */}
            <Input
              label="Address Line 1 *"
              placeholder="House no., Building, Street, Area"
              value={addressLine1}
              onChangeText={setAddressLine1}
              icon="location-outline"
              multiline
              style={styles.textArea}
              editable={!loading}
            />

            <Input
              label="Address Line 2 (Optional)"
              placeholder="Apartment, Suite, Unit, etc."
              value={addressLine2}
              onChangeText={setAddressLine2}
              icon="location-outline"
              editable={!loading}
            />

            <Input
              label="Landmark (Optional)"
              placeholder="Nearby landmark"
              value={landmark}
              onChangeText={setLandmark}
              icon="navigate-outline"
              editable={!loading}
            />

            <View style={styles.row}>
              <View style={[styles.column, { marginRight: 8 }]}>
                <Input
                  label="City *"
                  placeholder="Enter city"
                  value={city}
                  onChangeText={setCity}
                  icon="business-outline"
                  editable={!loading}
                />
              </View>
              <View style={[styles.column, { marginLeft: 8 }]}>
                <Input
                  label="State *"
                  placeholder="Enter state"
                  value={state}
                  onChangeText={setState}
                  icon="map-outline"
                  editable={!loading}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.column, { marginRight: 8 }]}>
                <Input
                  label="Country *"
                  placeholder="Enter country"
                  value={country}
                  onChangeText={setCountry}
                  icon="earth-outline"
                  editable={!loading}
                />
              </View>
              <View style={[styles.column, { marginLeft: 8 }]}>
                <Input
                  label="Pincode *"
                  placeholder="6-digit pincode"
                  value={zipCode}
                  onChangeText={setZipCode}
                  icon="pin-outline"
                  keyboardType="numeric"
                  maxLength={6}
                  editable={!loading}
                />
              </View>
            </View>

            {/* Default Address Toggle */}
            <View style={styles.defaultContainer}>
              <View style={styles.defaultInfo}>
                <Ionicons name="star" size={20} color={Colors.warning} />
                <View style={styles.defaultTextContainer}>
                  <Text style={styles.defaultTitle}>Set as Default Address</Text>
                  <Text style={styles.defaultSubtitle}>
                    This address will be used for all deliveries
                  </Text>
                </View>
              </View>
              <Switch
                value={isDefault}
                onValueChange={setIsDefault}
                trackColor={{
                  false: Colors.border,
                  true: Colors.primary + "80",
                }}
                thumbColor={isDefault ? Colors.primary : Colors.white}
                ios_backgroundColor={Colors.border}
                disabled={loading}
              />
            </View>

            <View style={styles.requiredNote}>
              <Text style={styles.requiredNoteText}>* Required fields</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[
                styles.saveBtn,
                (!addressLine1.trim() || !city.trim() || !state.trim() || !zipCode.trim() || loading) && styles.saveBtnDisabled
              ]}
              onPress={handleSave}
              disabled={!addressLine1.trim() || !city.trim() || !state.trim() || !zipCode.trim() || loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <>
                  <Ionicons name={isEditMode ? "refresh-outline" : "save-outline"} size={20} color={Colors.white} />
                  <Text style={styles.saveText}>
                    {isEditMode ? "Update Address" : "Save Address"}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cancelBtn, loading && styles.cancelBtnDisabled]}
              onPress={handleCancel}
              disabled={loading}
            >
              <Text style={[styles.cancelText, loading && styles.cancelTextDisabled]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const Input = ({ label, icon, required, style, editable = true, ...props }) => (
  <View style={styles.inputGroup}>
    {label && (
      <View style={styles.labelRow}>
        <Text style={[styles.inputLabel, !editable && styles.inputLabelDisabled]}>{label}</Text>
        {required && <Text style={styles.required}>*</Text>}
      </View>
    )}
    <View style={[styles.inputContainer, style, !editable && styles.inputContainerDisabled]}>
      {icon && (
        <Ionicons 
          name={icon} 
          size={20} 
          color={editable ? Colors.textMuted : Colors.border} 
          style={styles.inputIcon}
        />
      )}
      <TextInput
        style={[styles.input, icon && styles.inputWithIcon, !editable && styles.inputDisabled]}
        placeholderTextColor={Colors.textMuted + "99"}
        editable={editable}
        {...props}
      />
    </View>
  </View>
);

export default AddEditAddress;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + "30",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  card: {
    margin: 20,
    padding: 20,
    backgroundColor: Colors.white,
    borderRadius: 16,
    shadowColor: Colors.textPrimary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 12,
    fontWeight: "500",
  },
  labelContainer: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 10,
  },
  labelButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: Colors.primary + "10",
    borderWidth: 1.5,
    borderColor: Colors.primary + "20",
    gap: 6,
  },
  labelButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  labelButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.primary,
  },
  labelButtonTextActive: {
    color: Colors.white,
  },
  inputGroup: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  inputLabelDisabled: {
    color: Colors.border,
  },
  required: {
    color: Colors.error,
    marginLeft: 4,
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.white,
  },
  inputContainerDisabled: {
    backgroundColor: Colors.background,
    borderColor: Colors.border + "80",
  },
  inputIcon: {
    marginLeft: 14,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  inputDisabled: {
    color: Colors.textMuted,
  },
  inputWithIcon: {
    paddingLeft: 8,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
  },
  column: {
    flex: 1,
  },
  defaultContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    padding: 16,
    backgroundColor: Colors.primary + "08",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary + "20",
  },
  defaultInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  defaultTextContainer: {
    flex: 1,
  },
  defaultTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  defaultSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  requiredNote: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  requiredNoteText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontStyle: "italic",
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: 14,
    marginTop: 10,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveBtnDisabled: {
    backgroundColor: Colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  saveText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 4,
  },
  cancelBtn: {
    height: 56,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  cancelBtnDisabled: {
    borderColor: Colors.border + "80",
    backgroundColor: Colors.background,
  },
  cancelText: {
    color: Colors.textMuted,
    fontSize: 16,
    fontWeight: "500",
  },
  cancelTextDisabled: {
    color: Colors.border,
  },
});