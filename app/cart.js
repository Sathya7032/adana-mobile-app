import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  addAddressForCustomerApi,
  clearCartApi,
  getCartApi,
  getProfileApi,
  getUsersApi,
  placeorderApi,
  placeOrderForCustomerApi,
  removeCartItemApi,
  updateCartItemApi,
} from "./api/secure.api";
import Colors from "./themes/colors";

const Cart = () => {
  const router = useRouter();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingItem, setUpdatingItem] = useState(null);
  const [clearingCart, setClearingCart] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [cartTotal, setCartTotal] = useState(0);
  const [userRole, setUserRole] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [addressForm, setAddressForm] = useState({
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    isDefault: true,
  });
  const [fetchingCustomers, setFetchingCustomers] = useState(false);
  const [addingAddress, setAddingAddress] = useState(false);

  // Fetch cart data on component mount
  useEffect(() => {
    fetchCartData();
    fetchUserRole();
  }, []);

  const fetchUserRole = async () => {
    try {
      const response = await getProfileApi();
      if (response.data && response.data.success) {
        setUserRole(response.data.data.role);
      }
    } catch (error) {
      console.error("Error fetching user role:", error);
    }
  };

  const fetchCartData = async () => {
    try {
      setLoading(true);
      const response = await getCartApi();
      console.log("Cart API Response:", response.data);

      if (response.data && response.data.success) {
        const data = response.data.data;
        const itemsData = data?.items || [];
        const totalAmount = data?.totalAmount || 0;

        // Transform backend data to match frontend format
        const items = itemsData.map((item) => {
          return {
            id: item.id?.toString(),
            cartItemId: item.id,
            productId: item.productId,
            name: item.productName || "Product",
            brand: extractBrand(item.productName),
            size: extractSize(item.productName),
            price: item.price ? formatPrice(item.price) : "₹0",
            numericPrice: item.price || 0,
            category: extractCategory(item.productName),
            colorCode: item.colorCode ? `#${item.colorCode}` : null,
            qty: item.quantity || 1,
            image: item.imageUrl
              ? `https://api.adanapaints.com/uploads/brands/${item.imageUrl}`
              : "https://cdn-icons-png.flaticon.com/512/2933/2933914.png",
            requiresColor: false,
            itemTotal: item.total || 0,
          };
        });

        console.log("Transformed cart items:", items);
        setCartItems(items);
        setCartTotal(totalAmount);
      } else {
        setCartItems([]);
        setCartTotal(0);
        Alert.alert("Error", response.data?.message || "Failed to load cart");
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
      setCartItems([]);
      setCartTotal(0);

      if (error.response?.status === 404) {
        // Cart doesn't exist yet - this is normal for new users
        console.log("Cart not found - this is normal for new users");
      } else if (error.response?.status === 401) {
        Alert.alert("Login Required", "Please login to view your cart");
      } else {
        Alert.alert("Error", "Failed to load cart. Please try again.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchCartData();
  };

  // Helper function to extract brand from product name
  const extractBrand = (productName) => {
    if (!productName) return "Brand";
    const brandMatch = productName.match(
      /^(Asian Paint|Berger|Dulux|Nippon|Indigo|Tractor)/i
    );
    return brandMatch ? brandMatch[0] : "Paint Brand";
  };

  // Helper function to extract size from product name
  const extractSize = (productName) => {
    if (!productName) return "Standard";

    // Try to extract size from product name
    const sizeMatch = productName.match(
      /(\d+(\.\d+)?)\s*(LTR?|L|ml|ML|KG|kg|inch|IN|cm|CM|GAL|gal|ltr|Liter|liter)/i
    );

    if (sizeMatch) {
      return `${sizeMatch[1]}${sizeMatch[3].toUpperCase()}`;
    }

    // For paint products, check for common sizes
    if (
      productName.toLowerCase().includes("liter") ||
      productName.toLowerCase().includes("litre")
    ) {
      const literMatch = productName.match(/(\d+(\.\d+)?)/);
      if (literMatch) {
        return `${literMatch[1]}L`;
      }
    }

    return "Standard";
  };

  // Helper function to extract category from product name
  const extractCategory = (productName) => {
    if (!productName) return "Paint";
    const name = productName.toLowerCase();
    if (name.includes("exterior")) return "Exterior Paint";
    if (name.includes("interior")) return "Interior Paint";
    if (name.includes("weatherproof") || name.includes("weather proof"))
      return "Weatherproof Paint";
    if (name.includes("emulsion")) return "Emulsion Paint";
    if (name.includes("enamel")) return "Enamel Paint";
    if (name.includes("sparc")) return "Sparc Paint";
    return "Paint";
  };

  const formatPrice = (price) => {
    return `₹${price.toLocaleString("en-IN")}`;
  };

  const updateQty = async (item, type) => {
    try {
      setUpdatingItem(item.id);

      const quantityChange = type === "inc" ? 1 : -1;

      // Prepare request body according to your backend API DTO
      const updateRequest = {
        cartItemId: item.cartItemId,
        quantityChange: quantityChange,
      };

      console.log("Updating cart item:", updateRequest);
      const response = await updateCartItemApi(updateRequest);

      if (response.data && response.data.success) {
        // Fetch updated cart data
        await fetchCartData();
      } else {
        Alert.alert(
          "Error",
          response.data?.message || "Failed to update quantity"
        );
      }
    } catch (error) {
      console.error("Error updating quantity:", error);
      
      // Check for specific backend validation errors
      const errorMessage = error.response?.data?.message || "";
      
      if (errorMessage.includes("Tool quantity can only be")) {
        Alert.alert(
          "Invalid Operation",
          "Tool quantity can only be increased or decreased by 1"
        );
      } else if (errorMessage.includes("Quantity must be positive")) {
        // This happens when trying to set negative quantity for non-tools
        // For decrease operation when quantity is already 1, we should remove the item
        if (item.qty === 1) {
          // Remove the item since quantity would become 0
          await removeItem(item);
        }
      } else {
        Alert.alert(
          "Error",
          errorMessage || "Failed to update quantity"
        );
      }
    } finally {
      setUpdatingItem(null);
    }
  };

  const removeItem = async (item) => {
    Alert.alert(
      "Remove Item",
      "Are you sure you want to remove this item from cart?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              setUpdatingItem(item.id);

              console.log("Removing cart item:", item.cartItemId);
              
              // Try using removeCartItemApi first if available
              if (removeCartItemApi) {
                const response = await removeCartItemApi(item.cartItemId);
                
                if (response.data && response.data.success) {
                  // Fetch updated cart data
                  await fetchCartData();
                  return;
                }
              }
              
              // Fallback: Use updateCartItemApi to set quantity to 0
              // For tools, we need to send multiple -1 requests
              // For non-tools, we need to set absolute quantity to 0
              
              // Try setting quantityChange to -item.qty
              const updateRequest = {
                cartItemId: item.cartItemId,
                quantityChange: -item.qty,
              };
              
              console.log("Trying to remove via update:", updateRequest);
              const updateResponse = await updateCartItemApi(updateRequest);
              
              if (updateResponse.data && updateResponse.data.success) {
                // Fetch updated cart data
                await fetchCartData();
              } else {
                Alert.alert(
                  "Error",
                  updateResponse.data?.message || "Failed to remove item"
                );
              }
            } catch (error) {
              console.error("Error removing item:", error);
              
              // If the above fails due to validation, try decreasing one by one
              try {
                // For tools, we might need to decrease one by one
                // Let's try to remove by setting quantity to 0 directly
                const forceRemoveRequest = {
                  cartItemId: item.cartItemId,
                  quantityChange: 0, // Try setting absolute quantity to 0
                };
                
                const forceResponse = await updateCartItemApi(forceRemoveRequest);
                
                if (forceResponse.data && forceResponse.data.success) {
                  await fetchCartData();
                } else {
                  Alert.alert(
                    "Alert",
                    "Could not remove item. Please try again."
                  );
                }
              } catch (fallbackError) {
                Alert.alert(
                  "Alert",
                  fallbackError.response?.data?.message || "Failed to remove item"
                );
              }
            } finally {
              setUpdatingItem(null);
            }
          },
        },
      ]
    );
  };

  const clearCart = () => {
    if (cartItems.length === 0) return;

    Alert.alert(
      "Clear Cart",
      "Are you sure you want to remove all items from cart?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            try {
              setClearingCart(true);
              const response = await clearCartApi();

              if (response.data && response.data.success) {
                setCartItems([]);
                setCartTotal(0);
                Alert.alert("Success", "Cart cleared successfully");
              } else {
                Alert.alert(
                  "Error",
                  response.data?.message || "Failed to clear cart"
                );
              }
            } catch (error) {
              console.error("Error clearing cart:", error);
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to clear cart"
              );
            } finally {
              setClearingCart(false);
            }
          },
        },
      ]
    );
  };

  // Place Order Function
  const placeOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert(
        "Empty Cart",
        "Your cart is empty. Add items to place an order."
      );
      return;
    }

    try {
      setPlacingOrder(true);

      const response = await placeorderApi();

      const { success, message } = response.data;

      // ✅ SUCCESS
      if (success) {
        Alert.alert(
          "Order Placed Successfully",
          "Your order has been placed successfully!",
          [
            {
              text: "View Orders",
              onPress: () => {
                setCartItems([]);
                setCartTotal(0);
                router.push("/orders");
              },
            },
          ]
        );
        return;
      }

      // ❌ BUSINESS ERROR (API returned success=false)
      if (message === "Default address not found") {
        Alert.alert(
          "Address Required",
          "Please add a default address to place an order.",
          [
            {
              text: "Add Address",
              onPress: () => router.push("/AddressScreen"),
            },
            {
              text: "Cancel",
              style: "cancel",
            },
          ]
        );
        return;
      }

      // ❌ OTHER BUSINESS ERRORS
      Alert.alert("Alert", message || "Failed to place order");
    } catch (error) {
      // 🚨 REAL HTTP ERRORS (401, 403, 500)
      console.error("Error placing order:", error);

      Alert.alert(
        "Alert",
        error.response?.data?.message ||
          "Failed to place order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const placeOrderForCustomer = async (customerId) => {
    try {
      setPlacingOrder(true);
      const response = await placeOrderForCustomerApi(customerId);

      const { success, message } = response.data;

      if (success) {
        Alert.alert(
          "Order Placed Successfully",
          "Order has been placed for the customer!",
          [
            {
              text: "OK",
              onPress: () => {
                setCartItems([]);
                setCartTotal(0);
                setShowCustomerModal(false);
                setSelectedCustomer(null);
              },
            },
          ]
        );
        return;
      }

      if (message === "Default address not found for customer") {
        // Navigate to new address screen
        router.push({
          pathname: "/AddCustomerAddressScreen",
          params: { customerId: customerId, customerName: selectedCustomer?.fullName }
        });
        return;
      }

      Alert.alert("Alert", message || "Failed to place order");
    } catch (error) {
      console.error("Error placing order for customer:", error);
      Alert.alert(
        "Alert",
        error.response?.data?.message || "Failed to place order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const addAddressForCustomer = async () => {
    if (!selectedCustomer) return;

    try {
      setAddingAddress(true);
      const response = await addAddressForCustomerApi(selectedCustomer.id, addressForm);

      if (response.data && response.data.success) {
        Alert.alert("Success", "Address added successfully");
        setShowCustomerModal(false);
        setAddressForm({
          line1: "",
          line2: "",
          city: "",
          state: "",
          postalCode: "",
          country: "India",
          isDefault: true,
        });
        // Now place the order
        await placeOrderForCustomer(selectedCustomer.id);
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

  const fetchCustomers = async () => {
    try {
      setFetchingCustomers(true);
      const response = await getUsersApi("CUSTOMER");
      if (response.data && response.data.success) {
        setCustomers(response.data.data || []);
      } else {
        Alert.alert("Error", "Failed to fetch customers");
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
      Alert.alert("Error", "Failed to fetch customers");
    } finally {
      setFetchingCustomers(false);
    }
  };

  const handlePlaceOrderForCustomer = () => {
    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Your cart is empty. Add items to place an order.");
      return;
    }
    fetchCustomers();
    setShowCustomerModal(true);
  };

  const handleCheckout = () => {
    Alert.alert(
      "Confirm Order",
      `Are you sure you want to place this order for ${formatCurrency(
        getTotalAmount()
      )}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Place Order",
          style: "default",
          onPress: placeOrder,
        },
      ]
    );
  };

  const getTotalItems = () => {
    return cartItems.reduce((sum, item) => sum + item.qty, 0);
  };

  const getSubtotal = () => {
    // Use cart total from API or calculate from items
    return cartTotal > 0 ? cartTotal : cartItems.reduce((sum, item) => {
      return sum + item.numericPrice * item.qty;
    }, 0);
  };

  const getTotalAmount = () => {
    return getSubtotal();
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.categoryBadge}>{item.category}</Text>
        {item.colorCode && (
          <View style={styles.colorCodeContainer}>
            <Ionicons name="color-palette" size={12} color={Colors.white} />
            <Text style={styles.colorCode}>{item.colorCode}</Text>
          </View>
        )}
      </View>

      <View style={styles.cardContent}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.image} />
          {updatingItem === item.id && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="small" color={Colors.white} />
            </View>
          )}
        </View>

        <View style={styles.itemInfo}>
          <View style={styles.itemHeader}>
            <Text style={styles.name} numberOfLines={2}>
              {item.name}
            </Text>
            <TouchableOpacity
              onPress={() => removeItem(item)}
              disabled={updatingItem === item.id}
            >
              <Ionicons name="close-circle" size={20} color={Colors.error} />
            </TouchableOpacity>
          </View>

          <Text style={styles.brand}>{item.brand}</Text>

          <View style={styles.details}>
            <View style={styles.detailItem}>
              <Ionicons
                name="cube-outline"
                size={14}
                color={Colors.textMuted}
              />
              <Text style={styles.detailText}>{item.size}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons
                name="pricetag-outline"
                size={14}
                color={Colors.textMuted}
              />
              <Text style={styles.detailText}>{item.price}</Text>
            </View>
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.qtyContainer}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQty(item, "dec")}
                disabled={updatingItem === item.id}
              >
                {updatingItem === item.id ? (
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : (
                  <Ionicons name="remove" size={16} color={Colors.primary} />
                )}
              </TouchableOpacity>

              <View style={styles.qtyDisplay}>
                <Text style={styles.qtyValue}>{item.qty}</Text>
              </View>

              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQty(item, "inc")}
                disabled={updatingItem === item.id}
              >
                {updatingItem === item.id ? (
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : (
                  <Ionicons name="add" size={16} color={Colors.primary} />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.itemTotal}>
              {formatCurrency(item.numericPrice * item.qty)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const LoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.loadingText}>Loading your cart...</Text>
    </View>
  );

  const EmptyCart = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="cart-outline" size={80} color={Colors.border} />
      </View>
      <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
      <Text style={styles.emptyText}>Add some products to get started</Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => router.push("/(tabs)")}
      >
        <Text style={styles.emptyButtonText}>Browse Products</Text>
      </TouchableOpacity>
    </View>
  );

  const OrderSummary = () => (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Order Summary</Text>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Subtotal</Text>
        <Text style={styles.summaryValue}>{formatCurrency(getSubtotal())}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.totalRow}>
        <View>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalItems}>{getTotalItems()} items</Text>
        </View>
        <Text style={styles.totalAmount}>
          {formatCurrency(getTotalAmount())}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return <LoadingState />;
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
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
        <Text style={styles.headerTitle}>Cart</Text>
        <TouchableOpacity
          onPress={clearCart}
          disabled={cartItems.length === 0 || clearingCart}
        >
          {clearingCart ? (
            <ActivityIndicator size="small" color={Colors.error} />
          ) : (
            <Text style={styles.clearText}>Clear</Text>
          )}
        </TouchableOpacity>
      </View>
      {cartItems.length === 0 ? (
        <EmptyCart />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        >
          {/* Cart Items */}
          <View style={styles.itemsSection}>
            {cartItems.map((item) => (
              <View key={`cart-item-${item.id}`} style={styles.itemWrapper}>
                {renderItem({ item })}
              </View>
            ))}
          </View>

          {/* Order Summary */}
          <OrderSummary />

          {/* Spacer for bottom button */}
          <View style={styles.bottomSpacer} />
        </ScrollView>
      )}
      {/* Checkout Button */}
      {cartItems.length > 0 && (
        <View style={styles.footer}>
          <SafeAreaView edges={["bottom"]} style={styles.footerSafeArea}>
            <View style={styles.footerContent}>
              <View style={styles.footerLeft}>
                <Text style={styles.footerTotalLabel}>Total</Text>
                <Text style={styles.footerTotal}>
                  {formatCurrency(getTotalAmount())}
                </Text>
              </View>

              <View style={styles.footerButtons}>
                <TouchableOpacity
                  style={styles.checkoutBtn}
                  onPress={handleCheckout}
                  disabled={placingOrder}
                >
                  {placingOrder ? (
                    <ActivityIndicator size="small" color={Colors.white} />
                  ) : (
                    <>
                      <Text style={styles.checkoutText}>Place Order</Text>
                      <Ionicons
                        name="arrow-forward"
                        size={20}
                        color={Colors.white}
                      />
                    </>
                  )}
                </TouchableOpacity>

                {(userRole === "ADMIN" || userRole === "SALES_AGENT") && (
                  <TouchableOpacity
                    style={styles.customerOrderBtn}
                    onPress={handlePlaceOrderForCustomer}
                    disabled={placingOrder}
                  >
                    <Text style={styles.customerOrderText}>Order for Customer</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </SafeAreaView>
        </View>
      )}

      {/* Customer Selection Modal */}
      <Modal
        visible={showCustomerModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCustomerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Customer</Text>
            {fetchingCustomers ? (
              <ActivityIndicator size="large" color={Colors.primary} />
            ) : (
              <FlatList
                data={customers}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.customerItem}
                    onPress={() => {
                      setSelectedCustomer(item);
                      setShowCustomerModal(false);
                      placeOrderForCustomer(item.id);
                    }}
                  >
                    <Text style={styles.customerName}>{item.fullName}</Text>
                    <Text style={styles.customerEmail}>{item.email}</Text>
                  </TouchableOpacity>
                )}
              />
            )}
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setShowCustomerModal(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Address Addition Modal - REMOVED */}
    </SafeAreaView>
  );
};

export default Cart;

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
    marginBottom: 20,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  clearText: {
    fontSize: 14,
    color: Colors.error,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  itemsSection: {
    marginBottom: 20,
  },
  itemWrapper: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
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
    marginBottom: 12,
  },
  categoryBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.primary,
    backgroundColor: "rgba(30, 64, 175, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  colorCodeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  colorCode: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.white,
  },
  cardContent: {
    flexDirection: "row",
  },
  imageContainer: {
    marginRight: 16,
    position: "relative",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  itemInfo: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 12,
    lineHeight: 22,
  },
  brand: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 8,
    fontWeight: "500",
  },
  details: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  qtyContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(30, 64, 175, 0.08)",
    borderRadius: 20,
    padding: 4,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  qtyDisplay: {
    minWidth: 40,
    alignItems: "center",
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },
  itemTotal: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: "600",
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
    fontSize: 24,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 22,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  totalItems: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.primary,
  },
  infoCard: {
    backgroundColor: "rgba(30, 64, 175, 0.05)",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(30, 64, 175, 0.1)",
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },
  infoContent: {
    gap: 6,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 100,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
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
  footerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLeft: {
    flexDirection: "column",
  },
  footerTotalLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  footerTotal: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  checkoutBtn: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  checkoutText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
  footerButtons: {
    flexDirection: "column",
    gap: 8,
  },
  customerOrderBtn: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  customerOrderText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    width: "90%",
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 20,
    textAlign: "center",
  },
  customerItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  customerName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  customerEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
  },
  modalBtn: {
    backgroundColor: Colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  modalBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.white,
  },
  modalCloseBtn: {
    alignItems: "center",
    padding: 10,
  },
  modalCloseText: {
    fontSize: 16,
    color: Colors.error,
    fontWeight: "600",
  },
});