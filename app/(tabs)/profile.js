import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../themes/colors";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getUserData, logoutWithNavigation, getToken } from "../utils/authStorage";

// Removed hardcoded USER_NAME

const getInitials = (name) => {
  if (!name || name.trim().length === 0) return "U";
  
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const Profile = () => {
  const [loggingOut, setLoggingOut] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user data on component mount
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const data = await getUserData();
      const toke = await getToken();
      setUserData(data);
    } catch (error) {
      console.error("Error loading user data:", error);
      Alert.alert("Error", "Unable to load user profile data.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout from your account?",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => console.log("Logout cancelled")
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              setLoggingOut(true);
              await logoutWithNavigation(router, "/LoginScreen");
              console.log("Logout successful");
            } catch (error) {
              console.error("Logout failed:", error);
              Alert.alert(
                "Logout Failed",
                "Unable to logout. Please try again."
              );
            } finally {
              setLoggingOut(false);
            }
          }
        }
      ],
      { cancelable: true }
    );
  };

  const ProfileItem = ({ title, onPress, danger = false, loading = false }) => (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.85}
    >
      <View style={[styles.iconContainer, danger && styles.iconContainerDanger]}>
        {loading ? (
          <Ionicons name="refresh-outline" size={22} color={danger ? Colors.error : Colors.primary} />
        ) : (
          <Ionicons 
            name={getIconForItem(title)} 
            size={22} 
            color={danger ? Colors.error : Colors.primary} 
          />
        )}
      </View>
      <View style={styles.menuTextContainer}>
        <Text style={[styles.menuTitle, danger && styles.menuTitleDanger]}>
          {loading ? "Logging out..." : title}
        </Text>
        <Text style={styles.menuDescription}>
          {getDescriptionForItem(title)}
        </Text>
      </View>
      {!loading && <Ionicons name="chevron-forward" size={22} color={Colors.textMuted} />}
    </TouchableOpacity>
  );

  const getIconForItem = (title) => {
    switch (title) {
      case "Edit Profile":
        return "person-outline";
      case "Address":
        return "location-outline";
      case "Change Password":
        return "lock-closed-outline";
      case "Privacy Policy":
        return "shield-checkmark-outline";
      case "Terms & Conditions":
        return "document-text-outline";
      case "Logout":
        return "log-out-outline";
      default:
        return "ellipse-outline";
    }
  };

  const getDescriptionForItem = (title) => {
    switch (title) {
      case "Edit Profile":
        return "Update your personal information";
      case "Address":
        return "Manage your delivery addresses";
      case "Change Password":
        return "Update your account password";
      case "Privacy Policy":
        return "How we handle your data";
      case "Terms & Conditions":
        return "Terms of service";
      case "Logout":
        return "Sign out of your account";
      default:
        return "";
    }
  };

  // Helper function to get user display name
  const getUserDisplayName = () => {
    if (!userData) return "User";
    
    // Try different possible fields for user name
    if (userData.fullName) return userData.fullName;
    if (userData.name) return userData.name;
    if (userData.firstName && userData.lastName) return `${userData.firstName} ${userData.lastName}`;
    if (userData.username) return userData.username;
    if (userData.email) return userData.email.split('@')[0];
    
    return "User";
  };

  // Helper function to get user email
  const getUserEmail = () => {
    if (!userData) return "Loading...";
    
    if (userData.email) return userData.email;
    if (userData.contactEmail) return userData.contactEmail;
    
    return "No email available";
  };

  // Show loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <View style={styles.loadingContainer}>
          <Ionicons name="person-circle-outline" size={80} color={Colors.primary} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(getUserDisplayName())}
              </Text>
            </View>
          </View>
          
          <Text style={styles.userName}>{getUserDisplayName()}</Text>
          <Text style={styles.userEmail}>{getUserEmail()}</Text>
          
          {/* Display additional user info if available */}
          {userData?.phone && (
            <Text style={styles.userPhone}>
              <Ionicons name="call-outline" size={14} color="rgba(255, 255, 255, 0.9)" /> 
              {" "}{userData.phone}
            </Text>
          )}
          
          {/* Display role if available */}
          {userData?.role && (
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{userData.role}</Text>
            </View>
          )}
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          
          <View style={styles.menuCard}>
            <ProfileItem 
              title="Edit Profile" 
              onPress={() => router.push("/EditProfile")} 
            />
            <View style={styles.divider} />
            
            <ProfileItem 
              title="Address" 
              onPress={() => router.push("/AddressScreen")} 
            />
            <View style={styles.divider} />
            
            <ProfileItem 
              title="Change Password" 
              onPress={() => router.push("/ChangePassword")} 
            />
          </View>

          <Text style={[styles.sectionTitle, styles.sectionTitleMargin]}>Legal</Text>
          
          <View style={styles.menuCard}>
            <ProfileItem 
              title="Privacy Policy" 
              onPress={() => router.push("/PrivacyPolicy")} 
            />
            <View style={styles.divider} />
            
            <ProfileItem 
              title="Terms & Conditions" 
              onPress={() => router.push("/TermsAndConditions")} 
            />
          </View>

          <Text style={[styles.sectionTitle, styles.sectionTitleMargin]}>Account</Text>
          
          <View style={styles.menuCard}>
            <ProfileItem 
              title="Logout" 
              danger 
              loading={loggingOut}
              onPress={handleLogout} 
            />
          </View>

          {/* App Info */}
          <View style={styles.appInfo}>
            <Text style={styles.appVersion}>Adana v1.0.0</Text>
            <Text style={styles.appCopyright}>© 2024 Adana. Color Your Life</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: Colors.textMuted,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 30,
  },
  avatarContainer: {
    marginBottom: 20,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  avatarText: {
    color: Colors.primary,
    fontSize: 42,
    fontWeight: "800",
    letterSpacing: 1,
  },
  userName: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.white,
    marginBottom: 6,
    letterSpacing: 0.5,
    textAlign: "center",
  },
  userEmail: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "500",
    textAlign: "center",
    marginBottom: 8,
  },
  userPhone: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    fontWeight: "500",
    textAlign: "center",
    marginBottom: 12,
  },
  roleBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  menuSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  sectionTitleMargin: {
    marginTop: 24,
  },
  menuCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 8,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(30, 64, 175, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  iconContainerDanger: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  menuTitleDanger: {
    color: Colors.error,
  },
  menuDescription: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: "400",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 20,
  },
  userInfoCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginTop: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  userInfoTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
  appInfo: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
  },
  appVersion: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: "500",
    marginBottom: 4,
  },
  appCopyright: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: "400",
  },
});