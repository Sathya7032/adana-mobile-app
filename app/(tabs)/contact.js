import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../themes/colors";

import { getUserRole } from "../utils/authStorage";
import { createReferralApi } from "../api/secure.api"; // adjust path if needed
import { registerApi } from "../api/auth.api"; // adjust path if needed

const Contact = () => {
  const [userRole, setUserRole] = useState(null);

  const [leadType, setLeadType] = useState("referral");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUserRole();
  }, []);

  const loadUserRole = async () => {
    const role = await getUserRole();
    setUserRole(role);
  };

  const validateCommon = () => {
    if (!name || !email || !phone) {
      Alert.alert("Missing Information", "Please fill all required fields.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateCommon()) return;

    try {
      setLoading(true);

      // 🔹 REFERRAL (ALL ROLES)
      if (leadType === "referral") {
        const response = await createReferralApi({
          fullName: name,
          email,
          mobileNumber: phone,
          notes,
        });

        if (response.data.success) {
          Alert.alert("Success", "Referral submitted successfully!");
        } else {
          Alert.alert("Error", response.data.message);
        }
      }

      // 🔹 ADD CUSTOMER (ADMIN & SALES_AGENT ONLY)
      if (leadType === "customer") {
        if (userRole === "CUSTOMER") {
          Alert.alert("Unauthorized", "You cannot add customers.");
          return;
        }

        if (!password) {
          Alert.alert("Missing Password", "Password is required.");
          return;
        }

        if (password.length < 8 || !/[A-Z]/.test(password)) {
          Alert.alert(
            "Weak Password",
            "Password must be strong (8 chars, uppercase, number, special char)."
          );
          return;
        }

        const response = await registerApi({
          fullName: name,
          email,
          mobileNumber: phone,
          password,
        });

        if (response.data.success) {
          Alert.alert("Success", "Customer added successfully!");
        } else {
          Alert.alert("Error", response.data.message);
        }
      }

      // Reset form
      setName("");
      setEmail("");
      setPhone("");
      setNotes("");
      setPassword("");

    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.innerContainer}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Submit Lead / Referral</Text>
            <Text style={styles.subtitle}>
              Share potential customer details with us
            </Text>
          </View>

          {/* Type Selection */}
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                leadType === "referral" && styles.typeButtonActive,
              ]}
              onPress={() => setLeadType("referral")}
            >
              <Ionicons
                name="person-add"
                size={20}
                color={leadType === "referral" ? Colors.white : Colors.primary}
              />
              <Text
                style={[
                  styles.typeText,
                  leadType === "referral" && styles.typeTextActive,
                ]}
              >
                Referral
              </Text>
            </TouchableOpacity>

            {(userRole === "ADMIN" || userRole === "SALES_AGENT") && (
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  leadType === "customer" && styles.typeButtonActive,
                ]}
                onPress={() => setLeadType("customer")}
              >
                <Ionicons
                  name="person-circle"
                  size={20}
                  color={leadType === "customer" ? Colors.white : Colors.primary}
                />
                <Text
                  style={[
                    styles.typeText,
                    leadType === "customer" && styles.typeTextActive,
                  ]}
                >
                  Customer
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            <View style={styles.form}>

              <TextInput
                placeholder="Full Name *"
                value={name}
                onChangeText={setName}
                style={styles.input}
              />

              <TextInput
                placeholder="Email *"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                autoCapitalize="none"
              />

              <TextInput
                placeholder="Phone *"
                value={phone}
                onChangeText={setPhone}
                style={styles.input}
                keyboardType="phone-pad"
              />

              {leadType === "customer" && (
                <TextInput
                  placeholder="Password *"
                  value={password}
                  onChangeText={setPassword}
                  style={styles.input}
                  secureTextEntry={!showPassword}
                />
              )}

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit}
                disabled={loading}
              >
                <Text style={styles.submitText}>
                  {loading
                    ? "Please wait..."
                    : leadType === "referral"
                    ? "Submit Referral"
                    : "Add Customer"}
                </Text>
              </TouchableOpacity>

            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Contact;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  innerContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  header: {
    marginBottom: 30,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  typeContainer: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 8,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 10,
  },
  typeButtonActive: {
    backgroundColor: Colors.primary,
  },
  typeText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primary,
  },
  typeTextActive: {
    color: Colors.white,
    fontWeight: "700",
  },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: Colors.textPrimary,
    minHeight: 56,
  },
  notesInput: {
    minHeight: 100,
    paddingTop: 16,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginTop: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  submitText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: "700",
  },
  infoNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(30, 64, 175, 0.05)",
    borderRadius: 14,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(30, 64, 175, 0.1)",
  },
  infoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
});