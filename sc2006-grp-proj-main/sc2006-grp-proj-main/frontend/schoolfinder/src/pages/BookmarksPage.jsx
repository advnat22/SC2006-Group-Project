import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaBalanceScale, FaTrash } from "react-icons/fa";
import logoutIcon from "../assets/logout-icon.png";
import settingsIcon from "../assets/settings-icon.png";
import { fetchSchoolById } from "../api";

const LS_KEY = "savedSchools";

export default function BookmarksPage({ onLogout }) {
    const navigate = useNavigate();
    const [bookmarkedSchools, setBookmarkedSchools] = useState([]);
    const [selectedForCompare, setSelectedForCompare] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showConfirm, setShowConfirm] = useState(false);
    const [schoolToRemove, setSchoolToRemove] = useState(null);


    // Load bookmarked schools
    useEffect(() => {
        const savedIds = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
        if (savedIds.length === 0) {
            setLoading(false);
            return;
        }

        Promise.all(savedIds.map((id) => fetchSchoolById(id)))
            .then(setBookmarkedSchools)
            .finally(() => setLoading(false));
    }, []);

    // Handle checkbox toggle
    const handleSelect = (id) => {
        if (selectedForCompare.includes(id)) {
            setSelectedForCompare(selectedForCompare.filter((x) => x !== id));
        } else {
            setSelectedForCompare([...selectedForCompare, id]);
        }
    };

    // Remove bookmark
    const handleRemoveBookmark = (id) => {
        const saved = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
        const updated = saved.filter((x) => x !== id);
        localStorage.setItem(LS_KEY, JSON.stringify(updated));
        setBookmarkedSchools(bookmarkedSchools.filter((x) => x.id !== id));
        setSelectedForCompare(selectedForCompare.filter((x) => x !== id));
    };

    // Compare selected
    const handleCompare = () => {
        if (selectedForCompare.length < 2) return;
        localStorage.setItem("compareList", JSON.stringify(selectedForCompare));
        navigate("/compare");
    };

    const handleGoBack = () => navigate(-1);
    const handleSettings = () => navigate("/settings");

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <p className="text-gray-500 text-lg">Loading bookmarks...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Header */}
            <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b shadow-sm">
                <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
                    <button
                        onClick={handleGoBack}
                        className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition"
                    >
                        <FaArrowLeft className="text-purple-600" />
                        <span>Back</span>
                    </button>

                    <h1 className="text-xl font-semibold text-gray-800">Bookmarked Schools</h1>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleSettings}
                            className="p-2 rounded-lg border hover:bg-gray-50"
                        >
                            <img src={settingsIcon} alt="Settings" className="w-6 h-6" />
                        </button>
                        <button
                            onClick={onLogout}
                            className="p-2 rounded-lg border hover:bg-gray-50"
                        >
                            <img src={logoutIcon} alt="Logout" className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-6xl mx-auto px-4 py-8">
                {bookmarkedSchools.length === 0 ? (
                    <div className="bg-white p-10 rounded-2xl shadow text-center text-gray-600">
                        You have no bookmarked schools yet.
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {bookmarkedSchools.map((school) => (
                            <div
                                key={school.id}
                                className={`bg-white rounded-2xl shadow hover:shadow-lg transition p-5 relative ${selectedForCompare.includes(school.id)
                                    ? "ring-2 ring-purple-500"
                                    : ""
                                    }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-semibold text-lg">{school.name}</h3>
                                        <p className="text-sm text-gray-500">
                                            {school.level} • {school.area}
                                        </p>
                                    </div>

                                    {/* Remove button */}
                                    <button
                                        onClick={() => {
                                            setShowConfirm(true);
                                            setSchoolToRemove(school);
                                        }}
                                        className="text-gray-400 hover:text-red-500 transition transform hover:scale-[1.15]"
                                        title="Remove bookmark"
                                    >
                                        <FaTrash />
                                    </button>


                                </div>

                                <p className="text-sm text-gray-600 mt-2">
                                    Programme: {school.programme}
                                </p>
                                <p className="text-sm text-gray-600">
                                    Fees: ${school.fees} • Distance: {school.distance} km
                                </p>
                                <p className="text-sm text-gray-600">Rating: {school.rating}★</p>

                                <div className="flex items-center justify-between mt-5">
                                    <button
                                        onClick={() => handleSelect(school.id)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 transform hover:scale-[1.03]
                                            ${selectedForCompare.includes(school.id)
                                                ? "bg-purple-600 text-white shadow-md hover:bg-purple-700"
                                                : "bg-gray-100 text-gray-700 hover:bg-purple-50 hover:text-purple-700 border border-gray-200"
                                            }`}
                                    >
                                        <FaBalanceScale className={selectedForCompare.includes(school.id) ? "text-white" : "text-purple-600"} />
                                        {selectedForCompare.includes(school.id) ? "Selected" : "Select to Compare"}
                                    </button>

                                    <button
                                        onClick={() => navigate(`/school/${school.id}`)}
                                        className="text-purple-600 hover:text-purple-700 text-sm font-medium transition transform hover:scale-[1.05]"
                                    >
                                        View Profile →
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Floating Compare Button */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
                <button
                    onClick={() => navigate("/compare", { state: { selectedIds: selectedForCompare } })}
                    disabled={selectedForCompare.length === 0}
                    className={`flex items-center gap-3 px-6 py-3 rounded-full font-semibold shadow-md transition-all duration-200
                        ${selectedForCompare.length > 0
                            ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg hover:scale-[1.03]"
                            : "bg-gray-200 text-gray-500 cursor-not-allowed"
                        }`}
                >
                    <FaBalanceScale className="text-lg" />
                    {selectedForCompare.length > 0
                        ? `Compare (${selectedForCompare.length})`
                        : "Select schools to compare"}
                </button>
            </div>

            {/* Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full text-center">
                        <h2 className="text-lg font-semibold text-gray-800 mb-3">Remove Bookmark</h2>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to remove <span className="font-medium text-gray-800">{schoolToRemove?.name}</span> from your bookmarks?
                        </p>
                        <div className="flex justify-center gap-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition text-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    handleRemoveBookmark(schoolToRemove.id);
                                    setShowConfirm(false);
                                    setSchoolToRemove(null);
                                }}
                                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
