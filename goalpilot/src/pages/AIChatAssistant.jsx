import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { streamAIChatMessage } from "../services/api";
import { getChatMessagesFromFirestore, saveChatMessageToFirestore } from "../services/firebaseService";
import { buildUserAIContext } from "../utils/aiContextBuilder";
import "./AIChatAssistant.css";

function AIChatAssistant() {
  const { user, firebaseUser, profileLoading } = useUser();
  const location = useLocation();
  const userName = user?.fullName || user?.displayName || user?.name || firebaseUser?.displayName || "Pilot";
  const userGoal = user?.primaryGoal || user?.selectedGoal || user?.goal || user?.targetRole || (Array.isArray(user?.selectedGoals) && user.selectedGoals[0]) || "Career Goal";
  const uid = firebaseUser?.uid || user?.uid;

  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState("");
  const [attachedFile, setAttachedFile] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const isGeneratingRef = useRef(false);
  const abortControllerRef = useRef(null);
  const timeoutTimerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const passedPromptHandledRef = useRef(false);

  useEffect(() => {
    const passedPrompt = location.state?.prompt || new URLSearchParams(location.search).get("prompt") || new URLSearchParams(location.search).get("q");
    if (passedPrompt && !passedPromptHandledRef.current) {
      passedPromptHandledRef.current = true;
      setInputVal(passedPrompt);
    }
  }, [location]);

  // 13. FAST LOCAL WELCOME MESSAGE (Requirement 13 & 12: Zero Gemini call, zero name prompt)
  const initialWelcomeMessage = {
    id: "m_welcome",
    sender: "assistant",
    text: `Hello ${userName}! I'm your GoalPilot AI Assistant. How can I help you with your goal?`,
    suggestions: [
      { title: "What is the syllabus?", prompt: "What is the syllabus?", subtitle: "Core subjects and pattern", icon: "school" },
      { title: "What are the ways of joining?", prompt: "What are the ways of joining?", subtitle: "Direct entry & exam routes", icon: "explore" },
      { title: "What should I study today?", prompt: "What should I study today?", subtitle: "Actionable daily focus", icon: "task" },
      { title: "Which exam is relevant to my goal?", prompt: "Which exam is relevant to my goal?", subtitle: "Matching competitive exams", icon: "assignment" },
      { title: "Explain the eligibility.", prompt: "Explain the eligibility.", subtitle: "Age, degree & criteria", icon: "verified" },
      { title: "What should I do if I have no skills?", prompt: "What should I do if I have no skills?", subtitle: "Zero-to-one starter roadmap", icon: "trending_up" }
    ]
  };

  // 6 & 7. LOAD FIREBASE CHAT ONCE ON MOUNT (Zero duplicate Firebase reads per message)
  useEffect(() => {
    let isMounted = true;
    async function loadChat() {
      if (profileLoading) return;
      if (!uid) {
        setMessages([initialWelcomeMessage]);
        return;
      }
      try {
        const history = await getChatMessagesFromFirestore(uid);
        if (isMounted) {
          if (Array.isArray(history) && history.length > 0) {
            setMessages(history);
          } else {
            setMessages([initialWelcomeMessage]);
          }
        }
      } catch (err) {
        console.warn("Could not load chat messages:", err.message);
        if (isMounted) setMessages([initialWelcomeMessage]);
      }
    }

    loadChat();
    return () => { isMounted = false; };
  }, [uid, profileLoading]);

  const scrollToBottom = (instant = false) => {
    messagesEndRef.current?.scrollIntoView({ behavior: instant ? "auto" : "smooth" });
  };

  useEffect(() => {
    scrollToBottom(isGenerating);
  }, [messages, isGenerating]);

  // Clean up timers & abort controller on unmount
  useEffect(() => {
    return () => {
      if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  // 18. STOP GENERATION HANDLER (Abort request immediately)
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
    isGeneratingRef.current = false;
    setIsGenerating(false);

    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m))
    );
  };

  // 8. CRITICAL: EXACTLY ONE GEMINI REQUEST PER MESSAGE (Guarded against double triggers)
  const handleSend = async (textToSend = inputVal) => {
    const cleanText = (typeof textToSend === "string" ? textToSend : inputVal).trim();
    if (!cleanText && !attachedFile) return;

    // Guard: Prevent double-sends synchronously
    if (isGeneratingRef.current) return;
    isGeneratingRef.current = true;
    setIsGenerating(true);

    const userMsg = {
      id: "u_" + Date.now(),
      sender: "user",
      text: cleanText,
      fileAttachment: attachedFile ? attachedFile.name : null,
      timestamp: Date.now()
    };

    const aiMsgId = "a_" + Date.now();
    const placeholderAiMsg = {
      id: aiMsgId,
      sender: "assistant",
      text: "",
      isStreaming: true,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, userMsg, placeholderAiMsg]);
    setInputVal("");
    setAttachedFile(null);

    // Save user message to Firestore asynchronously (no blocking, no re-fetching)
    if (uid) {
      saveChatMessageToFirestore(uid, userMsg).catch((e) =>
        console.warn("Async user msg save error:", e.message)
      );
    }

    // 18. Prepare AbortController
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    // 19. TIMEOUT SAFEGUARD: 65 seconds timeout if no token begins
    let hasReceivedFirstToken = false;
    timeoutTimerRef.current = setTimeout(() => {
      if (!hasReceivedFirstToken && isGeneratingRef.current) {
        console.warn("[AI] Request timed out before first token");
        abortController.abort();
        isGeneratingRef.current = false;
        setIsGenerating(false);

        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  isError: true,
                  errorCategory: "AI is taking longer than expected.",
                  failedPrompt: cleanText
                }
              : m
          )
        );
      }
    }, 65000);

    try {
      // 2. Compact profile context from React state (ZERO Firebase reads)
      const userContext = buildUserAIContext(user);

      // 10. Chat history kept small (last 6 messages max)
      const history = messages
        .filter((m) => m.id !== "m_welcome" && m.id !== aiMsgId && !m.isError && m.text)
        .slice(-6)
        .map((m) => ({
          role: m.sender === "user" ? "user" : "assistant",
          text: m.text
        }));

      let streamedText = "";
      const result = await streamAIChatMessage(
        cleanText,
        history,
        userContext,
        (accumulated) => {
          // 5. FIRST TOKEN RECEIVED -> REMOVE "THINKING" SPINNER IMMEDIATELY
          if (!hasReceivedFirstToken) {
            hasReceivedFirstToken = true;
            if (timeoutTimerRef.current) {
              clearTimeout(timeoutTimerRef.current);
              timeoutTimerRef.current = null;
            }
          }
          streamedText = accumulated;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId ? { ...m, text: accumulated, isStreaming: true } : m
            )
          );
        },
        abortController.signal
      );

      // Handle aborted request
      if (result?.aborted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId ? { ...m, isStreaming: false } : m
          )
        );
        return;
      }

      // Handle error result
      if (result?.error) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  isError: true,
                  errorCategory: result.errorCategory || "AI is taking longer than expected.",
                  failedPrompt: cleanText
                }
              : m
          )
        );
        return;
      }

      // Finalize response
      const finalReply = streamedText || result?.reply || "";
      if (finalReply) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId ? { ...m, text: finalReply, isStreaming: false } : m
          )
        );

        if (uid) {
          saveChatMessageToFirestore(uid, {
            id: aiMsgId,
            sender: "assistant",
            text: finalReply,
            timestamp: Date.now()
          }).catch((e) => console.warn("Async AI msg save error:", e.message));
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Chat send exception:", err);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  isError: true,
                  errorCategory: "Network error.",
                  failedPrompt: cleanText
                }
              : m
          )
        );
      }
    } finally {
      if (timeoutTimerRef.current) {
        clearTimeout(timeoutTimerRef.current);
        timeoutTimerRef.current = null;
      }
      abortControllerRef.current = null;
      isGeneratingRef.current = false;
      setIsGenerating(false);
    }
  };

  // One-Click Quick Actions
  const handleQuickAction = async (prompt) => {
    if (!isGeneratingRef.current) {
      await handleSend(prompt);
    }
  };

  // Remove failed error message on cancel
  const handleCancelError = (msgId) => {
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
  };

  if (profileLoading) {
    return (
      <div className="app-container">
        <Sidebar />
        <main className="main-content chat-main" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", color: "#64748B" }}>
            <div style={{
              width: "36px",
              height: "36px",
              border: "3px solid rgba(234, 88, 12, 0.2)",
              borderTop: "3px solid #EA580C",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 12px"
            }} />
            <p style={{ fontSize: "0.95rem" }}>Loading personalized AI assistant profile...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content chat-main">
        {/* Chat Header */}
        <div className="chat-header">
          <div className="chat-header-info">
            <div className="chat-ai-avatar">
              <span className="material-symbols-outlined" style={{ fontSize: "24px", color: "#FFFFFF" }}>auto_awesome</span>
            </div>
            <div>
              <h1 className="chat-title">GoalPilot AI Assistant</h1>
              <p className="chat-subtitle">
                Goal-aware mentor actively aligned with: <strong>{userGoal}</strong>
              </p>
            </div>
          </div>

          <div className="chat-status-badge">
            <span className="status-dot"></span>
            <span>Real-time Gemini Stream</span>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="chat-messages-container">
          {messages.map((msg) => {
            const isUser = msg.sender === "user";

            return (
              <div key={msg.id} className={`chat-message-row ${isUser ? "msg-user" : "msg-assistant"}`}>
                {!isUser && (
                  <div className="msg-avatar">
                    <span className="material-symbols-outlined">auto_awesome</span>
                  </div>
                )}

                <div className="msg-bubble">
                  {msg.fileAttachment && (
                    <div className="file-attachment-pill">
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>attach_file</span>
                      <span>{msg.fileAttachment}</span>
                    </div>
                  )}

                  {/* 19 & 20. ERROR STATE WITH RETRY & CANCEL */}
                  {msg.isError ? (
                    <div className="ai-error-box">
                      <div className="ai-error-header">
                        <span className="material-symbols-outlined error-icon">error_outline</span>
                        <span className="error-title">{msg.errorCategory || "AI is taking longer than expected."}</span>
                      </div>
                      <p className="error-desc">We could not receive a timely response from the Gemini service.</p>
                      <div className="ai-error-actions">
                        <button
                          type="button"
                          className="btn-retry"
                          onClick={() => {
                            handleCancelError(msg.id);
                            handleSend(msg.failedPrompt);
                          }}
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>refresh</span>
                          <span>Retry</span>
                        </button>
                        <button
                          type="button"
                          className="btn-cancel"
                          onClick={() => handleCancelError(msg.id)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : msg.text ? (
                    /* 4 & 17. STREAMED TEXT DISPLAY */
                    <div className="msg-text" style={{ whiteSpace: "pre-wrap" }}>
                      {msg.text}
                      {msg.isStreaming && <span className="streaming-cursor"></span>}
                    </div>
                  ) : (
                    /* 5. SHOW "THINKING" ONLY UNTIL FIRST TOKEN */
                    <div className="thinking-indicator">
                      <div className="thinking-spinner"></div>
                      <span className="thinking-label">GoalPilot AI is thinking...</span>
                    </div>
                  )}

                  {/* Suggestion Chips */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="msg-suggestions-grid">
                      {msg.suggestions.map((sug, sIdx) => (
                        <button
                          key={sIdx}
                          type="button"
                          className="suggestion-chip"
                          onClick={() => handleQuickAction(sug.prompt)}
                          disabled={isGenerating}
                        >
                          <span className="material-symbols-outlined sug-icon">{sug.icon}</span>
                          <div className="sug-content">
                            <span className="sug-title">{sug.title}</span>
                            <span className="sug-desc">{sug.subtitle}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>

        {/* 9 & 18. INPUT BAR WITH DEDICATED STOP & DISABLED SEND */}
        <div className="chat-input-bar">
          {isGenerating && (
            <div className="chat-generating-status-bar">
              <span className="generating-pulse-dot"></span>
              <span className="generating-status-text">GoalPilot AI is streaming your answer...</span>
              <button
                type="button"
                className="chat-stop-pill"
                onClick={handleStop}
                title="Stop Generating"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>stop_circle</span>
                <span>Stop generating</span>
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="chat-form"
          >
            <input
              type="text"
              className="chat-input"
              placeholder={isGenerating ? "GoalPilot AI is streaming response..." : `Ask about ${userGoal} syllabus, joining paths, eligibility, or preparation...`}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={isGenerating}
            />

            <button
              type="submit"
              className="btn-gp-primary chat-send-btn"
              disabled={isGenerating || (!inputVal.trim() && !attachedFile)}
              title={isGenerating ? "Generating answer..." : "Send Message"}
            >
              <span className="material-symbols-outlined">
                {isGenerating ? "hourglass_top" : "send"}
              </span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default AIChatAssistant;
