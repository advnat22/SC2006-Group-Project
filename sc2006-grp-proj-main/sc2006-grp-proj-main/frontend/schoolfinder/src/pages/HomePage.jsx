//  V4: Finalised frontend

import React, { useMemo, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";  // Import useNavigate
import { FaSearch, FaMapMarkerAlt, FaSlidersH, FaBookmark, FaBalanceScale } from "react-icons/fa";
import logo from "../assets/schools-finder-logo.png";
import logoutIcon from "../assets/logout-icon.png";  // Import the custom logout icon
import settingsIcon from "../assets/settings-icon.png";
import { fetchAllSchools } from "../api"; 

export default function HomePage({ onLogout }) {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();  // Initialize navigate function

  // --- Bookmark Logic ---
  const LS_KEY = "savedSchools";

  const readSaved = () => {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY)) || [];
    } catch {
      return [];
    }
  };

  const [bookmarked, setBookmarked] = useState(readSaved());

  // Toggle bookmark
  const toggleBookmark = (id) => {
    let updated;
    if (bookmarked.includes(id)) {
      updated = bookmarked.filter((b) => b !== id);
    } else {
      updated = [...bookmarked, id];
    }
    setBookmarked(updated);
    localStorage.setItem(LS_KEY, JSON.stringify(updated));
  };

  // Fetch data once when component mounts
  useEffect(() => {
    fetchAllSchools()
      .then(setSchools)
      .catch(() => setError("Failed to fetch school data"))
      .finally(() => setLoading(false));
  }, []);

  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("All");
  const [programme, setProgramme] = useState("All");
  const [maxDistance, setMaxDistance] = useState(20);
  const [maxFees, setMaxFees] = useState(5000);

  const filtered = useMemo(() => {
    return schools.filter((s) => { 
      const searchQuery = query.toLowerCase();
      const matchText =
        s.name.toLowerCase().includes(searchQuery) ||
        s.area.toLowerCase().includes(searchQuery) ||
        (s.mrt && s.mrt.toLowerCase().includes(searchQuery)) ||
        (s.bus && s.bus.toLowerCase().includes(searchQuery));

      // Improved level matching to handle "JC" and "JUNIOR COLLEGE"
      let matchLevel = level === "All";
            if (!matchLevel) {
              const schoolLevel = s.level.toLowerCase();
              const filterLevel = level.toLowerCase();
              
              if (filterLevel === "jc") {
                // Match both "JUNIOR COLLEGE" and "MIXED LEVEL" schools that include JC
                matchLevel = schoolLevel.includes("junior college") || schoolLevel.includes("jc");
              } else {
                matchLevel = schoolLevel.includes(filterLevel);
              }
            }

      const matchProg =
        programme === "All" ||
        (s.programme || "").toLowerCase().trim() === programme.toLowerCase().trim();

      const matchDist = !s.distance || s.distance <= Number(maxDistance);
      const matchFees = s.fees <= Number(maxFees);
      return matchText && matchLevel && matchProg && matchDist && matchFees;
    });
  }, [schools, query, level, programme, maxDistance, maxFees]);

  if (loading) return <p className="p-8 text-center">Loading schools...</p>;
  if (error) return <p className="p-8 text-center text-red-500">{error}</p>;


  const onOpenSettings = () => {
    navigate("/settings");  // Navigate to the Settings Page
  };


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar with EduVibe branding */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={logo} alt="EduVibe" className="h-8 w-auto" />
            <span className="font-semibold text-xl bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              EduVibe
            </span>
          </div>
          <nav className="flex items-center gap-3">
            <button
              onClick={() => navigate("/bookmarks")}
              className="text-sm px-3 py-2 rounded-lg border hover:bg-gray-50"
            >
              <FaBookmark className="inline mr-2" />
              Bookmarks
            </button>
            <button
              onClick={() => navigate("/compare")}
              className="text-sm px-3 py-2 rounded-lg border hover:bg-gray-50"
            >
              <FaBalanceScale className="inline mr-2" />
              Compare
            </button>
            <button
              onClick={() => navigate("/settings")}
              className="text-sm px-3 py-2 rounded-lg border hover:bg-gray-50"
            >
              Settings
            </button>
            <button
              onClick={onLogout}
              className="text-sm px-3 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      {/* Hero search section */}
      <section className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <h1 className="text-3xl md:text-4xl font-semibold mb-4">
            Find Your Perfect School with EduVibe
          </h1>
          <p className="opacity-90 mb-6">
            Discover, compare, and save the best schools in Singapore with personalized notes.
          </p>

          <div className="bg-white rounded-2xl p-4 shadow-lg border border-gray-200">
            <div className="grid md:grid-cols-5 gap-3">
              {/* Keyword */}
              <div className="md:col-span-2">
                <label className="text-sm text-gray-600">Search</label>
                <div className="flex items-center gap-2 border rounded-lg px-3 bg-white">
                  <FaSearch className="text-gray-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. Nanyang, Tampines, Bishan MRT, Bus 156…"
                    className="w-full py-2 outline-none text-gray-800 placeholder-gray-400 bg-white focus:ring-2 focus:ring-purple-500"
                  />
                </div>

              </div>

              {/* Level */}
              <div>
                <label className="text-sm text-gray-600">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-gray-800 bg-white focus:ring-2 focus:ring-purple-500"
                >

                  <option>All</option>
                  <option>Primary</option>
                  <option>Secondary</option>
                  <option>JC</option>
                  <option>Polytechnic</option>
                  <option>ITE</option>
                </select>
              </div>

              {/* Programme */}
              <div>
                <label className="text-sm text-gray-600">Programme</label>
                <select
                  value={programme}
                  onChange={(e) => setProgramme(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-gray-800 bg-white focus:ring-2 focus:ring-purple-500"
                >

                  <option>All</option>
                  <option>IP</option>
                  <option>IB</option>
                  <option>MOE</option>
                  <option>Diploma</option>
                  <option>Nitec</option>
                </select>
              </div>

              {/* Distance */}
              <div>
                <label className="text-sm text-gray-600 flex items-center gap-2">
                  <FaMapMarkerAlt /> Max Distance (km)
                </label>
                <input
                  type="number"
                  min="1"
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-gray-800 bg-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500"
                />

              </div>
            </div>

            {/* Fees + actions */}
            <div className="mt-3 grid md:grid-cols-5 gap-3">
              <div className="md:col-span-4">
                <label className="text-sm text-gray-600">Max Fees (S$)</label>
                <input
                  type="number"
                  min="0"
                  value={maxFees}
                  onChange={(e) => setMaxFees(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-gray-800 bg-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500"
                />

              </div>
              <div className="flex items-end">
                <button
                  className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition flex items-center justify-center gap-2"
                  onClick={() => window.scrollTo({ top: 9999, behavior: "smooth" })}
                >
                  <FaSlidersH /> Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Results ({filtered.length})</h2>
          <div className="text-sm text-gray-500">Showing best matches</div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border rounded-xl p-8 text-center text-gray-600">
            No results found. Try relaxing your filters.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((s) => (
              <SchoolCard //updated this to implement bookmark
                school={s}
                isBookmarked={bookmarked.includes(s.id)}
                onToggleBookmark={() => toggleBookmark(s.id)}
                onOpen={() => navigate(`/school/${s.id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

//updated schoolcard function to implement bookmarks
function SchoolCard({ school, isBookmarked, onToggleBookmark }) {
  const navigate = useNavigate();

  return (
    <div
      className="bg-white rounded-xl shadow hover:shadow-lg transition p-4 flex flex-col cursor-pointer hover:scale-[1.01] hover:border-purple-200"
      onClick={() => navigate(`/school/${school.id}`)}
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-lg">{school.name}</h3>
          <p className="text-sm text-gray-500">{school.level} • {school.area}</p>
        </div>
        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
          {school.programme}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <Info label="MRT" value={school.mrt || "N/A"} />
        <Info label="Buses" value={school.bus || "N/A"} />
      </div>

      <div className="mt-4">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark();
          }}
          className={`w-full border rounded-lg py-2 flex items-center justify-center gap-2 transform hover:scale-[1.02] transition-transform duration-150 ${isBookmarked ? "bg-yellow-100 border-yellow-400" : "hover:bg-gray-50"
            }`}
        >
          <FaBookmark className={isBookmarked ? "text-yellow-500" : ""} />
          {isBookmarked ? "Bookmarked" : "Bookmark"}
        </button>

      </div>

    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-2">
      <div className="text-[11px] text-gray-500">{label}</div>
      <div className="font-medium text-xs break-words overflow-hidden">{value}</div>
    </div>
  );
}