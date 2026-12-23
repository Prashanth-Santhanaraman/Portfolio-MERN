import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";
import {
  FaArrowLeft,
  FaDatabase,
  FaSyncAlt,
  FaSearch,
  FaCopy,
  FaLayerGroup,
} from "react-icons/fa";
import { useAdminAuth } from "./context/AdminAuthContext";

export default function MongoDBDataViewer() {
  const navigate = useNavigate();
  const { token } = useAdminAuth();

  const [loading, setLoading] = useState(true);
  const [databaseName, setDatabaseName] = useState("");
  const [collections, setCollections] = useState([]);
  const [activeCollection, setActiveCollection] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchMongoData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BACKENDLINK}/api/admin/mongodb-data`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.data.success) {
        setDatabaseName(res.data.database || "MongoDB");
        const cols = res.data.collections || [];
        setCollections(cols);
        if (cols.length > 0 && !cols.some((c) => c.name === activeCollection)) {
          setActiveCollection(cols[0].name);
        }
      } else {
        toast.error(res.data.message || "Failed to load MongoDB data.");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Error fetching MongoDB data."
      );
    } finally {
      setLoading(false);
    }
  }, [token, activeCollection]);

  useEffect(() => {
    fetchMongoData();
  }, [fetchMongoData]);

  const currentCollection = collections.find((c) => c.name === activeCollection);

  const filteredDocuments = (currentCollection?.documents || []).filter((doc) => {
    if (!searchQuery.trim()) return true;
    return JSON.stringify(doc)
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
  });

  const handleCopyJson = (data) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    toast.success("JSON copied to clipboard!");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 my-8 mb-24 font-inter">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <button
            type="button"
            onClick={() => navigate("/admin-v2")}
            className="group inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors mb-3"
          >
            <FaArrowLeft className="text-[10px] transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Admin Studio</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <FaDatabase className="text-lg" />
            </div>
            <div>
              <h1 className="font-unbounded text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                MongoDB Explorer
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Database:{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {databaseName || "Loading..."}
                </span>{" "}
                • {collections.length} collection{collections.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchMongoData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-all self-start sm:self-auto"
        >
          <FaSyncAlt className={`text-xs ${loading ? "animate-spin" : ""}`} />
          <span>{loading ? "Refreshing..." : "Refresh Data"}</span>
        </button>
      </div>

      {/* Collection Tabs */}
      {collections.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {collections.map((col) => {
            const isActive = col.name === activeCollection;
            return (
              <button
                key={col.name}
                type="button"
                onClick={() => setActiveCollection(col.name)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  isActive
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-400"
                }`}
              >
                <FaLayerGroup className="text-[11px]" />
                <span>{col.name}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {col.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search Bar */}
      <div className="relative mb-6">
        <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
        <input
          type="text"
          placeholder="Search inside documents (e.g. title, username, status, _id)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
        />
      </div>

      {/* Documents List */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading MongoDB collections...
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No documents found{searchQuery ? ` matching "${searchQuery}"` : ""}.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDocuments.map((doc, idx) => (
            <div
              key={doc._id || idx}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
            >
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800">
                <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
                  Document #{idx + 1} {doc._id ? `• _id: ${doc._id}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyJson(doc)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                >
                  <FaCopy className="text-[10px]" />
                  <span>Copy JSON</span>
                </button>
              </div>
              <pre className="p-4 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto max-h-[500px] leading-relaxed">
                {JSON.stringify(doc, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
