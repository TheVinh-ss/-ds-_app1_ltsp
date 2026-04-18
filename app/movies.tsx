import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Movies() {
  const [movies, setMovies] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<any>(null);
  const [darkMode, setDarkMode] = useState(true);
  const [trending, setTrending] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);

  useEffect(() => {
    fetchMovies();
    loadFavorites();
  }, []);

  // ===== FETCH =====
  const fetchMovies = async () => {
    try {
      let allMovies: any[] = [];

      for (let i = 0; i <= 5; i++) {
        const res = await fetch(`https://api.tvmaze.com/shows?page=${i}`);
        const data = await res.json();
        allMovies = [...allMovies, ...data];
      }

      setMovies(allMovies);
      setFiltered(allMovies);

      const top = allMovies
        .filter((m) => m.rating?.average)
        .sort((a, b) => b.rating.average - a.rating.average)
        .slice(0, 10);

      setTrending(top);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== FAVORITES =====
  const loadFavorites = async () => {
    const data = await AsyncStorage.getItem("favorites");
    if (data) setFavorites(JSON.parse(data));
  };

  const saveFavorites = async (data: any[]) => {
    await AsyncStorage.setItem("favorites", JSON.stringify(data));
  };

  const toggleFavorite = (movie: any) => {
    const exists = favorites.find((f) => f.id === movie.id);

    const updated = exists
      ? favorites.filter((f) => f.id !== movie.id)
      : [...favorites, movie];

    setFavorites(updated);
    saveFavorites(updated);
  };

  const isFavorite = (movie: any) =>
    favorites.some((f) => f.id === movie.id);

  // ===== SEARCH =====
  const searchMovies = async (text: string) => {
    setSearch(text);

    if (text.trim() === "") {
      setFiltered(movies);
      return;
    }

    const res = await fetch(
      `https://api.tvmaze.com/search/shows?q=${text}`
    );
    const data = await res.json();
    setFiltered(data.map((item: any) => item.show));
  };

  const handleSubmit = () => Keyboard.dismiss();

  const bg = darkMode ? "#000" : "#fff";
  const textColor = darkMode ? "#fff" : "#000";
  const inputBg = darkMode ? "#111" : "#eee";

  // ===== CARD =====
  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setSelectedMovie(item)}
    >
      <Image
        source={{
          uri:
            item.image?.medium ||
            "https://via.placeholder.com/210x295",
        }}
        style={styles.image}
      />

      {/* ❤️ HEART ICON */}
      <TouchableOpacity
        style={styles.heartIcon}
        onPress={() => toggleFavorite(item)}
      >
        <Text style={styles.heartText}>
          {isFavorite(item) ? "❤️" : "🤍"}
        </Text>
      </TouchableOpacity>

      <View style={styles.overlay}>
        <Text style={styles.movieName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.rating}>
          ⭐ {item.rating?.average || "N/A"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  // ===== TRENDING =====
  const renderTrending = ({ item }: any) => (
    <TouchableOpacity
      onPress={() => setSelectedMovie(item)}
      style={styles.heroCard}
    >
      <Image
        source={{
          uri: item.image?.original || item.image?.medium,
        }}
        style={styles.heroImage}
      />

      <View style={styles.heroOverlay}>
        <Text style={styles.heroTitle}>{item.name}</Text>
        <Text style={styles.heroRating}>
          ⭐ {item.rating?.average || "N/A"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  // ===== DETAIL =====
  if (selectedMovie) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <TouchableOpacity onPress={() => setSelectedMovie(null)}>
          <Text style={{ color: "#E50914", fontSize: 18 }}>
            ← Back
          </Text>
        </TouchableOpacity>

        <Image
          source={{
            uri:
              selectedMovie.image?.original ||
              "https://via.placeholder.com/210x295",
          }}
          style={styles.detailImage}
        />

        <Text style={[styles.nameBig, { color: textColor }]}>
          {selectedMovie.name}
        </Text>

        <Text style={styles.meta}>
          ⭐ {selectedMovie.rating?.average || "N/A"}
        </Text>

        <Text style={styles.meta}>
          📅 {selectedMovie?.premiered || "N/A"}
        </Text>

        <Text style={styles.meta}>
          {selectedMovie.genres?.join(", ")}
        </Text>

        {/* BUTTONS */}
        <View style={styles.rowButtons}>
          <TouchableOpacity
            style={styles.playBtn}
            onPress={() =>
              alert("▶ Playing: " + selectedMovie.name)
            }
          >
            <Text style={styles.playText}>▶ Play</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => toggleFavorite(selectedMovie)}
            style={styles.favBtn}
          >
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              {isFavorite(selectedMovie)
                ? "💔 Remove"
                : "❤️ Favorite"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.summary}>
          {selectedMovie.summary?.replace(/<[^>]+>/g, "")}
        </Text>
      </View>
    );
  }

  // ===== FAVORITES SCREEN =====
  if (showFavorites) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <TouchableOpacity onPress={() => setShowFavorites(false)}>
          <Text style={{ color: "#E50914" }}>← Back</Text>
        </TouchableOpacity>

        <Text style={[styles.trendingTitle, { color: textColor }]}>
          ❤️ Favorites
        </Text>

        <FlatList
          data={favorites}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
        />
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: bg }]}>
        <ActivityIndicator size="large" color="#E50914" />
      </View>
    );
  }

  // ===== MAIN =====
  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.header}>
        <Text style={styles.logo}>NOTFLIX</Text>

        <View style={{ flexDirection: "row", gap: 15 }}>
          <TouchableOpacity onPress={() => setShowFavorites(true)}>
            <Text style={styles.icon}>❤️</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setDarkMode(!darkMode)}>
            <Text style={styles.icon}>
              {darkMode ? "☀️" : "🌙"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        placeholder="Search..."
        placeholderTextColor="#888"
        value={search}
        onChangeText={searchMovies}
        onSubmitEditing={handleSubmit}
        style={[
          styles.input,
          { backgroundColor: inputBg, color: textColor },
        ]}
      />

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        ListHeaderComponent={
          <View>
            <Text
              style={[styles.trendingTitle, { color: textColor }]}
            >
              🔥 Trending
            </Text>

            <FlatList
              data={trending}
              horizontal
              renderItem={renderTrending}
              keyExtractor={(item) => item.id.toString()}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        }
      />
    </View>
  );
}

