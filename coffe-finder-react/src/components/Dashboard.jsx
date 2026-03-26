// components/Dashboard.js
import { useEffect, useState } from "react";
import Map from "./Map";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { Heart, Sun, Moon, User, Trash2 } from "lucide-react";
import {useDebounce} from "use-debounce";
import CafeListItem from "./CafeListItem";

export default function Dashboard() {
  const [filter, setFilter] = useState("");
  const[debouncedFilter]=useDebounce(filter,300);
  const [cafes, setCafes] = useState([]);
  const [selectedCafe, setSelectedCafe] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const { user, setUser } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [showSaved, setShowSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch favorites from backend
  const fetchFavorites = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/favorites/", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });
      setFavorites(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  // Check if a cafe is already favorited
  const isFavorite = (cafe) => {
    return favorites.some((fav) => fav.cafe_place_id === cafe.lng);
  };

  // Toggle favorite add/remove
  const handleFavorite = async (cafe) => {
    if (loading) return; // prevent rapid double-click
    setLoading(true);

    try {
      if (isFavorite(cafe)) {
        // Remove favorite
        const fav = favorites.find((f) => f.cafe_place_id === cafe.lng);
        await axios.delete(`http://localhost:8000/api/favorites/${fav.id}/`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
        });
      } else {
        // Add favorite
        await axios.post(
          "http://localhost:8000/api/favorites/",
          {
            cafe_name: cafe.name,
            cafe_place_id: cafe.lng,
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("access_token")}`,
            },
          }
        );
      }
      // Refresh favorites after add/remove
      fetchFavorites();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // Remove favorite directly from saved list
  const removeFavorite = async (fav) => {
    if (loading) return;
    setLoading(true);
    try {
      await axios.delete(`http://localhost:8000/api/favorites/${fav.id}/`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });
      fetchFavorites();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      {/* Top bar */}
      <div className="fixed top-0 left-0 w-full flex justify-between items-center px-6 py-3 bg-white dark:bg-gray-800 shadow z-50">
        <div className="flex items-center gap-4 relative">
          <p className="text-gray-800 dark:text-white font-medium">
            Welcome, {user.username}
          </p>
          <button
            onClick={() => setShowSaved(!showSaved)}
            className="px-4 py-2 rounded-xl text-white transition"
          >
            <Heart className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="px-4 py-2 rounded-xl transition-colors duration-300"
          >
            {darkMode ? <Sun className="text-yellow-500" size={24} /> : <Moon size={24} />}
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("access_token");
              localStorage.removeItem("refresh_token");
              setUser(null);
            }}
            className="text-white px-4 py-2 rounded-xl transition"
          >
            <User className="text-gray-500" />
          </button>

          {/* Saved cafes dropdown */}
          {showSaved && (
            <div className="absolute left-0 top-12 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-3 z-50">
              <h2 className="font-semibold mb-2">❤️ Saved Cafes</h2>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {favorites.length === 0 ? (
                  <p className="text-gray-400 text-sm">No favorites yet</p>
                ) : (
                  favorites.map((fav, index) => (
                    <div
                      key={index}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm flex justify-between items-center"
                    >
                      <span>{fav.cafe_name}</span>
                      <Trash2
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFavorite(fav);
                        }}
                        size={22}
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="min-h-screen p-4 pt-20 gap-4 bg-gray-100 dark:bg-gray-900 text-black dark:text-white transition-colors duration-300">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr]  gap-4">
          {/* Sidebar */}
          <div className="rounded-2xl shadow-md h-auto bg-white dark:bg-gray-800 p-4">
            <h1 className="text-xl font-bold mb-4">Cafe Finder ☕</h1>

            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search Cafes by name..."
              className="w-full p-2 mb-4 border rounded-lg bg-gray-50 dark:bg-gray-700 text-black dark:text-white border-gray-300 dark:border-gray-600 transition-colors duration-300"
            />

            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {cafes
                .filter((cafe) => cafe.name.toLowerCase().includes(debouncedFilter.toLowerCase()))
                .map((cafe, index) => (
                  <CafeListItem 
                  key={cafe.lng}
                  cafe={cafe}
                  isFavorite={isFavorite(cafe)}
                  onFavoriteClick={handleFavorite}
                  />
                ))}
            </div>
          </div>

          {/* Map */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-2">
            <div className="h-[500px] rounded-xl overflow-hidden">
              <Map
                filter={filter}
                cafes={cafes}
                setCafes={setCafes}
                selectedCafe={selectedCafe}
                setSelectedCafe={setSelectedCafe}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}