import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "./themes/colors";

const PrivacyPolicy = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Privacy Policy</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>1. Introduction</Text>
        <Text style={styles.text}>
          We respect your privacy and are committed to protecting your
          personal data. This Privacy Policy explains how we collect,
          use, and safeguard your information when you use our
          application.
        </Text>

        <Text style={styles.sectionTitle}>2. Information We Collect</Text>
        <Text style={styles.text}>
          We may collect personal details such as your name, email
          address, mobile number, and address. Usage data may also be
          collected to improve our services.
        </Text>

        <Text style={styles.sectionTitle}>3. How We Use Your Information</Text>
        <Text style={styles.text}>
          Your information is used to provide and improve our services,
          communicate updates, ensure security, and comply with legal
          obligations.
        </Text>

        <Text style={styles.sectionTitle}>4. Data Security</Text>
        <Text style={styles.text}>
          We implement appropriate security measures to protect your
          data from unauthorized access or disclosure.
        </Text>

        <Text style={styles.sectionTitle}>5. Contact Us</Text>
        <Text style={styles.text}>
          If you have any questions about this Privacy Policy, please
          contact our support team.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PrivacyPolicy;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    paddingVertical: 20,
    alignItems: "center",
  },

  title: {
    fontSize: 20,
    fontWeight: "600",
    color: Colors.textPrimary,
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginTop: 16,
    marginBottom: 6,
  },

  text: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 22,
  },
});
