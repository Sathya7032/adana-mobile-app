import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "./themes/colors";
import { router } from "expo-router";

const NotificationScreen = () => {
  const [notifications, setNotifications] = useState([
    {
      id: "1",
      title: "Order Confirmed",
      message: "Your order #1234 has been successfully placed.",
      time: "2 mins ago",
      type: "order",
      read: false,
    },
    {
      id: "2",
      title: "Paint Color Approved",
      message: "Color code AP-1234 has been approved for mixing.",
      time: "1 hour ago",
      type: "paint",
      read: false,
    },
    {
      id: "3",
      title: "Delivery Update",
      message: "Your order will be delivered tomorrow.",
      time: "Yesterday",
      type: "delivery",
      read: true,
    },
  ]);

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  };

  const getIcon = (type) => {
    switch (type) {
      case "order":
        return "receipt-outline";
      case "paint":
        return "color-palette-outline";
      case "delivery":
        return "cube-outline";
      default:
        return "notifications-outline";
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.card,
        !item.read && styles.unreadCard,
      ]}
      onPress={() => markAsRead(item.id)}
    >
      <View style={styles.iconWrap}>
        <Ionicons
          name={getIcon(item.type)}
          size={22}
          color={Colors.primary}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.row}>
          <Text
            style={[
              styles.title,
              !item.read && styles.unreadTitle,
            ]}
          >
            {item.title}
          </Text>
          {!item.read && <View style={styles.dot} />}
        </View>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={Colors.textPrimary}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons
            name="notifications-off-outline"
            size={48}
            color={Colors.textMuted}
          />
          <Text style={styles.emptyText}>No notifications</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
};

export default NotificationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
  },
  backButton: {
    padding: 8,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  placeholder: {
    width: 40,
  },
  list: {
    padding: 16,
  },
  card: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  unreadCard: {
    backgroundColor: Colors.primary + "08",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary + "15",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.textPrimary,
  },
  unreadTitle: {
    fontWeight: "600",
  },
  message: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 6,
  },
  time: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.textMuted,
  },
});