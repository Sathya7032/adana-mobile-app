import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../themes/colors";
import { Ionicons } from "@expo/vector-icons";
import { getOrdersApi } from "../api/secure.api";
import { router } from "expo-router";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch orders data on component mount
  useEffect(() => {
    fetchOrdersData();
  }, []);

  const fetchOrdersData = async () => {
    try {
      setLoading(true);
      const response = await getOrdersApi();
      console.log("Orders API Response:", response.data);

      if (response.data && response.data.success) {
        const ordersData = response.data.data || [];

        // Transform backend data to match frontend format
        const transformedOrders = ordersData.map((order, index) => {
          // Transform items from backend to frontend format
          const items = order.items.map((item) => {
            return {
              id: item.productId?.toString(),
              name: item.productName || "Product",
              category: extractCategory(item.productName),
              size: extractSize(item.productName),
              price: item.price ? formatPrice(item.price) : "₹0",
              numericPrice: item.price || 0,
              qty: item.quantity || 1,
              image: item.productImage
                ? `https://api.adanapaints.com/uploads/brands/${item.productImage}`
                : "https://cdn-icons-png.flaticon.com/512/2933/2933914.png",
              itemTotal: item.total || 0,
            };
          });

          return {
            id: order.orderId?.toString() || (index + 1).toString(),
            orderNumber: order.orderNumber || `ORD-${order.orderId}`,
            date: formatDate(order.orderedAt),
            items: items,
            status: mapBackendToFrontendStatus(order.orderStatus),
            totalAmount: formatCurrency(
              order.finalAmount || order.totalAmount || 0
            ),
            numericTotalAmount: order.finalAmount || order.totalAmount || 0,
            paymentStatus: order.paymentStatus,
            deliveryDate: getEstimatedDeliveryDate(
              order.orderedAt,
              order.orderStatus
            ),
          };
        });

        console.log("Transformed orders:", transformedOrders);
        setOrders(transformedOrders);
      } else {
        setOrders([]);
        console.log("No orders found or API error");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrdersData();
  };

  // Helper function to map backend status to frontend status
  const mapBackendToFrontendStatus = (backendStatus) => {
    if (!backendStatus) return "Processing";

    const statusMap = {
      CREATED: "Processing",
      CONFIRMED: "Processing",
      PROCESSING: "Processing",
      SHIPPED: "In Transit",
      DELIVERED: "Delivered",
      CANCELLED: "Cancelled",
    };

    return statusMap[backendStatus] || "Processing";
  };

  // Helper function to extract category from product name
  const extractCategory = (productName) => {
    if (!productName) return "Paint";
    const name = productName.toLowerCase();
    if (name.includes("brush") || name.includes("roller")) return "Tool";
    if (name.includes("tape") || name.includes("masking")) return "Accessory";
    if (name.includes("exterior")) return "Exterior Paint";
    if (name.includes("interior")) return "Interior Paint";
    return "Paint";
  };

  // Helper function to extract size from product name
  const extractSize = (productName) => {
    if (!productName) return "Standard";

    const sizeMatch = productName.match(
      /(\d+(\.\d+)?)\s*(LTR?|L|ml|ML|KG|kg|ltr|Liter|liter)/i
    );

    if (sizeMatch) {
      return `${sizeMatch[1]}${sizeMatch[3].toUpperCase()}`;
    }

    return "Standard";
  };

  // Helper function to format date
  const formatDate = (dateString) => {
    if (!dateString) return "Date not available";

    try {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, "0");
      const month = date.toLocaleString("default", { month: "short" });
      const year = date.getFullYear();
      return `${day} ${month} ${year}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Invalid date";
    }
  };

  // Helper function to get estimated delivery date
  const getEstimatedDeliveryDate = (orderedAt, status) => {
    if (!orderedAt) return "TBD";

    try {
      const orderDate = new Date(orderedAt);

      if (status === "DELIVERED") {
        const deliveredDate = new Date(orderDate);
        deliveredDate.setDate(deliveredDate.getDate() + 3);
        return formatDate(deliveredDate.toISOString());
      }

      const estimatedDate = new Date(orderDate);
      estimatedDate.setDate(estimatedDate.getDate() + 3);
      return formatDate(estimatedDate.toISOString());
    } catch (error) {
      return "TBD";
    }
  };

  const formatPrice = (price) => {
    return `₹${price.toLocaleString("en-IN")}`;
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Delivered":
        return { icon: "checkmark-circle", color: Colors.success };
      case "In Transit":
        return { icon: "car", color: Colors.warning };
      case "Processing":
        return { icon: "time", color: Colors.info };
      case "Cancelled":
        return { icon: "close-circle", color: Colors.error };
      default:
        return { icon: "ellipse", color: Colors.textMuted };
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "Delivered":
        return { bg: "#DCFCE7", text: "#166534" };
      case "In Transit":
        return { bg: "#FEF3C7", text: "#92400E" };
      case "Processing":
        return { bg: "#DBEAFE", text: "#1E40AF" };
      case "Cancelled":
        return { bg: "#FEE2E2", text: "#991B1B" };
      default:
        return { bg: Colors.lightGray, text: Colors.textSecondary };
    }
  };

  const OrderCard = ({ order }) => {
    const statusIcon = getStatusIcon(order.status);
    const statusColor = getStatusBadgeColor(order.status);

    return (
      <View style={styles.orderCard}>
        
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderNumber}>{order.orderNumber}</Text>
            <Text style={styles.orderDate}>{order.date}</Text>
          </View>
          <View
            style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}
          >
            <Ionicons
              name={statusIcon.icon}
              size={14}
              color={statusColor.text}
            />
            <Text style={[styles.statusText, { color: statusColor.text }]}>
              {order.status}
            </Text>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.itemsContainer}>
          {order.items.map((item, index) => (
            <View
              key={`${order.id}-${item.id}-${index}`}
              style={styles.itemRow}
            >
              <Image source={{ uri: item.image }} style={styles.itemImage} />
              <View style={styles.itemDetails}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={styles.itemCategory}>
                  {item.category} • {item.size}
                </Text>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.itemPrice}>{item.price}</Text>
                <Text style={styles.itemQty}>Qty: {item.qty}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Order Footer */}
        <View style={styles.orderFooter}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalAmount}>{order.totalAmount}</Text>
        </View>

        {/* Delivery Info */}
        <View style={styles.deliveryInfo}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={Colors.textMuted}
          />
          <Text style={styles.deliveryText}>
            {order.status === "Delivered"
              ? "Delivered on: "
              : "Estimated delivery: "}
            <Text style={styles.deliveryDate}>{order.deliveryDate}</Text>
          </Text>
        </View>
      </View>
    );
  };

  const LoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.loadingText}>Loading your orders...</Text>
    </View>
  );

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="receipt-outline" size={80} color={Colors.border} />
      </View>
      <Text style={styles.emptyTitle}>No Orders Yet</Text>
      <Text style={styles.emptyText}>
        Your paint and tool orders will appear here
      </Text>
    </View>
  );

  if (loading) {
    return <LoadingState />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <View style={styles.headerContainer}>
          {/* Left: Adana Logo and Tagline */}
          <View style={styles.headerLeft}>
            <View style={styles.companyContainer}>
              <Text style={styles.companyName}>Adana</Text>
              <View style={styles.companyTaglineContainer}>
                <Text style={styles.companyTagline}>Color Your Life</Text>
              </View>
            </View>
          </View>

          {/* Right: Cart Icon with Badge */}
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.cartButton}
              onPress={() => router.push("/cart")}
            >
              <Ionicons
                name="cart-outline"
                size={22}
                color={Colors.textPrimary}
              />
            </TouchableOpacity>
          </View>
        </View>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.subtitle}>All your paint orders in one place</Text>
      </View>

      {/* Orders List */}
      {orders.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <OrderCard order={item} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
          ListHeaderComponent={() => (
            <Text style={styles.resultsText}>
              {orders.length} order{orders.length !== 1 ? "s" : ""}
            </Text>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default Orders;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  resultsText: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 16,
    fontWeight: "500",
  },
  orderCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    marginBottom: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  orderDate: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  itemsContainer: {
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: Colors.lightGray,
    marginRight: 12,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  itemCategory: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  itemRight: {
    alignItems: "flex-end",
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  itemQty: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  deliveryInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  deliveryText: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  deliveryDate: {
    fontWeight: "600",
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
    lineHeight: 22,
  },

  //header
  headerContainer: {
    backgroundColor: Colors.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  companyContainer: {
    flexDirection: "column",
  },
  companyName: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  companyTaglineContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  companyTagline: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "500",
    letterSpacing: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  cartButton: {
    padding: 8,
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: Colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  cartBadge: {
    backgroundColor: Colors.primary,
  },
  badgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: "700",
  },
});
