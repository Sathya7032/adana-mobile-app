import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import Colors from "./themes/colors";

const OrderDetails = () => {
  const { orderId } = useLocalSearchParams();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Order Details</Text>
      </View>

      {/* Product Card */}
      <View style={styles.card}>
        <Image
          source={{
            uri: "https://cdn-icons-png.flaticon.com/512/2933/2933914.png",
          }}
          style={styles.image}
        />

        <Text style={styles.name}>Interior Emulsion Paint</Text>
        <Text style={styles.meta}>Paint • 20L</Text>

        <View style={styles.statusRow}>
          <Text style={styles.label}>Status</Text>
          <Text style={styles.delivered}>Delivered</Text>
        </View>
      </View>

      {/* Order Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Information</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Order ID</Text>
          <Text style={styles.value}>#{orderId}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Payment</Text>
          <Text style={styles.value}>Paid Online</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Delivery Address</Text>
          <Text style={styles.value}>
            Flat 302, Green Residency, Hyderabad
          </Text>
        </View>
      </View>

      {/* Actions */}
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Download Invoice</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default OrderDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  back: {
    fontSize: 18,
    color: Colors.primary,
    marginRight: 12,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.textPrimary,
  },

  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },

  image: {
    width: 72,
    height: 72,
    marginBottom: 12,
  },

  name: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },

  meta: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 4,
  },

  statusRow: {
    flexDirection: "row",
    marginTop: 12,
  },

  delivered: {
    color: "#16A34A",
    fontWeight: "700",
  },

  section: {
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 12,
  },

  row: {
    marginBottom: 10,
  },

  label: {
    fontSize: 13,
    color: Colors.textMuted,
  },

  value: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginTop: 2,
  },

  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
});
