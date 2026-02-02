import React, { useEffect } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Dimensions
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../themes/colors";
import { getProductsBySubcategoryId } from "../api/secure.api";
import ProductCard from "./ProductCard";

const { width } = Dimensions.get("window");

const ProductGrid = ({
  selectedSubCategory,
  products,
  setProducts,
  loadingProducts,
  setLoadingProducts,
  searchQuery,
  brandName
}) => {
  // Fetch products when selected subcategory changes
  useEffect(() => {
    if (selectedSubCategory) {
      fetchProductsBySubcategory();
    } else {
      setProducts([]);
    }
  }, [selectedSubCategory]);

  const fetchProductsBySubcategory = async () => {
    if (!selectedSubCategory) return;
    
    try {
      setLoadingProducts(true);
      
      const response = await getProductsBySubcategoryId(selectedSubCategory.id);
      console.log("Products API Response:", response.data);
      
      if (response.data && response.data.success && response.data.data) {
        const productsData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
        
        const productList = productsData.map(product => {
          // Check if it's a tool (doesn't require color)
          const isTool = product.isTool || false;
          
          // Format price to Indian Rupees
          const price = product.price ? `₹${product.price.toFixed(2)}` : "₹0.00";
          
          // Determine size from description or name
          let size = "Standard";
          const sizeMatch = product.name?.match(/(\d+(\.\d+)?)\s*(LTR?|L|ml|ML|KG|kg)/i);
          if (sizeMatch) {
            size = `${sizeMatch[1]}${sizeMatch[3].toUpperCase()}`;
          }
          
          // Get image URL
          const imageUrl = product.imageUrl 
            ? `https://api.adanapaints.com/uploads/brands/${product.imageUrl}`
            : "https://cdn-icons-png.flaticon.com/512/2933/2933914.png";
          
          const productId = product.id.toString();
          
          return {
            id: productId,
            name: product.name || "Unnamed Product",
            brand: product.brand?.name || brandName || "Brand",
            size: size,
            price: price,
            image: imageUrl,
            requiresColor: !isTool,
            originalProduct: product
          };
        });
        
        console.log("Processed Product List:", productList);
        setProducts(productList);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Error fetching products:", error.message);
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.productsSection}>
      <View style={styles.productsHeader}>
        <Text style={styles.sectionTitle}>
          {selectedSubCategory ? `${selectedSubCategory.name} (${filteredProducts.length})` : "Products"}
        </Text>
        <Text style={styles.productCount}>
          {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {loadingProducts ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      ) : filteredProducts.length > 0 ? (
        <View style={styles.productsGrid}>
          {filteredProducts.map((product) => (
            <View key={product.id} style={styles.productCardWrapper}>
              <ProductCard product={product} />
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={60} color={Colors.border} />
          <Text style={styles.emptyStateTitle}>
            {selectedSubCategory ? "No Products Found" : "Select a Subcategory"}
          </Text>
          <Text style={styles.emptyStateText}>
            {selectedSubCategory 
              ? "Try searching with different keywords"
              : "Choose a subcategory to view products"}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  productsSection: {
    paddingBottom: 100,
  },
  productsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  productCount: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  productCardWrapper: {
    width: (width - 48) / 2,
    marginBottom: 16,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
});

export default ProductGrid;