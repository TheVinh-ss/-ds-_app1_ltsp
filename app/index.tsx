import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Index() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    const theme = await AsyncStorage.getItem("theme");
    if (theme) setDarkMode(theme === "dark");
  };

  const toggleTheme = async () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    await AsyncStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  const bg = darkMode ? "#0a0a0a" : "#f2f2f2";
  const text = darkMode ? "#fff" : "#000";
  const card = darkMode ? "#111" : "#fff";

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Avatar */}
      <Image
        source={require("../img/91bb7ba34bf5caab93e4.jpg")}
        style={styles.avatar}
      />

      <Text style={[styles.name, { color: text }]}>Nguyễn Thế Vinh</Text>
      <Text style={[styles.mssv, { color: darkMode ? "#aaa" : "#444" }]}>
        MSSV: 0308231082
      </Text>

      {/* DARK MODE BUTTON */}
      <TouchableOpacity
        onPress={toggleTheme}
        style={[styles.themeBtn, { backgroundColor: card }]}
      >
        <Text style={{ color: text, fontWeight: "bold" }}>
          {darkMode ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </Text>
      </TouchableOpacity>

      {/* BUTTONS */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#00c6ff" }]}
          onPress={() => router.push("/weather")}
        >
          <Text style={styles.buttonText}>Weather</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#7C4DFF" }]}
          onPress={() => router.push("/countries")}
        >
          <Text style={styles.buttonText}>Country</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#E50914" }]}
          onPress={() => router.push("/movies")}
        >
          <Text style={styles.buttonText}>Movies</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: "#00c6ff",
  },

  name: {
    fontSize: 22,
    fontWeight: "bold",
  },

  mssv: {
    fontSize: 15,
    marginBottom: 20,
  },

  themeBtn: {
    padding: 10,
    borderRadius: 12,
    marginBottom: 20,
  },

  buttonContainer: {
    width: "85%",
    gap: 12,
  },

  button: {
    padding: 14,
    borderRadius: 15,
    alignItems: "center",
    elevation: 5,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});