import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "./themes/colors";

const TermsAndConditions = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Terms & Conditions</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
        <Text style={styles.text}>
          By accessing or using this application, you agree to be bound
          by these Terms & Conditions.
        </Text>

        <Text style={styles.sectionTitle}>2. User Responsibilities</Text>
        <Text style={styles.text}>
          You agree to use the application lawfully and not engage in any
          activity that may harm the app or other users.
        </Text>

        <Text style={styles.sectionTitle}>3. Account Security</Text>
        <Text style={styles.text}>
          You are responsible for maintaining the confidentiality of
          your account credentials.
        </Text>

        <Text style={styles.sectionTitle}>4. Limitation of Liability</Text>
        <Text style={styles.text}>
          We shall not be liable for any indirect or consequential
          damages arising from your use of the application.
        </Text>

        <Text style={styles.sectionTitle}>5. Changes to Terms</Text>
        <Text style={styles.text}>
          We reserve the right to update these Terms & Conditions at any
          time. Continued use of the app constitutes acceptance of the
          revised terms.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TermsAndConditions;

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
