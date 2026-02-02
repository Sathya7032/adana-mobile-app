import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../themes/colors";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getBrandsApi } from "../api/secure.api";

const Index = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [brands, setBrands] = useState([]);

  const fetchBrands = async () => {
    try {
      const res = await getBrandsApi();
      setBrands(res.data.data || []);
    } catch (error) {
      console.log("Error fetching brands", error);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchBrands();
    setRefreshing(false);
  };

  const renderBrand = ({ item }) => (
    <TouchableOpacity
      style={styles.brandItem}
      activeOpacity={0.85}
      onPress={() =>
        router.push({
          pathname: "/category",
          params: {
            brandId: item.id,
            brandName: item.name,
          },
        })
      }
    >
      <View style={styles.brandHeader}>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={12} color="#FFD700" />
          <Text style={styles.ratingText}>4.8</Text>
        </View>
      </View>

      <View style={styles.logoWrapper}>
        <Image
          source={{
            uri: `https://api.adanapaints.com/uploads/brands/${item.imageUrl}`,
          }}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.brandOverlay} />
      </View>

      <View style={styles.brandInfo}>
        <Text style={styles.brandName}>{item.name}</Text>
        <Text style={styles.brandDescription} numberOfLines={1}>
          {item.description}
        </Text>
        <View style={styles.productCount}>
          <Ionicons name="layers-outline" size={12} color={Colors.textMuted} />
          <Text style={styles.productCountText}>View Products</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const HeaderContent = () => (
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
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      
      {/* Fixed Header */}
      <HeaderContent />
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroContent}>
            <Text style={styles.welcome}>
              Discover Perfect Colors for Your Space
            </Text>
            <Text style={styles.subtitle}>
              Explore premium paint brands and transform your home
            </Text>
          </View>
        </View>

        {/* Top Brands */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Brands</Text>
          </View>

          <FlatList
            data={brands}
            renderItem={renderBrand}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.brandsRow}
            scrollEnabled={false}
          />
        </View>

        {/* Footer CTA */}
        <TouchableOpacity
          style={styles.ctaContainer}
          activeOpacity={0.9}
          onPress={() => router.push("/contact")}
        >
          <View style={styles.ctaContent}>
            <View style={styles.ctaIcon}>
              <Ionicons name="chatbubbles" size={24} color={Colors.white} />
            </View>
            <View style={styles.ctaTextContainer}>
              <Text style={styles.ctaTitle}>Need Expert Advice?</Text>
              <Text style={styles.ctaSubtitle}>
                Connect with our color consultants
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={Colors.white} />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  // Header Styles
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
  // Content Styles
  scrollContent: {
    paddingTop: 12, // Adjust based on header height
    paddingBottom: 30,
  },
  heroSection: {
    backgroundColor: Colors.primary,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 24,
    padding: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  heroContent: {
    marginBottom: 20,
  },
  welcome: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.white,
    lineHeight: 32,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.85)",
    lineHeight: 20,
  },
  section: {
    marginTop: 32,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: 0.3,
  },
  brandsRow: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  brandItem: {
    width: "48%",
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  brandHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 215, 0, 0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#B8860B",
  },
  logoWrapper: {
    width: "100%",
    height: 100,
    borderRadius: 16,
    backgroundColor: Colors.lightGray,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    marginBottom: 12,
  },
  brandOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(30, 64, 175, 0.03)",
    borderRadius: 16,
  },
  logo: {
    width: 100,
    height: 100,
  },
  brandInfo: {
    alignItems: "center",
  },
  brandName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: 4,
  },
  brandDescription: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    marginBottom: 8,
  },
  productCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  productCountText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  ctaContainer: {
    backgroundColor: Colors.primary,
    marginHorizontal: 16,
    marginTop: 32,
    borderRadius: 20,
    padding: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  ctaContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ctaIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  ctaTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  ctaTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.white,
    marginBottom: 4,
  },
  ctaSubtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.85)",
  },
});