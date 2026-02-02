import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "./themes/colors";
import { router } from "expo-router";
import { forgotPasswordApi, resetPasswordApi } from "./api/auth.api";

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [canResend, setCanResend] = useState(true);

  // Countdown timer for OTP resend
  React.useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0 && step === 2) {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [countdown, step]);

  const startCountdown = () => {
    setCountdown(60); // 60 seconds
    setCanResend(false);
  };

  const validateEmail = () => {
    const newErrors = {};
    
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateOTPAndPassword = () => {
    const newErrors = {};

    if (!otp.trim()) {
      newErrors.otp = "OTP is required";
    } else if (otp.length !== 6) {
      newErrors.otp = "OTP must be 6 digits";
    }

    if (!newPassword.trim()) {
      newErrors.newPassword = "New password is required";
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your new password";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOTP = async () => {
    if (!validateEmail()) return;

    setLoading(true);
    try {
      const data = { email: email.trim() };
      
      console.log("Sending OTP to:", email);
      const response = await forgotPasswordApi(data);

      console.log("OTP response:", response.data);

      if (response.data && response.data.success === true) {
        Alert.alert(
          "Success",
          "OTP has been sent to your email address",
          [{ text: "OK" }]
        );
        setStep(2);
        startCountdown();
      } else {
        Alert.alert(
          "Error",
          response.data?.message || "Failed to send OTP. Please try again."
        );
      }
    } catch (error) {
      console.error("Error sending OTP:", error);

      let errorMessage = "An error occurred. Please try again.";

      if (error.response) {
        console.log("Error response:", error.response.data);
        if (error.response.status === 404) {
          errorMessage = "Email not found. Please check your email address.";
        } else if (error.response.status === 400) {
          errorMessage = "Invalid request. Please check your email.";
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = `Server error (${error.response.status})`;
        }
      } else if (error.request) {
        errorMessage = "No response from server. Check your internet connection.";
      } else {
        errorMessage = error.message || "Request failed. Please try again.";
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend) return;

    setLoading(true);
    try {
      const data = { email: email.trim() };
      
      console.log("Resending OTP to:", email);
      const response = await forgotPasswordApi(data);

      console.log("Resend OTP response:", response.data);

      if (response.data && response.data.success === true) {
        Alert.alert(
          "Success",
          "OTP has been resent to your email address",
          [{ text: "OK" }]
        );
        startCountdown();
      } else {
        Alert.alert(
          "Error",
          response.data?.message || "Failed to resend OTP. Please try again."
        );
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
      Alert.alert("Error", "Failed to resend OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!validateOTPAndPassword()) return;

    setLoading(true);
    try {
      const data = {
        email: email.trim(),
        otp: otp.trim(),
        newPassword: newPassword.trim()
      };
      
      console.log("Resetting password with data:", data);
      const response = await resetPasswordApi(data);

      console.log("Reset password response:", response.data);

      if (response.data && response.data.success === true) {
        Alert.alert(
          "Success",
          "Password reset successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                // Clear form and navigate back to login
                setEmail("");
                setOtp("");
                setNewPassword("");
                setConfirmPassword("");
                setErrors({});
                router.replace("LoginScreen");
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "Error",
          response.data?.message || "Failed to reset password. Please try again."
        );
      }
    } catch (error) {
      console.error("Error resetting password:", error);

      let errorMessage = "An error occurred. Please try again.";

      if (error.response) {
        console.log("Error response data:", error.response.data);
        console.log("Error response status:", error.response.status);
        
        if (error.response.status === 400) {
          if (error.response.data?.message) {
            errorMessage = error.response.data.message;
          } else if (error.response.data?.error) {
            errorMessage = error.response.data.error;
          } else {
            errorMessage = "Invalid OTP or expired. Please request a new OTP.";
          }
        } else if (error.response.status === 404) {
          errorMessage = "Email not found. Please check your email address.";
        } else if (error.response.status === 403) {
          errorMessage = "Access denied. Please try again.";
        } else {
          errorMessage = `Server error (${error.response.status})`;
        }
      } else if (error.request) {
        errorMessage = "No response from server. Check your internet connection.";
      } else {
        errorMessage = error.message || "Request failed. Please try again.";
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    const hasData = email || otp || newPassword || confirmPassword;
    
    if (hasData) {
      Alert.alert(
        "Discard Changes?",
        "You have unsaved changes. Are you sure you want to cancel?",
        [
          { text: "No", style: "cancel" },
          { text: "Yes", onPress: () => router.back() }
        ]
      );
    } else {
      router.back();
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepContainer}>
      <View style={styles.steps}>
        <View style={[styles.stepCircle, step >= 1 && styles.stepCircleActive]}>
          <Text style={[styles.stepText, step >= 1 && styles.stepTextActive]}>1</Text>
        </View>
        <View style={[styles.stepLine, step >= 2 && styles.stepLineActive]} />
        <View style={[styles.stepCircle, step >= 2 && styles.stepCircleActive]}>
          <Text style={[styles.stepText, step >= 2 && styles.stepTextActive]}>2</Text>
        </View>
      </View>
      <View style={styles.stepLabels}>
        <Text style={[styles.stepLabel, step >= 1 && styles.stepLabelActive]}>Enter Email</Text>
        <Text style={[styles.stepLabel, step >= 2 && styles.stepLabelActive]}>Verify & Reset</Text>
      </View>
    </View>
  );

  const renderStepContent = () => {
    switch (step) {
      case 1: // Email Step
        return (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Enter your email address to receive a verification code
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address *</Text>
              <View style={[styles.inputContainer, errors.email && styles.inputError]}>
                <Ionicons name="mail-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  placeholder="Enter your email address"
                  placeholderTextColor={Colors.textMuted + "99"}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, (!email.trim() || loading) && styles.primaryBtnDisabled]}
              onPress={handleSendOTP}
              disabled={!email.trim() || loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <>
                  <Ionicons name="send-outline" size={20} color={Colors.white} />
                  <Text style={styles.primaryBtnText}>Send OTP</Text>
                </>
              )}
            </TouchableOpacity>
            <Text style={{ textAlign:"center", marginTop:20 }}>An OTP will be sent to your registered mail id</Text>
          </View>
        );

      case 2: // OTP & Password Step (Combined)
        return (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Enter OTP and create new password for{"\n"}
              <Text style={styles.emailText}>{email}</Text>
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>OTP Code *</Text>
              <View style={[styles.inputContainer, errors.otp && styles.inputError]}>
                <Ionicons name="keypad-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  placeholder="Enter 6-digit OTP"
                  placeholderTextColor={Colors.textMuted + "99"}
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!loading}
                />
              </View>
              {errors.otp && <Text style={styles.errorText}>{errors.otp}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>New Password *</Text>
              <View style={[styles.inputContainer, errors.newPassword && styles.inputError]}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  placeholder="Enter new password (min. 6 characters)"
                  placeholderTextColor={Colors.textMuted + "99"}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNewPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  disabled={loading}
                >
                  <Ionicons
                    name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={Colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
              {errors.newPassword && <Text style={styles.errorText}>{errors.newPassword}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm New Password *</Text>
              <View style={[styles.inputContainer, errors.confirmPassword && styles.inputError]}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  placeholder="Confirm your new password"
                  placeholderTextColor={Colors.textMuted + "99"}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={loading}
                >
                  <Ionicons
                    name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={Colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
            </View>

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>
                Didn't receive OTP?{" "}
                {canResend ? (
                  <Text style={styles.resendLink} onPress={handleResendOTP}>
                    Resend OTP
                  </Text>
                ) : (
                  <Text style={styles.resendCountdown}>
                    Resend in {countdown}s
                  </Text>
                )}
              </Text>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.secondaryBtn, loading && styles.secondaryBtnDisabled]}
                onPress={() => setStep(1)}
                disabled={loading}
              >
                <Ionicons name="arrow-back-outline" size={20} color={Colors.primary} />
                <Text style={styles.secondaryBtnText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.primaryBtn, 
                  (!otp.trim() || otp.length !== 6 || 
                   !newPassword.trim() || !confirmPassword.trim() || 
                   loading) && styles.primaryBtnDisabled
                ]}
                onPress={handleResetPassword}
                disabled={
                  !otp.trim() || otp.length !== 6 || 
                  !newPassword.trim() || !confirmPassword.trim() || 
                  loading
                }
              >
                {loading ? (
                  <ActivityIndicator color={Colors.white} size="small" />
                ) : (
                  <>
                    <Ionicons name="refresh-outline" size={20} color={Colors.white} />
                    <Text style={styles.primaryBtnText}>Reset Password</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleCancel}
              disabled={loading}
            >
              <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>Forgot Password</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Step Indicator */}
          {renderStepIndicator()}

          {/* Step Content */}
          {renderStepContent()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPassword;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + "30",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  stepContainer: {
    marginTop: 20,
    marginHorizontal: 20,
  },
  steps: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  stepCircleActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  stepText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textMuted,
  },
  stepTextActive: {
    color: Colors.white,
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: 10,
  },
  stepLineActive: {
    backgroundColor: Colors.primary,
  },
  stepLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  stepLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    flex: 1,
    textAlign: "center",
  },
  stepLabelActive: {
    color: Colors.primary,
    fontWeight: "600",
  },
  card: {
    margin: 20,
    padding: 20,
    backgroundColor: Colors.white,
    borderRadius: 16,
    shadowColor: Colors.textPrimary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 24,
    lineHeight: 22,
    textAlign: "center",
  },
  emailText: {
    color: Colors.primary,
    fontWeight: "600",
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 8,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.white,
  },
  inputError: {
    borderColor: Colors.error,
  },
  inputIcon: {
    marginLeft: 14,
  },
  inputWithIcon: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.textPrimary,
    paddingLeft: 8,
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
    marginLeft: 4,
  },
  resendContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  resendText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  resendLink: {
    color: Colors.primary,
    fontWeight: "600",
  },
  resendCountdown: {
    color: Colors.textMuted,
    fontWeight: "500",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: 14,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryBtnDisabled: {
    backgroundColor: Colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.white,
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  secondaryBtnDisabled: {
    borderColor: Colors.border + "80",
    backgroundColor: Colors.background,
  },
  secondaryBtnText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});