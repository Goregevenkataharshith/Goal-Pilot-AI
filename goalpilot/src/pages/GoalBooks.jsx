import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { getUserBooksFromFirestore, saveUserBooksToFirestore } from "../services/firebaseService";
import { fetchAIGoalBooks } from "../services/api";
import { buildUserAIContext } from "../utils/aiContextBuilder";
import { 
  FaBook, 
  FaExternalLinkAlt, 
  FaSearch, 
  FaBookmark,
  FaLightbulb,
  FaRedo,
  FaExclamationTriangle
} from "react-icons/fa";
import { Link } from "react-router-dom";
import "./GoalBooks.css";

function GoalBooks() {
  const { user, firebaseUser, profileLoading } = useUser();
  const selectedGoal = user?.primaryGoal || user?.selectedGoal || user?.targetRole || "";

  const [books, setBooks] = useState([]);
  const [loadingCache, setLoadingCache] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [bookmarkedIds, setBookmarkedIds] = useState(() => {
    try {
      const saved = localStorage.getItem("goalpilot_bookmarked_books");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const uid = firebaseUser?.uid || user?.uid;

  // 1. Initial Load: Check Firestore cache first; generate in background only if missing
  useEffect(() => {
    let isMounted = true;

    async function loadBooks() {
      if (profileLoading) return; // Wait until profile is resolved
      if (!selectedGoal) {
        setLoadingCache(false);
        return;
      }

      setErrorMsg("");

      const userGoalVersion = user?.goalVersion || 1;

      try {
        // Step 1: Check Firestore cache immediately with goalVersion
        const cached = await getUserBooksFromFirestore(uid, selectedGoal, userGoalVersion);
        if (Array.isArray(cached) && cached.length > 0 && isMounted) {
          setBooks(cached);
          setLoadingCache(false);
          return;
        }

        if (isMounted) {
          setLoadingCache(false);
          setIsGenerating(true);
        }

        // Step 2: Background generate only if missing from cache or outdated
        const context = buildUserAIContext(user);
        const aiBooks = await fetchAIGoalBooks(context);
        if (isMounted && Array.isArray(aiBooks) && aiBooks.length > 0) {
          setBooks(aiBooks);
          await saveUserBooksToFirestore(uid, aiBooks, selectedGoal, userGoalVersion);
        }
      } catch (err) {
        console.error("Error loading goal books:", err);
        if (isMounted) {
          setErrorMsg("AI book curation is temporarily unavailable. Your saved reading list will appear here once ready.");
        }
      } finally {
        if (isMounted) {
          setLoadingCache(false);
          setIsGenerating(false);
        }
      }
    }

    loadBooks();
    return () => { isMounted = false; };
  }, [selectedGoal, uid, profileLoading, user?.goalVersion]);

  // Refresh Books with AI explicitly
  const handleRefreshBooks = async () => {
    if (!selectedGoal || isRefreshing || isGenerating) return;
    setIsRefreshing(true);
    setErrorMsg("");

    try {
      const context = buildUserAIContext(user);
      const userGoalVersion = user?.goalVersion || 1;
      const freshBooks = await fetchAIGoalBooks(context);
      if (Array.isArray(freshBooks) && freshBooks.length > 0) {
        setBooks(freshBooks);
        await saveUserBooksToFirestore(uid, freshBooks, selectedGoal, userGoalVersion);
      }
    } catch (err) {
      console.error("Refresh books error:", err);
      setErrorMsg("Failed to generate fresh book recommendations. Please check your connection or try again.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) => {
      const updated = prev.includes(id) ? prev.filter(bId => bId !== id) : [...prev, id];
      try {
        localStorage.setItem("goalpilot_bookmarked_books", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const filteredBooks = books.filter((b) => {
    const term = searchTerm.toLowerCase();
    const titleMatch = (b.title || b.bookName || "").toLowerCase().includes(term);
    const authorMatch = (b.author || "").toLowerCase().includes(term);
    const catMatch = (b.category || "").toLowerCase().includes(term);
    return titleMatch || authorMatch || catMatch;
  });

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content books-main">
        {/* Header - Always renders immediately */}
        <div className="books-header">
          <div>
            <div className="books-eyebrow">
              <FaBook className="eyebrow-ic" />
              <span>Goal Literature Engine</span>
            </div>
            <h1 className="books-title">
              {selectedGoal ? `Recommended Books for ${selectedGoal}` : "Recommended Books"}
            </h1>
            <p className="books-sub">
              Authentic standard textbooks, interview guides, and reference literature curated specifically for your profile.
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
            {selectedGoal && (
              <button
                type="button"
                className="btn-gp-secondary"
                onClick={handleRefreshBooks}
                disabled={isRefreshing || isGenerating}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <FaRedo className={isRefreshing ? "spin-icon" : ""} />
                <span>{isRefreshing ? "Curating Books..." : "Refresh Recommendations"}</span>
              </button>
            )}

            <div className="books-count-badge">
              {books.length} Curated Books
            </div>
          </div>
        </div>

        {/* Status: Generating in background */}
        {isGenerating && (
          <div style={{
            background: "#FFF7ED",
            border: "1px solid #FFEDD5",
            borderRadius: "12px",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            color: "#9A3412"
          }}>
            <div style={{
              width: "20px",
              height: "20px",
              border: "2px solid rgba(234, 88, 12, 0.2)",
              borderTop: "2px solid #EA580C",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              flexShrink: 0
            }} />
            <span style={{ fontSize: "0.92rem", fontWeight: 500 }}>
              GoalPilot AI is curating authoritative reference literature for <strong>{selectedGoal}</strong> in the background...
            </span>
          </div>
        )}

        {/* Error Message with Retry */}
        {errorMsg && (
          <div style={{ 
            background: "#FEF2F2", 
            border: "1px solid #FCA5A5", 
            color: "#991B1B", 
            padding: "14px 20px", 
            borderRadius: "12px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <FaExclamationTriangle />
              <span style={{ fontSize: "0.92rem" }}>{errorMsg}</span>
            </div>
            <button
              type="button"
              className="btn-gp-secondary"
              onClick={handleRefreshBooks}
              style={{ fontSize: "0.85rem", padding: "6px 14px" }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* No Goal Selected Banner */}
        {!selectedGoal && !profileLoading && (
          <div className="gp-card" style={{ padding: "40px 24px", textAlign: "center" }}>
            <FaBook style={{ fontSize: "48px", color: "#EA580C", marginBottom: "12px" }} />
            <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "8px" }}>No Career Goal Selected Yet</h2>
            <p style={{ color: "#64748B", marginBottom: "20px" }}>
              Please set your target career goal in Goal Setup so GoalPilot AI can curate verified textbooks and reference literature for you.
            </p>
            <Link to="/profile-setup" className="btn-gp-primary" style={{ padding: "10px 24px", borderRadius: "999px", textDecoration: "none" }}>
              Set Your Goal →
            </Link>
          </div>
        )}

        {/* Search Bar */}
        {selectedGoal && (
          <div className="books-search-bar-wrap">
            <div className="books-search-input-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder={`Search books by title, author, or subject for ${selectedGoal}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="books-search-input"
              />
            </div>
          </div>
        )}

        {/* Books Grid */}
        {books.length > 0 && (
          <div className="books-grid">
            {filteredBooks.map((book, idx) => {
              const bId = book.id || `book_${idx}`;
              const isBookmarked = bookmarkedIds.includes(bId);
              const bookTitle = book.title || book.bookName || "Recommended Book";
              const searchUrl = book.purchaseUrl || `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(bookTitle + " " + (book.author || ""))}`;

              return (
                <div key={bId} className="gp-card book-card">
                  <div className="book-card-top">
                    <div className="book-badge-row">
                      <span className="book-category-tag">{book.category || "Core Reference"}</span>
                      <span className="book-difficulty-tag">{book.difficulty || "Recommended"}</span>
                    </div>
                    
                    <button
                      type="button"
                      className={`bookmark-btn ${isBookmarked ? "active" : ""}`}
                      onClick={() => toggleBookmark(bId)}
                      title={isBookmarked ? "Remove Bookmark" : "Bookmark Book"}
                    >
                      <FaBookmark />
                    </button>
                  </div>

                  <div className="book-details">
                    <h3 className="book-name">{bookTitle}</h3>
                    <div className="book-author">by {book.author || "Standard Authority"}</div>

                    {book.whyRecommended && (
                      <div className="book-why-box">
                        <FaLightbulb className="why-ic" />
                        <span>{book.whyRecommended}</span>
                      </div>
                    )}

                    {book.phaseSupported && (
                      <div style={{ fontSize: "0.78rem", color: "#64748B", marginTop: "8px" }}>
                        Supports: <strong>{book.phaseSupported}</strong>
                      </div>
                    )}
                  </div>

                  <div className="book-card-footer">
                    <a
                      href={searchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gp-primary book-read-btn"
                      style={{ textDecoration: "none" }}
                    >
                      <span>Find & View Book</span>
                      <FaExternalLinkAlt className="ext-ic" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty state while generating first time */}
        {books.length === 0 && isGenerating && (
          <div className="books-grid">
            {[1, 2, 3].map((placeholder) => (
              <div key={placeholder} className="gp-card book-card" style={{ opacity: 0.6 }}>
                <div style={{ height: "24px", background: "#E2E8F0", borderRadius: "6px", width: "40%", marginBottom: "14px" }} />
                <div style={{ height: "20px", background: "#E2E8F0", borderRadius: "6px", width: "80%", marginBottom: "8px" }} />
                <div style={{ height: "14px", background: "#F1F5F9", borderRadius: "4px", width: "50%", marginBottom: "16px" }} />
                <div style={{ height: "40px", background: "#F8FAFC", borderRadius: "8px", marginBottom: "16px" }} />
                <div style={{ height: "36px", background: "#E2E8F0", borderRadius: "8px", width: "100%" }} />
              </div>
            ))}
          </div>
        )}

        {/* No books matching search term */}
        {books.length > 0 && filteredBooks.length === 0 && (
          <div className="gp-card" style={{ padding: "40px", textAlign: "center", color: "#64748B" }}>
            No books found matching "{searchTerm}". Try clearing your search term.
          </div>
        )}
      </main>
    </div>
  );
}

export default GoalBooks;
