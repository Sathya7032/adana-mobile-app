import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { addAddressForCustomerApi, placeOrderForCustomerApi } from "./api/secure.api";
import Colors from "./themes/colors";

const AddCustomerAddressScreen = () => {
  const router = useRouter();
  const { customerId, customerName } = useLocalSearchParams();
  const [addressForm, setAddressForm] = useState({
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    isDefault: true,
  });
  const [addingAddress, setAddingAddress] = useState(false);

  const handleAddAddress = async () => {
    if (!addressForm.line1 || !addressForm.city || !addressForm.state || !addressForm.postalCode) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    try {
      setAddingAddress(true);
      const response = await addAddressForCustomerApi(customerId, addressForm);

      if (response.data && response.data.success) {
        Alert.alert("Success", "Address added successfully");
        // Now place the order
        await placeOrderForCustomer();
      } else {
        Alert.alert("Error", response.data?.message || "Failed to add address");
      }
    } catch (error) {
      console.error("Error adding address:", error);
      Alert.alert("Error", error.response?.data?.message || "Failed to add address");
    } finally {
      setAddingAddress(false);
    }
  };

  const placeOrderForCustomer = async () => {
    try {
      const response = await placeOrderForCustomerApi(customerId);
      const { success, message } = response.data;

      if (success) {
        Alert.alert(
          "Order Placed Successfully",
          "Order has been placed for the customer!",
          [
            {
              text: "OK",
              onPress: () => router.replace("/cart"),
            },
          ]
        );
      } else {
        Alert.alert("Alert", message || "Failed to place order");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      Alert.alert("Error", error.response?.data?.message || "Failed to place order");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Address for {customerName}</Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.description}>
          Please add a default address for the customer to place the order.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Address Line 1 *"
          value={addressForm.line1}
          onChangeText={(text) => setAddressForm({ ...addressForm, line1: text })}
        />
        <TextInput
          style={styles.input}
          placeholder="Address Line 2"
          value={addressForm.line2}
          onChangeText={(text) => setAddressForm({ ...addressForm, line2: text })}
        />
        <TextInput
          style={styles.input}
          placeholder="City *"
          value={addressForm.city}
          onChangeText={(text) => setAddressForm({ ...addressForm, city: text })}
        />
        <TextInput
          style={styles.input}
          placeholder="State *"
          value={addressForm.state}
          onChangeText={(text) => setAddressForm({ ...addressForm, state: text })}
        />
        <TextInput
          style={styles.input}
          placeholder="Postal Code *"
          value={addressForm.postalCode}
          onChangeText={(text) => setAddressForm({ ...addressForm, postalCode: text })}
          keyboardType="numeric"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleAddAddress}
          disabled={addingAddress}
        >
          {addingAddress ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text style={styles.buttonText}>Add Address & Place Order</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginLeft: 16,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  description: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: Colors.white,
  },
  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.white,
  },
});

export default AddCustomerAddressScreen;
