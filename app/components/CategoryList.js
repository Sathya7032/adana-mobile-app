import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet
} from "react-native";
import Colors from "../themes/colors";


const CategoryList = ({ categories, selectedCategory, setSelectedCategory }) => {
  return (
    <View style={styles.categoriesSection}>
      <Text style={styles.sectionTitle}>Categories</Text>
      {categories.length === 0 ? (
        <Text style={styles.noDataText}>No categories available</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                selectedCategory?.id === category.id && styles.categoryButtonActive
              ]}
              onPress={() => setSelectedCategory(category)}
              activeOpacity={0.8}
            >
              <View style={[
                styles.categoryBadge,
                { backgroundColor: category.color + '20' }
              ]}>
                <Text style={[
                  styles.categoryInitial,
                  { color: category.color }
                ]}>
                  {category.name.charAt(0)}
                </Text>
              </View>
              <Text style={[
                styles.categoryText,
                selectedCategory?.id === category.id && styles.categoryTextActive
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  categoriesSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginLeft: 20,
    marginBottom: 12,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  categoryButton: {
    alignItems: "center",
    padding: 12,
    minWidth: 100,
  },
  categoryButtonActive: {
    backgroundColor: "rgba(30, 64, 175, 0.05)",
    borderRadius: 16,
  },
  categoryBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryInitial: {
    fontSize: 24,
    fontWeight: "800",
  },
  categoryText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  categoryTextActive: {
    color: Colors.primary,
    fontWeight: "700",
  },
  noDataText: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    marginHorizontal: 20,
    paddingVertical: 20,
  },
});

export default CategoryList;