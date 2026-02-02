import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { addToCartApi, getProductById } from "./api/secure.api";
import ColorCodeModal from "./components/ColorCodeModal";
import Colors from "./themes/colors";

const { width } = Dimensions.get("window");

const ProductDetailScreen = () => {
  const { productId, productName, brandName } = useLocalSearchParams();
  const router = useRouter();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(0);
  const [showColorModal, setShowColorModal] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [showColorChangeConfirm, setShowColorChangeConfirm] = useState(false);
  const [selectedColor, setSelectedColor] = useState("");

  useEffect(() => {
    fetchProductDetails();
  }, [productId]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const response = await getProductById(productId);
      console.log("Product API Response:", response.data);
      
      if (response.data && response.data.success && response.data.data) {
        const productData = response.data.data;
        
        // Format the product data with all fields from API
        const formattedProduct = {
          id: productData.id.toString(),
          name: productName || productData.name || "Unnamed Product",
          description: productData.description || "No description available",
          price: productData.price ? `₹${productData.price.toFixed(2)}` : "₹0.00",
          numericPrice: productData.price || 0,
          image: productData.imageUrl 
            ? `https://api.adanapaints.com/uploads/brands/${productData.imageUrl}`
            : "https://cdn-icons-png.flaticon.com/512/2933/2933914.png",
          requiresColor: !productData.isTool,
          active: productData.active || false,
          stock: productData.stock || 0,
          maxQuantity: productData.maxQuantity || 10,
          minQuantity: productData.minQuantity || 1,
          discount: productData.discount || 0,
          brand: brandName || "Brand",
          category: productData.categoryName || "Category",
          subCategory: productData.subCategoryName || "Sub Category",
          cartQuantity: productData.cartQuantity || 0,
          colorCode: productData.colorCode || null,
          inCart: productData.inCart || false,
        };
        
        console.log("Formatted Product:", formattedProduct);
        setProduct(formattedProduct);
        
        // Set quantity from API response
        setQuantity(formattedProduct.cartQuantity || 0);
      }
    } catch (error) {
      console.error("Error fetching product details:", error);
      Alert.alert("Error", "Failed to load product details");
    } finally {
      setLoading(false);
    }
  };

  // Calculate if product is in stock based on active status and stock
  const isProductInStock = () => {
    if (!product) return false;
    return product.active && product.stock > 0;
  };

  const handleAddToCart = async () => {
    if (!product) return;

    // Check if product is active and in stock
    if (!isProductInStock()) {
      Alert.alert("Out of Stock", "This product is currently not available for purchase.");
      return;
    }

    // If product requires color, show color modal
    if (product.requiresColor) {
      setShowColorModal(true);
    } else {
      await addToCart();
    }
  };

  const addToCart = async (color = null) => {
    try {
      setAddingToCart(true);
      
      // Add minimum quantity
      const newQuantity = product.minQuantity || 1;
      
      const cartData = {
        productId: Number(product.id),
        quantity: newQuantity,
        color: color,
      };
      
      console.log("Adding to cart with data:", cartData);
      
      const response = await addToCartApi(cartData);
      console.log("Add to cart response:", response.data);
      
      if (response.data && response.data.success) {
        // Update local quantity
        setQuantity(newQuantity);
        
        // Refresh product details to get updated cart count from API
        await fetchProductDetails();
        
        Alert.alert("Added to Cart", "Item added to cart successfully!");
      } else {
        Alert.alert("Error", response.data?.message || "Failed to add item to cart");
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to add item to cart. Please try again."
      );
    } finally {
      setAddingToCart(false);
      setShowColorModal(false);
      setShowColorChangeConfirm(false);
    }
  };

  const handleRemoveFromCart = async () => {
    try {
      setAddingToCart(true);
      
      const cartData = {
        productId: Number(product.id),
        quantity: 0,
        color: product.colorCode || null,
      };
      
      console.log("Removing from cart with data:", cartData);
      
      const response = await addToCartApi(cartData);
      console.log("Remove from cart response:", response.data);
      
      if (response.data && response.data.success) {
        // Update local quantity
        setQuantity(0);
        
        // Refresh product details
        await fetchProductDetails();
        
        Alert.alert("Removed", "Item removed from cart");
      } else {
        Alert.alert("Error", response.data?.message || "Failed to remove item");
      }
    } catch (error) {
      console.error("Remove from cart error:", error);
      Alert.alert("Error", error.response?.data?.message || "Failed to remove item from cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleColorSelect = (data) => {
    // If product already has a color and it's different, show confirmation
    if (product.colorCode && product.colorCode !== data.color && quantity > 0) {
      setSelectedColor(data);
      setShowColorChangeConfirm(true);
    } else {
      // Otherwise add directly
      addToCartWithColor(data);
    }
  };

  const confirmColorChange = () => {
    addToCartWithColor(selectedColor);
    setShowColorChangeConfirm(false);
  };

  const addToCartWithColor = async (data) => {
    try {
      setAddingToCart(true);
      
      const cartData = {
        productId: Number(product.id),
        quantity: data.quantity,
        color: data.color,
        size: data.size,
        unit: data.unit,
      };
      
      console.log("Add to cart with color:", cartData);
      
      const response = await addToCartApi(cartData);
      console.log("Add to cart with color response:", response.data);
      
      if (response.data && response.data.success) {
        // Update local quantity
        setQuantity(cartData.quantity);
        
        // Refresh product details
        await fetchProductDetails();
        
        Alert.alert("Added to Cart", product.colorCode 
          ? "Color updated successfully" 
          : "Item added to cart with selected color"
        );
      } else {
        Alert.alert("Error", response.data?.message || "Failed to add item to cart");
      }
    } catch (error) {
      console.error("Add to cart with color error:", error);
      Alert.alert("Error", error.response?.data?.message || "Failed to add item to cart");
    } finally {
      setAddingToCart(false);
      setShowColorModal(false);
    }
  };

  const navigateToCart = () => {
    router.push("/cart");
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading product details...</Text>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color={Colors.error} />
        <Text style={styles.errorTitle}>Product Not Found</Text>
        <Text style={styles.errorText}>The product you're looking for doesn't exist.</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isInStock = isProductInStock();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Details</Text>
        
        {/* Cart Icon */}
        <TouchableOpacity 
          style={styles.cartIconButton}
          onPress={navigateToCart}
        >
          <Ionicons name="cart-outline" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: product.image }} 
            style={styles.productImage}
            resizeMode="contain"
          />
          {/* Stock Status Badge */}
          {!isInStock && (
            <View style={styles.outOfStockBadge}>
              <Text style={styles.outOfStockText}>Out of Stock</Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.infoContainer}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{product.category}</Text>
          </View>
          
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productBrand}>{product.brand}</Text>
          
          {/* Price and Discount */}
          <View style={styles.priceContainer}>
            <View>
              <Text style={styles.price}>{product.price}</Text>
              {product.discount > 0 && (
                <View style={styles.discountContainer}>
                  <Text style={styles.originalPrice}>
                    ₹{(product.numericPrice * 100 / (100 - product.discount)).toFixed(2)}
                  </Text>
                  <Text style={styles.discountText}>{product.discount}% OFF</Text>
                </View>
              )}
            </View>
            
            {/* Stock Status */}
            <View style={styles.stockContainer}>
              <Text style={[styles.stockText, !isInStock && styles.outOfStock]}>
                {isInStock ? "In Stock" : "Out of Stock"}
              </Text>
            </View>
          </View>

          {/* Quantity Limits Info */}
          {isInStock && (
            <View style={styles.quantityInfoContainer}>
              <View style={styles.quantityInfoItem}>
                <Ionicons name="information-circle-outline" size={16} color={Colors.primary} />
                <Text style={styles.quantityInfoText}>
                  Minimum order: {product.minQuantity}
                </Text>
              </View>
            </View>
          )}

          {/* Product Description */}
          <View style={styles.descriptionContainer}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descriptionText}>{product.description}</Text>
          </View>

          {/* Cart Status */}
          {quantity > 0 && (
            <View style={styles.cartStatusContainer}>
              <Text style={styles.sectionTitle}>In Your Cart</Text>
              <View style={styles.cartStatus}>
                <View style={styles.addedToCartBadge}>
                  <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                  <Text style={styles.addedToCartText}>Added to Cart</Text>
                </View>
                
                {product.colorCode && (
                  <View style={styles.colorIndicator}>
                    <View 
                      style={[styles.colorDot, { backgroundColor: product.colorCode }]} 
                    />
                    <Text style={styles.colorText}>{product.colorCode}</Text>
                  </View>
                )}
              </View>
              
              {/* Edit Options */}
              <View style={styles.editOptions}>
                {product.requiresColor && (
                  <TouchableOpacity 
                    style={styles.editButton}
                    onPress={() => setShowColorModal(true)}
                    disabled={addingToCart}
                  >
                    <Ionicons name="color-palette" size={16} color={Colors.primary} />
                    <Text style={styles.editButtonText}>
                      {product.colorCode ? "Change Color" : "Add Color"}
                    </Text>
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity 
                  style={[styles.editButton, styles.removeButton]}
                  onPress={handleRemoveFromCart}
                  disabled={addingToCart}
                >
                  {addingToCart ? (
                    <ActivityIndicator size="small" color={Colors.error} />
                  ) : (
                    <>
                      <Ionicons name="trash-outline" size={16} color={Colors.error} />
                      <Text style={[styles.editButtonText, styles.removeButtonText]}>
                        Remove
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        {quantity > 0 ? (
          <View style={styles.inCartControls}>
            <View style={styles.addedStatus}>
              <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
              <Text style={styles.addedStatusText}>Added to Cart</Text>
            </View>
            
            {/* View Cart Button */}
            <TouchableOpacity 
              style={styles.viewCartButton}
              onPress={navigateToCart}
            >
              <Text style={styles.viewCartButtonText}>View Cart</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity 
            style={[styles.addButton, !isInStock && styles.disabledButton]}
            onPress={handleAddToCart}
            disabled={addingToCart || !isInStock}
          >
            {addingToCart ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <>
                <Ionicons name="cart-outline" size={20} color={Colors.white} />
                <Text style={styles.addButtonText}>
                  {isInStock 
                    ? (product.requiresColor ? "Select Color" : "Add to Cart") 
                    : "Out of Stock"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Color Selection Modal */}
      <ColorCodeModal 
        showColorModal={showColorModal}
        setShowColorModal={setShowColorModal}
        selectedProduct={product}
        onColorSelect={handleColorSelect}
        addingToCart={addingToCart}
        existingColor={product.colorCode}
      />

      {/* Color Change Confirmation Modal */}
      <Modal
        visible={showColorChangeConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowColorChangeConfirm(false)}
      >
        <View style={styles.confirmModalOverlay}>
          <View style={styles.confirmModalContainer}>
            <Text style={styles.confirmModalTitle}>Change Color?</Text>
            
            <Text style={styles.confirmModalText}>
              You are changing the color from{" "}
              <Text style={styles.colorHighlight}>{product.colorCode}</Text> to{" "}
              <Text style={styles.colorHighlight}>{selectedColor}</Text>.
            </Text>

            <View style={styles.colorComparison}>
              <View style={styles.colorComparisonItem}>
                <View style={[styles.colorDotLarge, { backgroundColor: product.colorCode }]} />
                <Text style={styles.colorComparisonText}>Current</Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color={Colors.textMuted} />
              <View style={styles.colorComparisonItem}>
                <View style={[styles.colorDotLarge, { backgroundColor: selectedColor }]} />
                <Text style={styles.colorComparisonText}>New</Text>
              </View>
            </View>

            <View style={styles.confirmModalButtons}>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.cancelConfirmButton]}
                onPress={() => setShowColorChangeConfirm(false)}
              >
                <Text style={styles.cancelConfirmButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.confirmChangeButton]}
                onPress={confirmColorChange}
                disabled={addingToCart}
              >
                {addingToCart ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <Text style={styles.confirmChangeButtonText}>Change Color</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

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
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    padding: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: 20,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 30,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  cartIconButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    width: width,
    height: width * 0.8,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    position: "relative",
  },
  productImage: {
    width: "80%",
    height: "80%",
  },
  outOfStockBadge: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: Colors.error + "90",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  outOfStockText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.white,
  },
  infoContainer: {
    padding: 20,
  },
  categoryBadge: {
    backgroundColor: Colors.primary + "20",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
  },
  productName: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  productBrand: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  priceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  price: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.primary,
  },
  discountContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  originalPrice: {
    fontSize: 16,
    color: Colors.textMuted,
    textDecorationLine: "line-through",
    marginRight: 8,
  },
  discountText: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: "700",
    backgroundColor: Colors.success + "20",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stockContainer: {
    alignItems: "flex-end",
  },
  stockText: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: "600",
    textAlign: "right",
  },
  outOfStock: {
    color: Colors.error,
  },
  quantityInfoContainer: {
    backgroundColor: Colors.primary + "08",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  quantityInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  quantityInfoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  descriptionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textSecondary,
  },
  cartStatusContainer: {
    backgroundColor: Colors.primary + "10",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  cartStatus: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  addedToCartBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.success + "20",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  addedToCartText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.success,
  },
  colorIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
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
  colorText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  editOptions: {
    flexDirection: "row",
    gap: 12,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  editButtonText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  removeButton: {
    borderColor: Colors.error + "50",
    backgroundColor: Colors.error + "10",
  },
  removeButtonText: {
    color: Colors.error,
  },
  actionBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  addButton: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 12,
  },
  disabledButton: {
    backgroundColor: Colors.disabled,
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.white,
    marginLeft: 10,
  },
  inCartControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  addedStatus: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.success + "15",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  addedStatusText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.success,
  },
  viewCartButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  viewCartButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
  // Confirmation Modal Styles
  confirmModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  confirmModalContainer: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 24,
    width: "90%",
    maxWidth: 400,
  },
  confirmModalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 16,
    textAlign: "center",
  },
  confirmModalText: {
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: 12,
    textAlign: "center",
  },
  colorHighlight: {
    fontWeight: "700",
    color: Colors.primary,
  },
  colorComparison: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    gap: 20,
  },
  colorComparisonItem: {
    alignItems: "center",
  },
  colorDotLarge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  colorComparisonText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  confirmModalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  confirmModalButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  cancelConfirmButton: {
    backgroundColor: Colors.lightGray,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelConfirmButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  confirmChangeButton: {
    backgroundColor: Colors.primary,
  },
  confirmChangeButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
});

export default ProductDetailScreen;