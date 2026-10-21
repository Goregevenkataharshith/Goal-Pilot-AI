import React, { useState, useMemo } from "react";
import { GOAL_CATEGORIES, RAW_GOALS, searchGoals } from "../data/goalLibrary";
import "./GoalSelectionEngine.css";

function GoalSelectionEngine({
  initialSelectedGoals = [],
  initialPrimaryGoal = "",
  initialUserGoalsData = [],
  onSaveGoals,
  submitButtonText = "Complete Setup & Save Goals →",
  isSubmitting = false,
  showBackBtn = false,
  onBack
}) {
  // Normalize initial inputs
  const parseInitialSelected = () => {
    if (Array.isArray(initialSelectedGoals) && initialSelectedGoals.length > 0) {
      return initialSelectedGoals.map(g => typeof g === "string" ? g : (g.name || g.title));
    }
    if (initialPrimaryGoal) return [initialPrimaryGoal];
    return [];
  };

  const [selectedGoalTitles, setSelectedGoalTitles] = useState(parseInitialSelected());
  const [primaryGoalTitle, setPrimaryGoalTitle] = useState(
    initialPrimaryGoal || (parseInitialSelected()[0] || "")
  );

  // Sync initial inputs when user profile hydrates asynchronously
  React.useEffect(() => {
    if (initialPrimaryGoal && !primaryGoalTitle) {
      setPrimaryGoalTitle(initialPrimaryGoal);
    }
    if (Array.isArray(initialSelectedGoals) && initialSelectedGoals.length > 0 && selectedGoalTitles.length === 0) {
      setSelectedGoalTitles(initialSelectedGoals.map(g => typeof g === "string" ? g : (g.name || g.title)));
    }
  }, [initialPrimaryGoal, initialSelectedGoals]);
  
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [customInputText, setCustomInputText] = useState("");
  
  // Custom Goals stored in component state
  const [customGoals, setCustomGoals] = useState([]);
  
  // SMART modal state
  const [smartModalGoalTitle, setSmartModalGoalTitle] = useState(null);
  const [smartForm, setSmartForm] = useState({
    currentLevel: "Beginner",
    targetOutcome: "",
    timeline: "6 Months",
    dailyTime: "30 Minutes"
  });
  const [smartMap, setSmartMap] = useState({});

  // Custom Goal Form State (Requirement 3: Step 1 & 2)
  const [customGoalTitle, setCustomGoalTitle] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [customLevel, setCustomLevel] = useState("Beginner");
  const [customTargetDate, setCustomTargetDate] = useState("");
  const [customDailyMinutes, setCustomDailyMinutes] = useState(60);
  const [customProgress, setCustomProgress] = useState("Just starting out (0%)");
  const [customValidationError, setCustomValidationError] = useState("");
  const [isSubmittingCustom, setIsSubmittingCustom] = useState(false);
  const [customSuccessMsg, setCustomSuccessMsg] = useState("");

  // Quick filter chip suggestions
  const QUICK_CHIPS = ["Navy", "Python", "UPSC", "SSB", "Fitness", "Spoken English", "AI", "Banking", "React"];

  // Filtered goals list based on category & search query
  const filteredGoals = useMemo(() => {
    return searchGoals(searchQuery, activeCategory);
  }, [searchQuery, activeCategory]);

  // Select a goal card directly and set it as the Active Primary Goal
  const handleSelectGoalCard = (goalTitle) => {
    if (!goalTitle) return;
    setPrimaryGoalTitle(goalTitle);
    setSelectedGoalTitles(prev => {
      const clean = prev.filter(t => t !== "Create Your Own Custom Goal" && t !== "Create Your Own Goal");
      if (!clean.includes(goalTitle)) {
        return [...clean, goalTitle];
      }
      return clean;
    });
    if (customValidationError) setCustomValidationError("");
  };

  // Toggle Goal Selection
  const toggleGoalSelection = (goalTitle) => {
    if (selectedGoalTitles.includes(goalTitle)) {
      // Remove goal
      const nextList = selectedGoalTitles.filter(t => t !== goalTitle);
      setSelectedGoalTitles(nextList);
      
      // If we removed the primary goal, set new primary goal if list not empty
      if (primaryGoalTitle === goalTitle) {
        setPrimaryGoalTitle(nextList.length > 0 ? nextList[0] : "");
      }
    } else {
      // Add goal and make it the primary focus
      const nextList = [...selectedGoalTitles, goalTitle];
      setSelectedGoalTitles(nextList);
      setPrimaryGoalTitle(goalTitle);
    }
  };

  // Set Primary Goal
  const handleSetPrimary = (goalTitle) => {
    if (!selectedGoalTitles.includes(goalTitle)) {
      setSelectedGoalTitles(prev => [...prev, goalTitle]);
    }
    setPrimaryGoalTitle(goalTitle);
  };

  // Validate custom goal input (Requirement 3: Step 2)
  const validateCustomGoal = () => {
    const trimmed = customGoalTitle.trim();
    if (!trimmed) {
      setCustomValidationError("Please enter the goal you would like to achieve.");
      return null;
    }
    if (trimmed.length < 3) {
      setCustomValidationError("Goal title must be at least 3 characters long.");
      return null;
    }
    if (trimmed.length > 140) {
      setCustomValidationError("Goal title must be under 140 characters.");
      return null;
    }
    // Reject repeated punctuation or garbage inputs
    if (/^[^\w\s]+$/.test(trimmed) || /^(.)\1{4,}$/.test(trimmed)) {
      setCustomValidationError("Please enter a meaningful goal (e.g. 'Become an Indian Navy officer' or 'Learn Full-Stack Development').");
      return null;
    }
    setCustomValidationError("");
    return trimmed;
  };

  // Add Custom Goal to selected list (Step 1 & 2)
  const handleAddCustomGoalToList = (e) => {
    if (e) e.preventDefault();
    const validatedTitle = validateCustomGoal();
    if (!validatedTitle) return;

    const customMeta = {
      isCustom: true,
      title: validatedTitle,
      name: validatedTitle,
      description: customDescription.trim(),
      currentLevel: customLevel,
      targetDate: customTargetDate || null,
      dailyAvailableMinutes: Number(customDailyMinutes),
      currentProgress: customProgress,
      timeline: customTargetDate ? `By ${customTargetDate}` : "6 Months",
      dailyTime: `${customDailyMinutes} Minutes`
    };

    setSmartMap(prev => ({
      ...prev,
      [validatedTitle]: customMeta
    }));

    // Filter out placeholder card text if user previously clicked it
    setSelectedGoalTitles(prev => {
      const filtered = prev.filter(t => t !== "Create Your Own Custom Goal" && t !== "Create Your Own Goal");
      if (!filtered.includes(validatedTitle)) {
        return [...filtered, validatedTitle];
      }
      return filtered;
    });

    setCustomGoals(prev => Array.from(new Set([...prev, validatedTitle])));
    
    // Automatically make the user's custom goal their primary focus
    setPrimaryGoalTitle(validatedTitle);

    setCustomSuccessMsg(`"${validatedTitle}" set as your Primary Goal!`);
    setTimeout(() => setCustomSuccessMsg(""), 4000);
    setCustomGoalTitle("");
    setCustomDescription("");
  };

  // Direct Create Custom Goal & Generate Roadmap (Requirement 3: Step 3, 4, 5)
  const handleDirectCreateAndGenerate = async (e) => {
    if (e) e.preventDefault();
    if (isSubmittingCustom || isSubmitting) return;

    const validatedTitle = validateCustomGoal();
    if (!validatedTitle) return;

    setIsSubmittingCustom(true);

    const customGoalData = {
      title: validatedTitle,
      name: validatedTitle,
      description: customDescription.trim() || `Mastery and preparation for ${validatedTitle}`,
      currentLevel: customLevel,
      targetDate: customTargetDate || null,
      dailyAvailableMinutes: Number(customDailyMinutes),
      currentProgress: customProgress,
      progress: 0,
      type: "custom",
      status: "active",
      isPrimary: true
    };

    const userGoalItem = {
      title: validatedTitle,
      name: validatedTitle,
      category: "Custom Goal",
      isPrimary: true,
      isCustom: true,
      smartDetails: customGoalData,
      customGoalDetails: customGoalData
    };

    try {
      if (onSaveGoals) {
        await onSaveGoals([validatedTitle], validatedTitle, [userGoalItem], customGoalData);
      }
    } catch (err) {
      console.error("Direct custom goal creation error:", err);
      setCustomValidationError("Failed to create goal. Please try again.");
    } finally {
      setIsSubmittingCustom(false);
    }
  };

  // Open SMART Refinement Modal
  const openSmartModal = (goalTitle) => {
    setSmartModalGoalTitle(goalTitle);
    const existing = smartMap[goalTitle] || {};
    setSmartForm({
      currentLevel: existing.currentLevel || "Beginner",
      targetOutcome: existing.targetOutcome || existing.description || `Master ${goalTitle}`,
      timeline: existing.timeline || (existing.targetDate ? `By ${existing.targetDate}` : "6 Months"),
      dailyTime: existing.dailyTime || `${existing.dailyAvailableMinutes || 30} Minutes`
    });
  };

  // Save SMART Refinement
  const handleSaveSmartModal = (e) => {
    e.preventDefault();
    if (!smartModalGoalTitle) return;
    setSmartMap(prev => ({
      ...prev,
      [smartModalGoalTitle]: { ...smartForm }
    }));
    setSmartModalGoalTitle(null);
  };

  // Handle Submit Form
  const handleSubmit = (e) => {
    if (e) e.preventDefault();

    let effectivePrimary = primaryGoalTitle;
    let effectiveSelected = [...selectedGoalTitles];
    let customPayload = null;

    // Check if user has entered custom text in customGoalTitle input but hasn't clicked "+ Add to Goal List"
    if (customGoalTitle.trim()) {
      const validated = validateCustomGoal();
      if (!validated) return; // Validation error already set by validateCustomGoal
      effectivePrimary = validated;
      effectiveSelected = Array.from(new Set([validated, ...effectiveSelected]));
      customPayload = {
        title: validated,
        name: validated,
        description: customDescription.trim() || `Mastery and progression for ${validated}`,
        currentLevel: customLevel,
        targetDate: customTargetDate || null,
        dailyAvailableMinutes: Number(customDailyMinutes),
        currentProgress: customProgress,
        progress: 0,
        type: "custom",
        status: "active",
        isPrimary: true
      };
    }

    // Clean out placeholder card text
    const cleanSelected = effectiveSelected.filter(t => t !== "Create Your Own Custom Goal" && t !== "Create Your Own Goal");
    
    // If user selected "custom" category but did not enter a custom goal
    if (activeCategory === "custom" && !customGoalTitle.trim() && cleanSelected.length === 0) {
      setCustomValidationError("Please enter the goal you would like to achieve.");
      const inputEl = document.getElementById("custom-goal-title-input");
      if (inputEl) {
        inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
        inputEl.focus();
      }
      return;
    }

    if (cleanSelected.length === 0) {
      alert("Please select or enter at least one goal to continue.");
      return;
    }

    const finalPrimary = (effectivePrimary && effectivePrimary !== "Create Your Own Custom Goal" && effectivePrimary !== "Create Your Own Goal")
      ? effectivePrimary 
      : cleanSelected[0];

    // Build structured UserGoals array
    const userGoalsData = cleanSelected.map(title => {
      const rawMatch = RAW_GOALS.find(g => g.name === title && g.id !== "custom_goal_option");
      const isPrimary = title === finalPrimary;
      const isCustom = !rawMatch || customGoals.includes(title) || Boolean(smartMap[title]?.isCustom) || (title === effectivePrimary && Boolean(customPayload));
      const smartDetails = smartMap[title] || (isCustom && customPayload ? customPayload : null);

      return {
        title,
        name: title,
        category: rawMatch ? rawMatch.categoryName : "Custom Goal",
        isPrimary,
        isCustom,
        smartDetails,
        customGoalDetails: isCustom ? (smartDetails || { title, type: "custom", isPrimary }) : null
      };
    });

    const activeCustomGoalData = customPayload || smartMap[finalPrimary] || (userGoalsData.find(g => g.isPrimary && g.isCustom)?.customGoalDetails) || null;

    if (onSaveGoals) {
      onSaveGoals(cleanSelected, finalPrimary, userGoalsData, activeCustomGoalData);
    }
  };

  return (
    <div className="gse-container">
      
      {/* 🔍 1. Live Search Bar & Quick Chips */}
      <div className="gse-search-section">
        <div className="gse-search-bar-wrap">
          <span className="material-symbols-outlined gse-search-icon">search</span>
          <input
            type="text"
            className="gse-search-input"
            placeholder="Search goals across 15+ categories (e.g., 'Navy', 'UPSC', 'Python', 'Fitness', 'Spoken English')..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="gse-search-clear" onClick={() => setSearchQuery("")}>
              ✕
            </button>
          )}
        </div>

        <div className="gse-quick-chips">
          <span className="gse-quick-lbl">Popular searches:</span>
          {QUICK_CHIPS.map(chip => (
            <button
              key={chip}
              type="button"
              className="gse-chip-btn"
              onClick={() => {
                setSearchQuery(chip);
                setActiveCategory("all");
              }}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* 🏷️ 2. Category Navigation Pills */}
      <div className="gse-category-nav">
        {GOAL_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            type="button"
            className={`gse-cat-pill ${activeCategory === cat.id ? "active" : ""}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <span>{cat.name}</span>
            <span className="gse-cat-count">{cat.count}</span>
          </button>
        ))}
      </div>

      {/* 📋 3. Selected Goals Floating Summary Bar */}
      {selectedGoalTitles.length > 0 && (
        <div className="gse-selected-bar">
          <div className="gse-selected-header">
            <div className="gse-selected-title-group">
              <span style={{ fontSize: "20px" }}>🎯</span>
              <strong style={{ fontSize: "1.05rem" }}>Your Selected Goals</strong>
              <span className="gse-selected-badge">{selectedGoalTitles.length} Selected</span>
            </div>
            <div style={{ fontSize: "0.85rem", opacity: 0.8 }}>
              Primary Goal: <span style={{ color: "#38bdf8", fontWeight: 700 }}>{primaryGoalTitle || selectedGoalTitles[0]}</span>
            </div>
          </div>

          <div className="gse-selected-pills-row">
            {selectedGoalTitles.map(title => {
              const isPrimary = title === primaryGoalTitle;
              const isSmartConfigured = Boolean(smartMap[title]);

              return (
                <div
                  key={title}
                  className={`gse-selected-item-tag ${isPrimary ? "is-primary" : ""}`}
                >
                  <span>{isPrimary ? "⭐" : "☑"} {title}</span>

                  {!isPrimary && (
                    <button
                      type="button"
                      className="gse-tag-primary-btn"
                      onClick={() => handleSetPrimary(title)}
                      title="Set as Primary Goal"
                    >
                      Make Primary
                    </button>
                  )}

                  <button
                    type="button"
                    className="gse-tag-smart-btn"
                    onClick={() => openSmartModal(title)}
                    title="Structure as SMART Goal"
                  >
                    {isSmartConfigured ? "⚙️ SMART Configured" : "+ SMART Refine"}
                  </button>

                  <button
                    type="button"
                    className="gse-tag-remove-btn"
                    onClick={() => toggleGoalSelection(title)}
                    title="Remove Goal"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ➕ 4. Create Your Own Custom Goal Card (Requirement 3: Step 1 & Step 2) */}
      <div className="gse-custom-card" id="custom-goal-creation-box">
        <div className="gse-custom-header">
          <div className="gse-custom-badge-icon">
            <span style={{ fontSize: "24px" }}>🎯</span>
          </div>
          <div>
            <h3 className="gse-custom-title">Create Your Own Goal</h3>
            <p className="gse-custom-subtitle">
              Enter any personal, academic, fitness, military, exam, or professional target. GoalPilot AI will synthesize a personalized roadmap.
            </p>
          </div>
        </div>

        {customValidationError && (
          <div className="gse-custom-alert gse-alert-error" role="alert">
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>warning</span>
            <span>{customValidationError}</span>
          </div>
        )}

        {customSuccessMsg && (
          <div className="gse-custom-alert gse-alert-success" role="status">
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>check_circle</span>
            <span>{customSuccessMsg}</span>
          </div>
        )}

        <form onSubmit={handleAddCustomGoalToList} className="gse-custom-form-body">
          {/* Main Required Question */}
          <div className="gse-custom-field-group">
            <label htmlFor="custom-goal-title-input" className="gse-custom-label">
              What goal would you like to achieve? <span className="gse-required-mark">*</span>
            </label>
            <input
              id="custom-goal-title-input"
              type="text"
              className={`gse-custom-input ${customValidationError ? "has-error" : ""}`}
              placeholder="Example: Become an Indian Navy officer, improve communication skills, learn full-stack development, or prepare for competitive examinations."
              value={customGoalTitle}
              onChange={(e) => {
                setCustomGoalTitle(e.target.value);
                if (customValidationError) setCustomValidationError("");
              }}
              disabled={isSubmitting || isSubmittingCustom}
              maxLength={150}
            />
          </div>

          {/* Optional Details Grid */}
          <div className="gse-custom-details-grid">
            {/* Description */}
            <div className="gse-custom-field-group gse-col-span-full">
              <label htmlFor="custom-goal-desc-input" className="gse-custom-label">
                Goal Description <span className="gse-optional-text">(Optional)</span>
              </label>
              <textarea
                id="custom-goal-desc-input"
                className="gse-custom-textarea"
                rows={2}
                placeholder="Prepare for the required selection process, exams, or key milestones..."
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                disabled={isSubmitting || isSubmittingCustom}
              />
            </div>

            {/* Current Level */}
            <div className="gse-custom-field-group">
              <label htmlFor="custom-goal-level-select" className="gse-custom-label">
                Current Skill / Experience Level <span className="gse-optional-text">(Optional)</span>
              </label>
              <select
                id="custom-goal-level-select"
                className="gse-custom-select"
                value={customLevel}
                onChange={(e) => setCustomLevel(e.target.value)}
                disabled={isSubmitting || isSubmittingCustom}
              >
                <option value="Beginner">Beginner (Starting from scratch)</option>
                <option value="Intermediate">Intermediate (Basic knowledge/drills)</option>
                <option value="Advanced">Advanced (Refining mastery & speed)</option>
              </select>
            </div>

            {/* Target Date */}
            <div className="gse-custom-field-group">
              <label htmlFor="custom-goal-date-input" className="gse-custom-label">
                Target Completion Date <span className="gse-optional-text">(Optional)</span>
              </label>
              <input
                id="custom-goal-date-input"
                type="date"
                className="gse-custom-select"
                value={customTargetDate}
                onChange={(e) => setCustomTargetDate(e.target.value)}
                disabled={isSubmitting || isSubmittingCustom}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>

            {/* Daily Available Time */}
            <div className="gse-custom-field-group">
              <label htmlFor="custom-goal-time-select" className="gse-custom-label">
                Available Daily Time <span className="gse-optional-text">(Optional)</span>
              </label>
              <select
                id="custom-goal-time-select"
                className="gse-custom-select"
                value={customDailyMinutes}
                onChange={(e) => setCustomDailyMinutes(Number(e.target.value))}
                disabled={isSubmitting || isSubmittingCustom}
              >
                <option value={30}>30 Minutes / Day</option>
                <option value={60}>60 Minutes (1 Hour) / Day</option>
                <option value={90}>90 Minutes (1.5 Hours) / Day</option>
                <option value={120}>120 Minutes (2 Hours) / Day</option>
                <option value={180}>180 Minutes (3+ Hours) / Day</option>
              </select>
            </div>

            {/* Current Progress */}
            <div className="gse-custom-field-group">
              <label htmlFor="custom-goal-progress-select" className="gse-custom-label">
                Current Progress <span className="gse-optional-text">(Optional)</span>
              </label>
              <select
                id="custom-goal-progress-select"
                className="gse-custom-select"
                value={customProgress}
                onChange={(e) => setCustomProgress(e.target.value)}
                disabled={isSubmitting || isSubmittingCustom}
              >
                <option value="Just starting out (0%)">Just starting out (0%)</option>
                <option value="Basic fundamentals covered (25%)">Basic fundamentals covered (25%)</option>
                <option value="Halfway through preparation (50%)">Halfway through preparation (50%)</option>
                <option value="Advanced revision & practice (75%)">Advanced revision & practice (75%)</option>
              </select>
            </div>
          </div>

          {/* Form Action Controls */}
          <div className="gse-custom-btn-row">
            <button
              type="submit"
              className="gse-custom-secondary-btn"
              disabled={isSubmitting || isSubmittingCustom || !customGoalTitle.trim()}
            >
              + Add to Goal List
            </button>

            <button
              type="button"
              className="gse-custom-primary-btn"
              onClick={handleDirectCreateAndGenerate}
              disabled={isSubmitting || isSubmittingCustom || !customGoalTitle.trim()}
            >
              {isSubmittingCustom ? "Synthesizing AI Roadmap..." : "🎯 Create Goal & Generate Roadmap →"}
            </button>
          </div>
        </form>
      </div>

      {/* 🎴 5. Goal Cards Grid */}
      <div className="gse-goals-grid">
        {filteredGoals.map(goal => {
          const isSelected = selectedGoalTitles.includes(goal.name);
          const isPrimary = goal.name === primaryGoalTitle;

          return (
            <div
              key={goal.id}
              className={`gse-goal-card ${isSelected ? "selected" : ""} ${isPrimary ? "primary" : ""}`}
              onClick={() => {
                if (goal.id === "custom_goal_option") {
                  setActiveCategory("custom");
                  const inputEl = document.getElementById("custom-goal-title-input");
                  if (inputEl) {
                    inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
                    inputEl.focus();
                  }
                  return;
                }
                handleSelectGoalCard(goal.name);
              }}
            >
              <div className="gse-card-top">
                <div className="gse-card-icon">{goal.icon}</div>
                <div className="gse-checkbox">
                  {isSelected && "✓"}
                </div>
              </div>

              <div>
                <h4 className="gse-card-title">{goal.name}</h4>
                <p className="gse-card-desc">{goal.description}</p>
              </div>

              <div className="gse-card-meta">
                <span className="gse-meta-tag">{goal.subcategory || goal.categoryName}</span>
                {isPrimary ? (
                  <span className="gse-primary-badge">⭐ Primary Goal</span>
                ) : isSelected ? (
                  <span style={{ color: "#4f46e5", fontWeight: 600 }}>Selected</span>
                ) : (
                  <span>{goal.estimatedDuration || "Flexible"}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ⚙️ 6. SMART Goal Refinement Modal */}
      {smartModalGoalTitle && (
        <div className="gse-modal-backdrop">
          <div className="gse-modal-box">
            <h3 className="gse-modal-title">⚙️ Structure SMART Goal</h3>
            <p className="gse-modal-sub">
              Refine <strong>{smartModalGoalTitle}</strong> into a structured target.
            </p>

            <form onSubmit={handleSaveSmartModal}>
              <div className="gse-form-group">
                <label>Current Proficiency Level</label>
                <select
                  className="gse-form-select"
                  value={smartForm.currentLevel}
                  onChange={(e) => setSmartForm({ ...smartForm, currentLevel: e.target.value })}
                >
                  <option value="Beginner">Beginner (Starting from scratch)</option>
                  <option value="Intermediate">Intermediate (Basic knowledge)</option>
                  <option value="Advanced">Advanced (Refining mastery)</option>
                </select>
              </div>

              <div className="gse-form-group">
                <label>Target Outcome</label>
                <input
                  type="text"
                  className="gse-form-input"
                  placeholder="e.g. Confident Conversational, Score 95%+, Clear SSB"
                  value={smartForm.targetOutcome}
                  onChange={(e) => setSmartForm({ ...smartForm, targetOutcome: e.target.value })}
                  required
                />
              </div>

              <div className="gse-form-group">
                <label>Target Timeline</label>
                <select
                  className="gse-form-select"
                  value={smartForm.timeline}
                  onChange={(e) => setSmartForm({ ...smartForm, timeline: e.target.value })}
                >
                  <option value="1 Month">1 Month</option>
                  <option value="3 Months">3 Months</option>
                  <option value="6 Months">6 Months</option>
                  <option value="1 Year">1 Year</option>
                </select>
              </div>

              <div className="gse-form-group">
                <label>Daily Time Commitment</label>
                <select
                  className="gse-form-select"
                  value={smartForm.dailyTime}
                  onChange={(e) => setSmartForm({ ...smartForm, dailyTime: e.target.value })}
                >
                  <option value="15 Minutes">15 Minutes / Day</option>
                  <option value="30 Minutes">30 Minutes / Day</option>
                  <option value="1 Hour">1 Hour / Day</option>
                  <option value="2 Hours+">2+ Hours / Day</option>
                </select>
              </div>

              <div className="gse-modal-btn-row">
                <button
                  type="button"
                  className="btn-gp-secondary"
                  onClick={() => setSmartModalGoalTitle(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-gp-primary">
                  Save SMART Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🚀 7. Footer Action Controls */}
      <div className="gse-footer-row">
        <div>
          {showBackBtn && (
            <button
              type="button"
              className="btn-gp-secondary"
              onClick={onBack}
              disabled={isSubmitting}
            >
              ← Back
            </button>
          )}
        </div>

        <button
          type="button"
          className="gse-btn-primary"
          onClick={handleSubmit}
          disabled={isSubmitting || selectedGoalTitles.length === 0}
        >
          {isSubmitting ? "Synthesizing AI Masterplan..." : submitButtonText}
        </button>
      </div>

    </div>
  );
}

export default GoalSelectionEngine;
