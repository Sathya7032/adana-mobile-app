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
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import Colors from "../themes/colors";
import { registerApi } from "../api/auth.api";

const Index = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const handleRegister = async () => {
    if (!fullName || !email || !password) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    if (!agreeTerms) {
      Alert.alert(
        "Terms Required",
        "Please agree to the Terms of Service and Privacy Policy."
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (password.length < 8 || !/[A-Z]/.test(password)) {
      Alert.alert(
        "Weak Password",
        "Password must be strong (8 chars, uppercase, number, special char)."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await registerApi({
        fullName,
        email,
        mobileNumber: mobile || null,
        password,
      });

      const responseData = response.data;

      // Check the success flag from API response
      if (responseData.success === true) {
        Alert.alert(
          "Success",
          responseData.message || "Account created successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                // Navigate to login immediately
                router.replace("/LoginScreen");
              },
            },
          ]
        );

        
      } else {
        // API returned success: false
        Alert.alert(
          "Registration Failed",
          responseData.message || "Registration failed"
        );
      }
    } catch (error) {
      console.error("Registration error:", error);

      let errorMessage = "Something went wrong. Please try again.";

      // Check for axios error response
      if (error.response?.data?.success === false) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      Alert.alert("Registration Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fix: Use useCallback to prevent InputField re-renders
  const InputField = useCallback(
    ({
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
          // Add these props to fix jumping
          blurOnSubmit={false}
          returnKeyType="next"
          autoCorrect={false}
          spellCheck={false}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
    ),
    []
  );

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
          // Add these props to prevent jumping
          keyboardDismissMode="on-drag"
          scrollEnabled={true}
          bounces={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>
                Join our community and start your journey
              </Text>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <InputField
              icon={
                <Ionicons
                  name="person-outline"
                  size={22}
                  color={Colors.textMuted}
                />
              }
              placeholder="Full Name"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />
            <InputField
              icon={
                <MaterialCommunityIcons
                  name="email-outline"
                  size={22}
                  color={Colors.textMuted}
                />
              }
              placeholder="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <InputField
              icon={
                <Ionicons
                  name="call-outline"
                  size={22}
                  color={Colors.textMuted}
                />
              }
              placeholder="Mobile Number (Optional)"
              value={mobile}
              onChangeText={setMobile}
              keyboardType="phone-pad"
              maxLength={15}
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
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              rightIcon={
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color={Colors.textMuted}
                  />
                </TouchableOpacity>
              }
            />
            {/* Password Requirements */}
            <View style={styles.passwordRequirements}>
              <Text style={styles.requirementsTitle}>
                Password must contain:
              </Text>
              <View style={styles.requirementsList}>
                <View style={styles.requirementItem}>
                  <Ionicons
                    name={
                      password.length >= 8
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={14}
                    color={
                      password.length >= 8 ? Colors.success : Colors.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.requirementText,
                      password.length >= 8 && styles.requirementMet,
                    ]}
                  >
                    At least 8 characters
                  </Text>
                </View>
                <View style={styles.requirementItem}>
                  <Ionicons
                    name={
                      /[A-Z]/.test(password)
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={14}
                    color={
                      /[A-Z]/.test(password) ? Colors.success : Colors.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.requirementText,
                      /[A-Z]/.test(password) && styles.requirementMet,
                    ]}
                  >
                    One uppercase letter
                  </Text>
                </View>
                <View style={styles.requirementItem}>
                  <Ionicons
                    name={
                      /[0-9]/.test(password)
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={14}
                    color={
                      /[0-9]/.test(password) ? Colors.success : Colors.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.requirementText,
                      /[0-9]/.test(password) && styles.requirementMet,
                    ]}
                  >
                    One number
                  </Text>
                </View>
                <View style={styles.requirementItem}>
                  <Ionicons
                    name={
                      /[!@#$%^&*]/.test(password)
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={14}
                    color={
                      /[!@#$%^&*]/.test(password)
                        ? Colors.success
                        : Colors.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.requirementText,
                      /[!@#$%^&*]/.test(password) && styles.requirementMet,
                    ]}
                  >
                    One special character
                  </Text>
                </View>
              </View>
            </View>
            {/* Terms */}
            <TouchableOpacity
              style={styles.termsContainer}
              onPress={() => setAgreeTerms(!agreeTerms)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.checkbox,
                  !agreeTerms && styles.checkboxUnchecked,
                ]}
              >
                {agreeTerms && (
                  <Ionicons name="checkmark" size={16} color={Colors.white} />
                )}
              </View>
              <Text style={styles.termsText}>
                I agree to the{" "}
                <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>
            {/* Register Button */}
            <TouchableOpacity
              style={[
                styles.registerButton,
                loading && styles.registerButtonDisabled,
              ]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <Text style={styles.registerText}>Creating Account...</Text>
              ) : (
                <>
                  <Text style={styles.registerText}>Create Account</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color={Colors.white}
                  />
                </>
              )}
            </TouchableOpacity>
            {/* Login */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account?</Text>
              <TouchableOpacity
                onPress={() => router.replace("LoginScreen")}
                activeOpacity={0.7}
              >
                <Text style={styles.loginLink}> Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Index;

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
    // Prevent content from shifting
    paddingBottom: Platform.OS === "ios" ? 100 : 80,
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
    // Prevent text input from causing layout shifts
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  rightIcon: {
    paddingHorizontal: 16,
  },
  passwordRequirements: {
    backgroundColor: Colors.lightGray,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  requirementsList: {
    gap: 6,
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  requirementText: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  requirementMet: {
    color: Colors.success,
    fontWeight: "500",
  },
  termsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
    padding: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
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
  termsText: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  termsLink: {
    color: Colors.primary,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  registerButton: {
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
  registerButtonDisabled: {
    opacity: 0.7,
  },
  registerText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  loginText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  loginLink: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
