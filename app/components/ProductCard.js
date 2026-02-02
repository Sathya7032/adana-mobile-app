import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../themes/colors";
import { useRouter } from "expo-router";

const ProductCard = ({ product }) => {
  const router = useRouter();

  // ✅ Function to navigate to product detail screen
  const navigateToProductDetail = () => {
    router.push({
      pathname: "/ProductDetailScreen",
      params: {
        productId: product.id,
        productName: product.name,
        brandName: product.brand
      }
    });
  };

  return (
    <View style={styles.productCard}>
      {/* ✅ Product info area */}
      <TouchableOpacity 
        style={styles.productInfoTouchable}
        activeOpacity={0.7}
        onPress={navigateToProductDetail}
      >
        <View style={styles.productImageContainer}>
          <Image source={{ uri: product.image }} style={styles.productImage} />
          {product.requiresColor && (
            <View style={styles.colorRequiredBadge}>
              <Ionicons name="color-palette" size={12} color={Colors.white} />
            </View>
          )}
        </View>

        <View style={styles.productInfo}>
          <View>
            <Text style={styles.productName} numberOfLines={2}>
              {product.name}
            </Text>
            <Text style={styles.productBrand}>{product.brand}</Text>
            <View style={styles.productDetails}>
              <View style={styles.detailItem}>
                <Ionicons name="cube-outline" size={14} color={Colors.textMuted} />
                <Text style={styles.detailText}>{product.size}</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="pricetag-outline" size={14} color={Colors.textMuted} />
                <Text style={styles.detailText}>{product.price}</Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      {/* ✅ "View Product" Button */}
      <TouchableOpacity
        style={styles.viewProductButton}
        onPress={navigateToProductDetail}
      >
        <Ionicons name="eye-outline" size={16} color={Colors.white} />
        <Text style={styles.viewProductButtonText}>View Product</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  productCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    minHeight: 240,
  },
  productInfoTouchable: {
    flex: 1,
  },
  productImageContainer: {
    position: "relative",
    alignItems: "center",
    marginBottom: 12,
  },
  productImage: {
    width: 80,
    height: 80,
  },
  colorRequiredBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  productName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 2,
    lineHeight: 20,
  },
  productBrand: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 8,
    fontWeight: "500",
  },
  productDetails: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  detailText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  viewProductButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  viewProductButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.white,
  },
});

export default ProductCard;