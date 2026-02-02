import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getSizesApi } from "../api/secure.api";
import Colors from "../themes/colors";

const ColorCodeModal = ({ 
  showColorModal, 
  setShowColorModal, 
  selectedProduct, 
  onColorSelect,
  addingToCart,
  existingColor = ""
}) => {
  const [colorCode, setColorCode] = useState(existingColor || "");
  const [sizes, setSizes] = useState([]);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");
  const [showUnitOptions, setShowUnitOptions] = useState(false);

  // Initialize with existing color when modal opens
  React.useEffect(() => {
    if (showColorModal) {
      fetchSizes();
      if (existingColor) {
        setColorCode(existingColor);
      }
    }
  }, [showColorModal, existingColor]);

  const fetchSizes = async () => {
    try {
      const response = await getSizesApi();
      if (response.data.success) {
        setSizes(response.data.data);
        console.log("Fetched sizes:", response.data.data);
      } else {
        Alert.alert('Error', 'Failed to fetch sizes');
      }
    } catch (error) {
      console.error('Error fetching sizes:', error);
      Alert.alert('Error', 'Unable to load sizes');
    }
  };

  const handleAddToCart = () => {
    const sizeNum = parseInt(selectedSize, 10);
    if (onColorSelect && colorCode && !isNaN(sizeNum) && selectedUnit && selectedProduct) {
      onColorSelect({ 
        productId: selectedProduct.id, 
        color: colorCode, 
        size: sizeNum, // Pass as integer
        unit: selectedUnit, // Pass as full name string
        quantity: 1 // Default quantity, adjust if needed
      });
      setColorCode("");
      setSelectedSize("");
      setSelectedUnit("");
    }
  };

  const handleClose = () => {
    setShowColorModal(false);
    setColorCode("");
    setSelectedSize("");
    setSelectedUnit("");
    setShowUnitOptions(false);
  };

  return (
    <Modal
      visible={showColorModal}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Add to Cart
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.modalContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {selectedProduct && (
              <View style={styles.selectedProduct}>
                <Image source={{ uri: selectedProduct.image }} style={styles.modalProductImage} />
                <View style={styles.modalProductInfo}>
                  <Text style={styles.modalProductName}>{selectedProduct.name}</Text>
                  <Text style={styles.modalProductBrand}>{selectedProduct.brand}</Text>
                  <Text style={styles.modalProductSize}>{selectedProduct.size}</Text>
                </View>
              </View>
            )}

            <Text style={styles.modalLabel}>
              Enter Color Code
            </Text>
            
            <TextInput
              style={styles.colorInput}
              placeholder="Ex: AP-1234, DL-5678"
              value={colorCode}
              onChangeText={setColorCode}
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="characters"
              autoFocus
            />

            <Text style={styles.colorExamples}>
              Examples: AP-1234 (Asian Paints), BGR-567 (Berger), NRL-890 (Nerolac)
            </Text>

            {existingColor && (
              <View style={styles.currentColorContainer}>
                <Text style={styles.currentColorLabel}>Current Color:</Text>
                <View style={styles.currentColorBadge}>
                  <View 
                    style={[styles.colorDot, { backgroundColor: existingColor }]} 
                  />
                  <Text style={styles.currentColorText}>{existingColor}</Text>
                </View>
              </View>
            )}

            <Text style={styles.modalLabel}>
              Select Unit
            </Text>
            
            <TouchableOpacity
              style={styles.unitSelector}
              onPress={() => setShowUnitOptions(!showUnitOptions)}
            >
              <Text style={styles.unitSelectorText}>
                {selectedUnit || "Select unit"}
              </Text>
              <Ionicons name="chevron-down" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>

            {showUnitOptions && (
              <View style={styles.unitOptions}>
                {sizes.map((size) => (
                  <TouchableOpacity
                    key={size.id}
                    style={styles.unitOption}
                    onPress={() => {
                      setSelectedUnit(size.name); // Set to full name
                      setShowUnitOptions(false);
                    }}
                  >
                    <Text style={styles.unitOptionText}>
                      {size.name} ({size.shortForm})
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.modalLabel}>
              Enter Size (e.g., 5, 10)
            </Text>
            
            <TextInput
              style={styles.colorInput}
              placeholder="Enter size"
              value={selectedSize}
              onChangeText={setSelectedSize}
              keyboardType="numeric"
              placeholderTextColor={Colors.textMuted}
            />
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmButton, 
                (!colorCode.trim() || !selectedSize.trim() || !selectedUnit || addingToCart) && styles.confirmButtonDisabled
              ]}
              onPress={handleAddToCart}
              disabled={!colorCode.trim() || !selectedSize.trim() || !selectedUnit || addingToCart}
            >
              {addingToCart ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Text style={styles.confirmButtonText}>
                  {existingColor ? "Update Color" : "Add to Cart"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
    flex: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    flex: 1, // Allow content to take available space
  },
  selectedProduct: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.lightGray,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  modalProductImage: {
    width: 60,
    height: 60,
    marginRight: 16,
    borderRadius: 8,
  },
  modalProductInfo: {
    flex: 1,
  },
  modalProductName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  modalProductBrand: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  modalProductSize: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  colorInput: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    color: Colors.textPrimary,
    backgroundColor: Colors.white,
    marginBottom: 12,
  },
  colorExamples: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 16,
    lineHeight: 18,
  },
  currentColorContainer: {
    backgroundColor: Colors.primary + "10",
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  currentColorLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  currentColorBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  currentColorText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.white,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  confirmButton: {
    flex: 2,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  confirmButtonDisabled: {
    backgroundColor: Colors.border,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
  unitSelector: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unitSelectorText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  unitOptions: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.white,
    marginBottom: 16,
  },
  unitOption: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  unitOptionText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
});

export default ColorCodeModal;