import { router, useFocusEffect } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import adanaLogo from "../assets/images/adana.jpeg";
import Colors from "./themes/colors";
import { isLoggedIn } from "./utils/authStorage";

export default function Index() {
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication status when screen loads
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Also check when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      checkAuthStatus();
    }, [])
  );

  const checkAuthStatus = async () => {
    try {
      const loggedIn = await isLoggedIn();
      
      if (loggedIn) {
        // User is authenticated, navigate to tabs
        console.log("User authenticated, redirecting to tabs");
        router.replace("/(tabs)");
      } else {
        // User is not authenticated, show onboarding
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error checking auth status:", error);
      setIsLoading(false);
    }
  };

  // Show loading indicator while checking auth
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <View style={styles.topSection}>
          <View style={styles.iconContainer}>
            <View style={styles.iconBackground}>
              <Image
                source={adanaLogo}
                style={styles.icon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.appName}>Adana</Text>
            <Text style={styles.tagline}>Color Your Life</Text>
          </View>
        </View>
        <View style={styles.bottomSection}>
          <View style={styles.buttonContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Top Section with Curved Border */}
      <View style={styles.topSection}>
        <View style={styles.iconContainer}>
          <View >
            <Image
              source={adanaLogo}
              style={styles.icon}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.appName}>Adana</Text>
          <Text style={styles.tagline}>Color Your Life</Text>
        </View>
      </View>

      {/* Buttons Section */}
      <View style={styles.bottomSection}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push("/LoginScreen")}
          >
            <Text style={styles.loginText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signupButton}
            onPress={() => router.push("/(login)")}
          >
            <Text style={styles.signupText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  topSection: {
    flex: 1.2,
    backgroundColor: "#f8fafc", // Fallback color
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    justifyContent: "center",
    paddingBottom: 40,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },

  iconContainer: {
    alignItems: "center",
    marginTop: 20,
  },

  iconBackground: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(30, 64, 175, 0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },

  icon: {
    width: 120,
    height: 120,
  },

  appName: {
    fontSize: 38,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },

  tagline: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 8,
    fontWeight: "500",
    letterSpacing: 1,
  },

  bottomSection: {
    flex: 0.8,
    justifyContent: "flex-end",
    paddingBottom: 40,
  },

  buttonContainer: {
    paddingHorizontal: 32,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120, // Ensure enough space for loading indicator
  },

  loginButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
    width: "100%",
  },

  loginText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  signupButton: {
    borderWidth: 2,
    borderColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    backgroundColor: "transparent",
    width: "100%",
  },

  signupText: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});