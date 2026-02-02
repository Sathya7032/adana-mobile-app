import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "./themes/colors";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  getAddressesApi,
  deleteAddressApi,
  updateAddressApi,
} from "./api/secure.api";

const AddressScreen = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);

      const response = await getAddressesApi();

      // Check if response exists
      if (!response) {
        throw new Error("No response received from server");
      }

      // Your API returns: {success: true, message: "...", data: [...]}
      if (response.data && response.data.success === true) {
        const apiAddresses = response.data.data || [];

        // Transform API data to match your UI structure
        const formattedAddresses = apiAddresses.map((addr) => {
          // Determine display name based on addressType
          let displayName = "Address";
          if (addr.addressType === "HOME") displayName = "Home";
          else if (addr.addressType === "OFFICE") displayName = "Office";
          else if (addr.addressType === "WORK") displayName = "Work";

          return {
            id: addr.id.toString(),
            name: displayName,
            type: displayName,
            address: addr.addressLine1,
            area: addr.addressLine2 || addr.landmark || "",
            city: addr.city,
            state: addr.state,
            pincode: addr.pincode,
            phone: "", // Your API doesn't return phone number
            isDefault: addr.isDefault || false,
            // Store all original data for editing
            originalData: addr,
          };
        });

        console.log("Formatted addresses:", formattedAddresses);
        setAddresses(formattedAddresses);
      } else {
        // Handle API error response
        console.warn("API returned success: false", response.data);
        Alert.alert(
          "Error",
          response.data?.message || "Failed to fetch addresses",
          [{ text: "OK" }]
        );
        setAddresses([]);
      }
    } catch (error) {
      console.error("Error in fetchAddresses:", error);

      // Extract user-friendly error message
      let errorMessage = "Failed to load addresses. Please try again.";

      if (error.response) {
        // Server responded with error status
        console.log("Error response:", error.response);
        if (error.response.status === 403) {
          errorMessage =
            "Access denied. Please check your permissions or login again.";
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = `Server error (${error.response.status})`;
        }
      } else if (error.request) {
        // Request made but no response
        console.log("No response received:", error.request);
        errorMessage =
          "No response from server. Check your internet connection.";
      } else {
        // Error in setting up request
        console.log("Request setup error:", error.message);
        errorMessage = error.message || "An unexpected error occurred.";
      }

      Alert.alert("Error", errorMessage, [
        { text: "OK", onPress: () => console.log("Error acknowledged") },
      ]);

      setAddresses([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAddresses();
  };

  const setAsDefault = async (id) => {
    try {
      const address = addresses.find((addr) => addr.id === id);
      if (!address) return;

      const addressToUpdate = {
        addressLine1: address.originalData.addressLine1,
        addressLine2: address.originalData.addressLine2,
        landmark: address.originalData.landmark,
        city: address.originalData.city,
        state: address.originalData.state,
        country: address.originalData.country,
        pincode: address.originalData.pincode,
        addressType: address.originalData.addressType,
        isDefault: true,
      };

      const response = await updateAddressApi(parseInt(id), addressToUpdate);

      if (response.data && response.data.success) {
        // Update local state
        setAddresses(
          addresses.map((addr) => ({
            ...addr,
            isDefault: addr.id === id,
          }))
        );
      }
    } catch (error) {
      console.error("Error setting default address:", error);
      Alert.alert("Error", "Failed to set default address. Please try again.", [
        { text: "OK" },
      ]);
    }
  };

  const deleteAddress = async (id) => {
    Alert.alert(
      "Delete Address",
      "Are you sure you want to delete this address?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await deleteAddressApi(parseInt(id));

              if (response.data && response.data.success) {
                // Update local state
                setAddresses(addresses.filter((addr) => addr.id !== id));

                // If we deleted the default address, set a new one as default
                const deletedAddress = addresses.find((addr) => addr.id === id);
                if (deletedAddress?.isDefault && addresses.length > 1) {
                  // Set first address as default
                  const remainingAddress = addresses.find(
                    (addr) => addr.id !== id
                  );
                  if (remainingAddress) {
                    await setAsDefault(remainingAddress.id);
                  }
                }
              } else {
                Alert.alert(
                  "Error",
                  response.data?.message || "Failed to delete address",
                  [{ text: "OK" }]
                );
              }
            } catch (error) {
              console.error("Error deleting address:", error);
              Alert.alert(
                "Error",
                "Failed to delete address. Please try again.",
                [{ text: "OK" }]
              );
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.typeBadge}>
            <Ionicons
              name={item.type === "Home" ? "home" : "business"}
              size={16}
              color={Colors.primary}
            />
            <Text style={styles.typeText}>{item.type}</Text>
          </View>
          {item.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultText}>Default</Text>
            </View>
          )}
        </View>

        <TouchableOpacity onPress={() => deleteAddress(item.id)}>
          <Ionicons name="trash-outline" size={20} color={Colors.error} />
        </TouchableOpacity>
      </View>

      <View style={styles.addressContent}>
        <View style={styles.addressRow}>
          <Ionicons name="person-outline" size={16} color={Colors.textMuted} />
          <Text style={styles.addressName}>{item.name}</Text>
        </View>

        <View style={styles.addressRow}>
          <Ionicons
            name="location-outline"
            size={16}
            color={Colors.textMuted}
          />
          <Text style={styles.addressText}>
            {item.address}
            {item.area ? `, ${item.area}` : ""}
          </Text>
        </View>

        <View style={styles.addressRow}>
          <Ionicons name="pin-outline" size={16} color={Colors.textMuted} />
          <Text style={styles.addressDetails}>
            {item.city}, {item.state} - {item.pincode}
          </Text>
        </View>

        {item.phone ? (
          <View style={styles.addressRow}>
            <Ionicons name="call-outline" size={16} color={Colors.textMuted} />
            <Text style={styles.addressPhone}>{item.phone}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.cardActions}>
        {!item.isDefault && (
          <TouchableOpacity
            style={styles.defaultButton}
            onPress={() => setAsDefault(item.id)}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={18}
              color={Colors.primary}
            />
            <Text style={styles.defaultButtonText}>Set as Default</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            router.push({
              pathname: "/AddEditAddress",
              params: {
                id: item.id,
                addressData: JSON.stringify(item.originalData),
              },
            })
          }
        >
          <Ionicons name="create-outline" size={18} color={Colors.primary} />
          <Text style={styles.editButtonText}>Edit Address</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const EmptyAddresses = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="location-outline" size={60} color={Colors.border} />
      </View>
      <Text style={styles.emptyTitle}>No Addresses Yet</Text>
      <Text style={styles.emptyText}>
        Add an address to get started with deliveries
      </Text>
    </View>
  );

  const LoadingScreen = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.loadingText}>Loading addresses...</Text>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={Colors.background}
        />
        <View style={styles.header}>
          <Text style={styles.title}>My Addresses</Text>
          <Text style={styles.subtitle}>Manage your delivery addresses</Text>
        </View>
        <LoadingScreen />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          disabled={loading}
        >
          <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Address</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Address List */}
      {addresses.length === 0 ? (
        <EmptyAddresses />
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListHeaderComponent={() => (
            <View style={styles.listHeader}>
              <Text style={styles.addressCount}>
                {addresses.length} address{addresses.length !== 1 ? "es" : ""}
              </Text>
              <Text style={styles.defaultNote}>
                Your default address will be used for deliveries
              </Text>
            </View>
          )}
        />
      )}

      {/* Add New Address Button */}
      <View style={styles.footer}>
        <SafeAreaView>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push("/AddEditAddress")}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={24} color={Colors.white} />
          <Text style={styles.addButtonText}>Add New Address</Text>
        </TouchableOpacity>
        </SafeAreaView>
      </View>
    </SafeAreaView>
  );
};

export default AddressScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + "30",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.textMuted,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  listHeader: {
    marginBottom: 20,
  },
  addressCount: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  defaultNote: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(30, 64, 175, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  typeText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary,
  },
  defaultBadge: {
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  defaultText: {
    fontSize: 11,
    color: Colors.success,
    fontWeight: "700",
  },
  addressContent: {
    gap: 12,
    marginBottom: 20,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  addressName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    flex: 1,
  },
  addressText: {
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  addressDetails: {
    fontSize: 15,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 22,
  },
  addressPhone: {
    fontSize: 15,
    color: Colors.textSecondary,
    flex: 1,
  },
  cardActions: {
    flexDirection: "row",
    gap: 12,
  },
  defaultButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(30, 64, 175, 0.08)",
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  defaultButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.primary,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.white,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.lightGray,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 2,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  addButton: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 18,
    borderRadius: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.white,
  },
});
