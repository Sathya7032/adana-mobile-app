import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import Colors from "../themes/colors";
import { loginApi } from "../api/auth.api";
import { saveLoginData } from "../utils/authStorage";

const LoginScreen = () => {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async () => {
    if (!mobile || !password) {
      Alert.alert(
        "Missing Information",
        "Please enter mobile number and password."
      );
      return;
    }

    if (mobile.length !== 10) {
      Alert.alert(
        "Invalid Mobile",
        "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await loginApi({
        mobileNumber: mobile,
        password: password,
      });

      // Check if response has success property
      if (response.data?.success === true) {
        // Save login data
        await saveLoginData(response.data);
        
        // Navigate to tabs
        router.replace("/(tabs)");
      } else {
        // API returned success: false
        Alert.alert(
          "Login Failed",
          response.data?.message || "Login failed. Please try again."
        );
      }
    } catch (error) {
      console.error("Login error:", error);
      
      let errorMessage = "Something went wrong. Please try again.";
      
      // Check for axios error response
      if (error.response?.data?.success === false) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert("Login Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fixed InputField component with useCallback
  const InputField = useCallback(({
    icon,
    placeholder,
    value,
    onChangeText,
    secureTextEntry = false,
    keyboardType = "default",
    maxLength,
    autoCapitalize = "none",
    rightIcon,
    onRightIconPress,
  }) => (
    <View style={styles.inputContainer}>
      <View style={styles.iconContainer}>{icon}</View>
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize}
        style={styles.input}
        placeholderTextColor={Colors.textMuted}
        selectionColor={Colors.primary}
        // Add these props to fix typing issues
        blurOnSubmit={false}
        returnKeyType="next"
        autoCorrect={false}
        spellCheck={false}
        importantForAutofill="yes"
        textContentType={secureTextEntry ? "password" : "telephoneNumber"}
      />
      {rightIcon && (
        <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
          {rightIcon}
        </TouchableOpacity>
      )}
    </View>
  ), []);

  // Optimized handlers
  const handleMobileChange = useCallback((text) => {
    // Only allow numbers
    const cleaned = text.replace(/[^0-9]/g, '');
    setMobile(cleaned);
  }, []);

  const handlePasswordChange = useCallback((text) => {
    setPassword(text);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.innerContainer}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          scrollEnabled={true}
          bounces={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.title}>Welcome Back</Text>
              <Text style={styles.subtitle}>
                Login to continue your journey with Adana
              </Text>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <InputField
              icon={
                <Ionicons
                  name="call-outline"
                  size={22}
                  color={Colors.textMuted}
                />
              }
              placeholder="Mobile Number"
              value={mobile}
              onChangeText={handleMobileChange}
              keyboardType="numeric"
              maxLength={10}
            />
            <InputField
              icon={
                <Ionicons
                  name="lock-closed-outline"
                  size={22}
                  color={Colors.textMuted}
                />
              }
              placeholder="Password"
              value={password}
              onChangeText={handlePasswordChange}
              secureTextEntry={!showPassword}
              rightIcon={
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color={Colors.textMuted}
                  />
                </TouchableOpacity>
              }
            />
            {/* Remember & Forgot */}
            <View style={styles.rememberForgotContainer}>
              <TouchableOpacity
                style={styles.rememberContainer}
                onPress={() => setRememberMe(!rememberMe)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.checkbox,
                    !rememberMe && styles.checkboxUnchecked,
                  ]}
                >
                  {rememberMe && (
                    <Ionicons name="checkmark" size={16} color={Colors.white} />
                  )}
                </View>
                <Text style={styles.rememberText}>Remember me</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push("ForgotPassword")}
                activeOpacity={0.7}
              >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>
            {/* Login Button */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                loading && styles.loginButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <Text style={styles.loginText}>Logging in...</Text>
              ) : (
                <>
                  <Text style={styles.loginText}>Login</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color={Colors.white}
                  />
                </>
              )}
            </TouchableOpacity>
            {/* Register Link */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>
                Don't have an account?
              </Text>
              <TouchableOpacity 
                onPress={() => router.replace("/")}
                activeOpacity={0.7}
              >
                <Text style={styles.registerLink}> Create Account</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.termsFooter}>
              <Text style={styles.termsText}>
                By logging in, you agree to our{" "}
                <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  innerContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: Platform.OS === "ios" ? 40 : 30,
    paddingBottom: Platform.OS === "ios" ? 100 : 80, // Extra padding for iOS
  },
  header: {
    marginBottom: 40,
  },
  headerTextContainer: {
    alignItems: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 36,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 12,
    letterSpacing: 0.5,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 22,
    fontWeight: "400",
    textAlign: "center",
    maxWidth: "80%",
  },
  form: {
    gap: 20,
    marginBottom: 40,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 16,
    backgroundColor: Colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    paddingHorizontal: 16,
    borderRightWidth: 1,
    borderRightColor: Colors.lightGray,
  },
  input: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 14,
    fontSize: 16,
    color: Colors.textPrimary,
    includeFontPadding: false, // Fixes text alignment
    textAlignVertical: "center", // Centers text vertically
  },
  rightIcon: {
    paddingHorizontal: 16,
  },
  rememberForgotContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxUnchecked: {
    backgroundColor: Colors.border,
    borderWidth: 2,
    borderColor: Colors.textMuted,
  },
  rememberText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  loginButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 20,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
  },
  registerText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  registerLink: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  termsFooter: {
    marginTop: 30,
    paddingHorizontal: 10,
  },
  termsText: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
  termsLink: {
    color: Colors.primary,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});