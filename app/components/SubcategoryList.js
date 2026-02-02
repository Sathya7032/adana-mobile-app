import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet
} from "react-native";
import Colors from "../themes/colors";
import { getSubcategoriesByCategoryId } from "../api/secure.api";

const SubcategoryList = ({
  selectedCategory,
  selectedSubCategory,
  setSelectedSubCategory,
  subcategories,
  setSubcategories,
  loadingSubcategories,
  setLoadingSubcategories
}) => {
  // Fetch subcategories when selected category changes
  useEffect(() => {
    if (selectedCategory) {
      fetchSubcategoriesByCategory();
    } else {
      setSubcategories([]);
    }
  }, [selectedCategory]);

  const fetchSubcategoriesByCategory = async () => {
    if (!selectedCategory) return;
    
    try {
      setLoadingSubcategories(true);
      
      const response = await getSubcategoriesByCategoryId(selectedCategory.id);
      
      if (response.data && response.data.success) {
        if (response.data.data && Array.isArray(response.data.data)) {
          const subcategoryData = response.data.data;
          
          const subcategoryList = subcategoryData.map((subcategory, index) => ({
            id: subcategory.id || index + 1,
            name: subcategory.name || `Subcategory ${index + 1}`,
            description: subcategory.description || ""
          }));
          
          setSubcategories(subcategoryList);
          
          if (subcategoryList.length > 0) {
            setSelectedSubCategory(subcategoryList[0]);
          }
        } else if (response.data.data && response.data.data.id) {
          const subcategoryData = response.data.data;
          const subcategoryList = [{
            id: subcategoryData.id,
            name: subcategoryData.name,
            description: subcategoryData.description || ""
          }];
          
          setSubcategories(subcategoryList);
          setSelectedSubCategory(subcategoryList[0]);
        } else {
          setSubcategories([]);
          setSelectedSubCategory(null);
        }
      } else {
        setSubcategories([]);
        setSelectedSubCategory(null);
      }
    } catch (error) {
      console.error("Error fetching subcategories:", error.message);
      setSubcategories([]);
      setSelectedSubCategory(null);
    } finally {
      setLoadingSubcategories(false);
    }
  };

  return (
    <View style={styles.subcategoriesSection}>
      <Text style={styles.sectionTitle}>Subcategories</Text>
      {loadingSubcategories ? (
        <View style={styles.subcategoryLoading}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingTextSmall}>Loading subcategories...</Text>
        </View>
      ) : subcategories.length === 0 ? (
        <Text style={styles.noDataText}>
          {selectedCategory ? "No subcategories available" : "Select a category first"}
        </Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subcategoriesScroll}
        >
          {subcategories.map((subcategory) => (
            <TouchableOpacity
              key={subcategory.id}
              style={[
                styles.subcategoryButton,
                selectedSubCategory?.id === subcategory.id && styles.subcategoryButtonActive
              ]}
              onPress={() => setSelectedSubCategory(subcategory)}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.subcategoryText,
                selectedSubCategory?.id === subcategory.id && styles.subcategoryTextActive
              ]}>
                {subcategory.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  subcategoriesSection: {
    marginBottom: 20,
  },
  subcategoriesScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  subcategoryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  subcategoryButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  subcategoryText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  subcategoryTextActive: {
    color: Colors.white,
    fontWeight: "700",
  },
  subcategoryLoading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  loadingTextSmall: {
    marginLeft: 8,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  noDataText: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    marginHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginLeft: 20,
    marginBottom: 12,
  },
});

export default SubcategoryList;