// ===== STYLE =====
const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  logo: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#E50914",
  },

  icon: {
    fontSize: 20,
  },

  input: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 15,
  },

  card: {
    flex: 1,
    margin: 6,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#111",
  },

  image: {
    width: "100%",
    height: 220,
  },

  overlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 10,
    backgroundColor: "rgba(0,0,0,0.7)",
  },

  movieName: { color: "#fff", fontWeight: "bold" },
  rating: { color: "#ccc", fontSize: 12 },

  heroCard: { marginRight: 12 },
  heroImage: { width: 300, height: 200, borderRadius: 15 },

  heroOverlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
  },

  heroTitle: { color: "#fff", fontWeight: "bold" },
  heroRating: { color: "#ccc", fontSize: 12 },

  trendingTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 10,
  },

  detailImage: {
    width: "100%",
    height: 350,
    borderRadius: 15,
    marginVertical: 15,
  },

  nameBig: {
    fontSize: 24,
    fontWeight: "bold",
  },

  meta: {
    color: "#ccc",
    marginTop: 5,
  },

  summary: {
    color: "#ccc",
    marginTop: 10,
    lineHeight: 20,
  },

  rowButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 15,
  },

  playBtn: {
    flex: 1,
    backgroundColor: "#E50914",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  favBtn: {
    flex: 1,
    backgroundColor: "#333",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  playText: {
    color: "#fff",
    fontWeight: "bold",
  },

  heartIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },

  heartText: {
    fontSize: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});