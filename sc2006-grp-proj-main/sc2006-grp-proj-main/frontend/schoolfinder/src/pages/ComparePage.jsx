import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaBalanceScale } from "react-icons/fa";
import logoutIcon from "../assets/logout-icon.png";
import settingsIcon from "../assets/settings-icon.png";
import { fetchSchoolById } from "../api";

export default function ComparePage({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedIds = location.state?.selectedIds || [];

  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (selectedIds.length === 0) {
      setLoading(false);
      return;
    }

    Promise.all(selectedIds.map((id) => fetchSchoolById(id)))
      .then((data) => setSchools(data.filter(Boolean)))
      .finally(() => setLoading(false));
  }, [selectedIds]);

  const handleGoBack = () => navigate(-1);
  const handleLogout = () => onLogout();
  const handleSettings = () => navigate("/settings");

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 text-gray-500">
        Loading comparisons...
      </div>
    );
  }

  if (schools.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-600">
        <h2 className="text-2xl font-semibold mb-3">No Schools Selected</h2>
        <p className="text-gray-500">Please select schools from your bookmarks to compare.</p>
        <button
          onClick={handleGoBack}
          className="mt-4 px-5 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Back Button */}
          <button
            onClick={handleGoBack}
            className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition"
          >
            <FaArrowLeft className="text-purple-600" />
            <span className="font-medium">Back</span>
          </button>

          {/* Page Title */}
          <div className="flex items-center gap-2">
            <FaBalanceScale className="text-purple-600" />
            <h1 className="text-xl font-semibold text-gray-800">Compare Schools</h1>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleSettings}
              className="p-2 rounded-lg border hover:bg-gray-50 transition"
            >
              <img src={settingsIcon} alt="Settings" className="w-6 h-6" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg border hover:bg-gray-50 transition"
            >
              <img src={logoutIcon} alt="Logout" className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        <h2 className="text-2xl font-semibold text-gray-800 mb-8">
          Comparing {schools.length} {schools.length === 1 ? "School" : "Schools"}
        </h2>

        {/* Comparison Table */}
        <section className="overflow-x-auto">
          <table className="min-w-full border-collapse bg-white shadow rounded-2xl overflow-hidden">
            <thead className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
              <tr>
                <th className="py-4 px-6 text-left text-lg font-semibold">Attribute</th>
                {schools.map((school) => (
                  <th key={school.id} className="py-4 px-6 text-center font-semibold">
                    <div className="flex flex-col items-center justify-center">
                      <img
                        src={school.logo || "https://via.placeholder.com/80"}
                        alt={`${school.name} logo`}
                        className="w-16 h-16 object-contain rounded-full border border-gray-200 bg-white mb-2"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://via.placeholder.com/80?text=No+Logo";
                        }}
                      />
                      {school.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 text-gray-700">
              <tr>
                <td className="py-3 px-6 font-medium">Level</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-center">{s.level}</td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Programme</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-center">{s.programme}</td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Entry Requirement</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-center">{s.entryPoints}</td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Fees</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-center">${s.fees}</td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Distance</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-center">{s.distance} km</td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Area</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-center">{s.area}</td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Tags</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-center">
                    {s.tags?.join(", ") || "—"}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Subjects Offered</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6">
                    <ul className="list-disc pl-5 text-left">
                      {s.subjectsOffered?.length > 0
                        ? s.subjectsOffered.map((sub, i) => <li key={i}>{sub}</li>)
                        : "—"}
                    </ul>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Electives & Programmes</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6">
                    <ul className="list-disc pl-5 text-left">
                      {s.electives?.length > 0
                        ? s.electives.map((e, i) => <li key={i}>{e}</li>)
                        : "—"}
                    </ul>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Co-Curricular Activities (CCAs)</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6">
                    <ul className="list-disc pl-5 text-left">
                      {s.cca?.length > 0
                        ? s.cca.map((c, i) => <li key={i}>{c}</li>)
                        : "—"}
                    </ul>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">About</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-left">
                    {s.about || "—"}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Contact</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-left">
                    {s.contact || "—"}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Location</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-left">
                    {s.location?.address || "—"}
                    {s.location?.distance && (
                      <p className="text-gray-500 text-sm mt-1">
                        {s.location.distance} km away
                      </p>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-6 font-medium">Website</td>
                {schools.map((s) => (
                  <td key={s.id} className="py-3 px-6 text-center">
                    {s.website ? (
                      <a 
                        href={s.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-purple-600 hover:text-purple-800 hover:underline"
                      >
                        Visit Website
                      </a>
                    ) : "—"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
