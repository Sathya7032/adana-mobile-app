import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "./themes/colors";
import { router, useLocalSearchParams } from "expo-router";

// Import components
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import CategoryList from "./components/CategoryList";
import SubcategoryList from "./components/SubcategoryList";
import ProductGrid from "./components/ProductGrid";
import ErrorView from "./components/ErrorView";

// Import API functions
import { getCategoriesByBrandId } from "./api/secure.api";

// Import utilities
import { CATEGORY_COLORS } from "./utils/constants";
import { Ionicons } from "@expo/vector-icons";


const Category = () => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSubcategories, setLoadingSubcategories] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  
  const { brandId, brandName } = useLocalSearchParams();

  // Fetch categories by brand ID when component mounts
  useEffect(() => {
    if (brandId) {
      fetchCategoriesByBrand();
    }
  }, [brandId]);

  const fetchCategoriesByBrand = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await getCategoriesByBrandId(brandId);
      
      if (response.data && response.data.success && response.data.data && response.data.data.length > 0) {
        const categoriesData = response.data.data;
        
        const categoryList = categoriesData.map((category, index) => ({
          id: category.id || category.categoryId || index + 1,
          name: category.name || category.categoryName || `Category ${index + 1}`,
          color: CATEGORY_COLORS[index % CATEGORY_COLORS.length]
        }));
        
        setCategories(categoryList);
        
        if (categoryList.length > 0) {
          setSelectedCategory(categoryList[0]);
        }
      } else if (response.data && response.data.data && response.data.data.length === 0) {
        setError("No categories found for this brand.");
        setCategories([]);
      } else {
        setError("Unexpected data format from server.");
        setCategories([]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error.message);
      setError(`Failed to load categories: ${error.message}`);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  // Loading state for initial categories
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading categories...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error && categories.length === 0) {
    return (
      <ErrorView
        error={error}
        onRetry={fetchCategoriesByBrand}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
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
        <Text style={styles.headerTitle}>Browse Products</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        
        <SearchBar 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <CategoryList 
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />

        <SubcategoryList 
          selectedCategory={selectedCategory}
          selectedSubCategory={selectedSubCategory}
          setSelectedSubCategory={setSelectedSubCategory}
          subcategories={subcategories}
          setSubcategories={setSubcategories}
          loadingSubcategories={loadingSubcategories}
          setLoadingSubcategories={setLoadingSubcategories}
        />

        <ProductGrid 
          selectedSubCategory={selectedSubCategory}
          products={products}
          setProducts={setProducts}
          loadingProducts={loadingProducts}
          setLoadingProducts={setLoadingProducts}
          searchQuery={searchQuery}
          brandName={brandName}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default Category;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  mainScroll: {
    flex: 1,
    marginTop: 10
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
    fontWeight:"800"
  },
});