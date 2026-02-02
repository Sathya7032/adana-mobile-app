import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../themes/colors";

const CartSummary = ({ cartTotalItems, cartTotalPrice }) => {
  return (
    <View style={styles.cartSummary}>
      <View style={styles.cartSummaryContent}>
        <View style={styles.cartInfo}>
          <Ionicons name="cart" size={24} color={Colors.white} />
          <View style={styles.cartInfoText}>
            <Text style={styles.cartItemsText}>
              {cartTotalItems} item{cartTotalItems > 1 ? 's' : ''}
            </Text>
            <Text style={styles.cartTotalText}>
              Total: ₹{cartTotalPrice.toFixed(2)}
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.viewCartButton}
          onPress={() => console.log("Navigate to cart")}
        >
          <Text style={styles.viewCartText}>View Cart</Text>
          <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cartSummary: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  cartSummaryContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cartInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cartInfoText: {
    flexDirection: "column",
  },
  cartItemsText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.white,
  },
  cartTotalText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
  viewCartButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
  },
  viewCartText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },
});

export default CartSummary;