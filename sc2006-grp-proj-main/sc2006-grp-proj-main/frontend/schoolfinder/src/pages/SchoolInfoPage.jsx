import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  FaArrowLeft, 
  FaBookmark, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaEnvelope,
  FaStickyNote,
  FaTimes,
  FaEdit,
  FaSave
} from "react-icons/fa";
import { fetchSchoolById } from "../api";
import settingsIcon from "../assets/settings-icon.png";

export default function SchoolInfoPage({ onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showNotesPopup, setShowNotesPopup] = useState(false);
  const [notes, setNotes] = useState("");
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [savedNotes, setSavedNotes] = useState({});

  useEffect(() => {
    loadSchool();
    loadBookmarkStatus();
    loadSavedNotes();
  }, [id]);

  async function loadSchool() {
    setLoading(true);
    const data = await fetchSchoolById(id);
    setSchool(data);
    setLoading(false);
  }

  function loadBookmarkStatus() {
    const bookmarks = JSON.parse(localStorage.getItem("bookmarkedSchools") || "[]");
    setIsBookmarked(bookmarks.includes(Number(id)));
  }

  function loadSavedNotes() {
    const allNotes = JSON.parse(localStorage.getItem("schoolNotes") || "{}");
    const schoolNotes = allNotes[id] || "";
    setNotes(schoolNotes);
    setSavedNotes(allNotes);
  }

  function toggleBookmark() {
    const bookmarks = JSON.parse(localStorage.getItem("bookmarkedSchools") || "[]");
    const schoolId = Number(id);
    
    if (isBookmarked) {
      const updated = bookmarks.filter(b => b !== schoolId);
      localStorage.setItem("bookmarkedSchools", JSON.stringify(updated));
      setIsBookmarked(false);
    } else {
      bookmarks.push(schoolId);
      localStorage.setItem("bookmarkedSchools", JSON.stringify(bookmarks));
      setIsBookmarked(true);
    }
  }

  function saveNotes() {
    const allNotes = { ...savedNotes, [id]: notes };
    localStorage.setItem("schoolNotes", JSON.stringify(allNotes));
    setSavedNotes(allNotes);
    setIsEditingNotes(false);
    
    // Show success feedback
    const popup = document.getElementById("notes-popup");
    if (popup) {
      popup.classList.add("notes-saved");
      setTimeout(() => popup.classList.remove("notes-saved"), 1000);
    }
  }

  function deleteNotes() {
    if (window.confirm("Are you sure you want to delete your notes for this school?")) {
      const allNotes = { ...savedNotes };
      delete allNotes[id];
      localStorage.setItem("schoolNotes", JSON.stringify(allNotes));
      setSavedNotes(allNotes);
      setNotes("");
      setIsEditingNotes(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading school information...</div>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg mb-4">School not found</div>
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FaArrowLeft />
            </button>
            <h1 className="text-xl font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              EduVibe
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Notes Button */}
            <button
              onClick={() => setShowNotesPopup(true)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition group"
              title="My Notes"
            >
              <FaStickyNote className="text-yellow-500 text-xl" />
              {notes && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
              <span className="absolute invisible group-hover:visible bg-gray-800 text-white text-xs rounded py-1 px-2 -bottom-8 right-0 whitespace-nowrap">
                My Notes
              </span>
            </button>
            
            <button
              onClick={toggleBookmark}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                isBookmarked 
                  ? "bg-yellow-100 text-yellow-700 border-yellow-300" 
                  : "bg-white border hover:bg-gray-50"
              } border`}
            >
              <FaBookmark />
              {isBookmarked ? "Bookmarked" : "Bookmark"}
            </button>
            
            <button
              onClick={() => navigate("/settings")}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title="Settings"
            >
              <img src={settingsIcon} alt="Settings" className="w-6 h-6" />
            </button>
            
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* School Info Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* School Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-start gap-6">
            {school.logo && (
              <img 
                src={school.logo} 
                alt={school.name} 
                className="w-24 h-24 object-contain"
              />
            )}
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-2">{school.name}</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                  {school.level}
                </span>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                  {school.programme}
                </span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  Rating: {school.rating}★
                </span>
              </div>
              <div className="text-gray-600">
                <p className="flex items-center gap-2 mb-1">
                  <FaMapMarkerAlt /> {school.location?.address || school.area}
                </p>
                <p>{school.contact}</p>
              </div>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-xl font-semibold mb-4">About</h3>
          <p className="text-gray-700">{school.about}</p>
        </div>

        {/* Academic Info */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Entry Requirements</h3>
            <p className="text-gray-700">{school.entryPoints}</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Fees</h3>
            <p className="text-2xl font-bold text-purple-600">
              ${school.fees} <span className="text-sm text-gray-500">per year</span>
            </p>
          </div>
        </div>

        {/* Additional Info */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Location & Transport</h3>
            <div className="space-y-2 text-gray-700">
              {school.distance && (
                <p><strong>Distance:</strong> {school.distance} km</p>
              )}
              {school.mrt && (
                <p><strong>Nearest MRT:</strong> {school.mrt}</p>
              )}
              {school.bus && (
                <p><strong>Bus Services:</strong> {school.bus}</p>
              )}
              {school.location?.distance && (
                <p><strong>Estimated Distance:</strong> {school.location.distance}</p>
              )}
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Additional Details</h3>
            <div className="space-y-2 text-gray-700">
              {school.tags?.length > 0 && (
                <div>
                  <strong>Tags:</strong>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {school.tags.map((tag, idx) => (
                      <span key={idx} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {school.website && (
                <div className="mt-3">
                  <strong>Website:</strong>
                  <br />
                  <a
                    href={school.website.startsWith('http') ? school.website : `https://${school.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-600 hover:text-purple-800 underline break-words"
                  >
                    Visit School Website
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Subjects, Electives & CCAs */}
        <div className="grid md:grid-cols-3 gap-6">
          {school.subjectsOffered?.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Subjects Offered</h3>
              <div className="flex flex-wrap gap-2">
                {school.subjectsOffered.map((subject, idx) => (
                  <span key={idx} className="px-3 py-1 bg-gray-100 rounded-lg text-sm">
                    {subject}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {school.electives?.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Electives & Programmes</h3>
              <div className="flex flex-wrap gap-2">
                {school.electives.map((elective, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm">
                    {elective}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {school.cca?.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Co-Curricular Activities (CCA)</h3>
              <div className="flex flex-wrap gap-2">
                {school.cca.map((activity, idx) => (
                  <span key={idx} className="px-3 py-1 bg-gray-100 rounded-lg text-sm">
                    {activity}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Notes Popup */}
      {showNotesPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div 
            id="notes-popup"
            className="bg-yellow-100 rounded-lg shadow-2xl w-full max-w-md transform transition-all duration-300 scale-100 hover:scale-[1.02]"
            style={{
              backgroundImage: 'linear-gradient(135deg, #fff9c4 0%, #ffeb3b 100%)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
            }}
          >
            {/* Sticky Note Header */}
            <div className="bg-yellow-200 px-6 py-4 rounded-t-lg flex items-center justify-between border-b-2 border-yellow-300">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <FaStickyNote className="text-yellow-600" />
                My Notes - {school.name}
              </h3>
              <button
                onClick={() => setShowNotesPopup(false)}
                className="text-gray-600 hover:text-gray-800 transition"
              >
                <FaTimes />
              </button>
            </div>

            {/* Notes Content */}
            <div className="p-6">
              {isEditingNotes ? (
                <div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Write your personal notes about this school..."
                    className="w-full h-48 p-3 border-2 border-yellow-300 rounded-lg resize-none focus:outline-none focus:border-yellow-400 bg-white/90"
                    style={{ fontFamily: 'Comic Sans MS, cursive' }}
                    autoFocus
                  />
                  <div className="flex justify-between mt-4">
                    <button
                      onClick={deleteNotes}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                    >
                      Delete Notes
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setNotes(savedNotes[id] || "");
                          setIsEditingNotes(false);
                        }}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveNotes}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center gap-2"
                      >
                        <FaSave /> Save
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {notes ? (
                    <div>
                      <div 
                        className="whitespace-pre-wrap p-3 bg-white/70 rounded-lg min-h-[200px]"
                        style={{ fontFamily: 'Comic Sans MS, cursive' }}
                      >
                        {notes}
                      </div>
                      <button
                        onClick={() => setIsEditingNotes(true)}
                        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center gap-2 mx-auto"
                      >
                        <FaEdit /> Edit Notes
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-600 mb-4">No notes yet for this school</p>
                      <button
                        onClick={() => setIsEditingNotes(true)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center gap-2"
                      >
                        <FaEdit /> Add Notes
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add CSS for saved animation */}
      <style jsx>{`
        .notes-saved {
          animation: savedPulse 0.5s ease-in-out;
        }
        
        @keyframes savedPulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); box-shadow: 0 15px 40px rgba(0,200,0,0.3); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}