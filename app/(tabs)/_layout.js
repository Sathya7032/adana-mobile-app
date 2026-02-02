import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../themes/colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const _layout = () => {
  const insets = useSafeAreaInsets();
  
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
          paddingTop: 8,
          borderTopWidth: 0.5,
          borderTopColor: Colors.border,
          backgroundColor: Colors.white,
          elevation: 8,
        },
        
        tabBarIcon: ({ color, focused }) => {
          let iconName;
          let iconSize = focused ? 24 : 22;

          switch (route.name) {
            case "index":
              iconName = focused ? "home" : "home-outline";
              break;
            case "orders":
              iconName = focused ? "receipt" : "receipt-outline";
              break;
            case "contact":
              iconName = focused ? "chatbubbles" : "chatbubbles-outline";
              break;
            case "profile":
              iconName = focused ? "person" : "person-outline";
              break;
            default:
              iconName = "ellipse";
          }

          return <Ionicons name={iconName} size={iconSize} color={color} />;
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginBottom: 4,
        },
      })}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: "Home",
        }} 
      />
      <Tabs.Screen 
        name="orders" 
        options={{ 
          title: "Orders",
        }} 
      />
      <Tabs.Screen 
        name="contact" 
        options={{ 
          title: "Contact",
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: "Profile",
        }} 
      />
    </Tabs>
  );
};

export default _layout;