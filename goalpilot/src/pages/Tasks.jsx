import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { 
  getUserTasksFromFirestore, 
  addUserTaskToFirestore, 
  updateUserTaskInFirestore, 
  deleteUserTaskFromFirestore,
  getUserRoadmapFromFirestore,
  getUserDailyPlanFromFirestore,
  saveUserDailyPlanToFirestore
} from "../services/firebaseService";
import { fetchAIDailyPlan } from "../services/api";
import { buildUserAIContext } from "../utils/aiContextBuilder";
import "./Tasks.css";

function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Tasks() {
  const { user, firebaseUser, addXP } = useUser();
  const uid = firebaseUser?.uid || user?.uid;
  const userGoal = user?.primaryGoal || user?.selectedGoal || user?.goal || user?.targetRole || "Career Goal";

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingAIPlan, setGeneratingAIPlan] = useState(false);
  const [todayPlanExists, setTodayPlanExists] = useState(false);
  const [aiPlanError, setAiPlanError] = useState("");
  const [dynamicSchedule, setDynamicSchedule] = useState(null);
  const [aiFocusSummary, setAiFocusSummary] = useState("");
  const [newTaskInput, setNewTaskInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("High Priority");

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });

  useEffect(() => {
    let isMounted = true;
    async function loadTasksAndPlan() {
      const activeUid = uid || user?.uid || "guest_pilot";
      setLoading(true);
      setAiPlanError("");
      try {
        const todayStr = getLocalDateString();
        const userGoalVersion = user?.goalVersion || 1;
        // Check Firebase for today's saved plan and user's saved tasks
        const [savedPlan, userTasks] = await Promise.all([
          getUserDailyPlanFromFirestore(activeUid, todayStr, userGoal, userGoalVersion),
          getUserTasksFromFirestore(activeUid)
        ]);

        if (!isMounted) return;

        // If today's plan exists in Firebase, display it immediately
        if (savedPlan) {
          setTodayPlanExists(true);
          if (savedPlan.focusSummary) {
            setAiFocusSummary(savedPlan.focusSummary);
          }
          if (Array.isArray(savedPlan.schedule) && savedPlan.schedule.length > 0) {
            setDynamicSchedule(savedPlan.schedule);
          }
        } else {
          setTodayPlanExists(false);
        }

        // Display tasks
        if (userTasks && userTasks.length > 0) {
          setTasks(userTasks);
        } else if (savedPlan && Array.isArray(savedPlan.generatedPlan) && savedPlan.generatedPlan.length > 0) {
          setTasks(savedPlan.generatedPlan);
        } else {
          // Check active roadmap milestones for goal-aligned task starter across all goals
          const secondaryGoals = Array.isArray(user?.goals?.secondary)
            ? user.goals.secondary
            : (Array.isArray(user?.selectedGoals) ? user.selectedGoals.filter(g => g !== userGoal) : []);
          const rm = await getUserRoadmapFromFirestore(uid, userGoal, secondaryGoals, userGoalVersion);
          let roadmapTasks = [];

          if (rm?.phases && rm.phases.length > 0) {
            const activePhase = rm.phases.find(p => p.status === "In Progress") || rm.phases[0];
            if (activePhase?.milestones && activePhase.milestones.length > 0) {
              const uncompleted = activePhase.milestones.filter(m => !m.completed && !(user?.completedMilestones || []).includes(m.id));
              const selectedMs = uncompleted.length > 0 ? uncompleted.slice(0, 3) : activePhase.milestones.slice(0, 3);
              roadmapTasks = selectedMs.map((m, idx) => ({
                id: m.id || `phase_m_${idx}`,
                taskId: m.id || `phase_m_${idx}`,
                text: m.title,
                title: m.title,
                goal: m.supportingGoal || userGoal,
                category: "High Priority",
                due: "Today",
                completed: Boolean(m.completed)
              }));
            }
          }
          setTasks(roadmapTasks);
        }
      } catch (err) {
        console.error("Tasks load error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadTasksAndPlan();
    return () => { isMounted = false; };
  }, [uid, userGoal, user?.goals?.secondary, user?.selectedGoals, user?.goalVersion]);

  const handleGenerateAIPlan = async () => {
    const activeUid = uid || user?.uid || "guest_pilot";
    setGeneratingAIPlan(true);
    setAiPlanError("");
    try {
      const todayStr = getLocalDateString();
      const userContext = buildUserAIContext(user);
      userContext.primaryGoal = userGoal;
      const userGoalVersion = user?.goalVersion || 1;

      // Call configured Gemini API
      let planResult = null;
      try {
        planResult = await fetchAIDailyPlan(userContext);
      } catch (apiErr) {
        console.warn("fetchAIDailyPlan API call failed, generating resilient local daily plan:", apiErr);
      }

      // Fallback if API returned null or threw
      if (!planResult) {
        const secGoals = user?.goals?.secondary || (Array.isArray(user?.selectedGoals) ? user.selectedGoals.filter(g => g !== userGoal) : []);
        const fallbackTasks = [
          {
            id: `ai_task_${Date.now()}_0`,
            taskId: `ai_task_${Date.now()}_0`,
            title: `Master core milestone concepts for ${userGoal}`,
            text: `Master core milestone concepts for ${userGoal}`,
            goal: userGoal,
            estimatedMinutes: 45,
            priority: "High Priority",
            category: "High Priority",
            due: "Today",
            completed: false
          },
          {
            id: `ai_task_${Date.now()}_1`,
            taskId: `ai_task_${Date.now()}_1`,
            title: `Deep Work: practical application & exercises for ${userGoal}`,
            text: `Deep Work: practical application & exercises for ${userGoal}`,
            goal: userGoal,
            estimatedMinutes: 60,
            priority: "Deep Work",
            category: "Deep Work",
            due: "Today",
            completed: false
          }
        ];
        if (secGoals.length > 0) {
          secGoals.forEach((sg, idx) => {
            fallbackTasks.push({
              id: `ai_task_${Date.now()}_${idx + 2}`,
              taskId: `ai_task_${Date.now()}_${idx + 2}`,
              title: `Focused 30-min session on ${sg}`,
              text: `Focused 30-min session on ${sg}`,
              goal: sg,
              estimatedMinutes: 30,
              priority: "High Priority",
              category: "High Priority",
              due: "Today",
              completed: false
            });
          });
        }
        planResult = {
          focusSummary: `Targeted mastery plan for ${userGoal}${secGoals.length > 0 ? ` & ${secGoals.join(", ")}` : ""}`,
          tasks: fallbackTasks,
          schedule: [
            { time: "07:00 AM - 08:30 AM", activity: `Core Concept & Theory Review (${userGoal})`, category: "Core Review" },
            { time: "02:00 PM - 04:00 PM", activity: "Practical Exercises & Problem Sets", category: "Deep Work" },
            { time: "07:30 PM - 08:30 PM", activity: secGoals.length > 0 ? `Secondary Focus: ${secGoals[0]}` : "Revision, Milestone Wrap-up & AI Check", category: "Wrap-up" }
          ]
        };
      }
      
      const summary = planResult.focusSummary || `Today's Focus for ${userGoal}`;
      const planTasks = Array.isArray(planResult.tasks)
        ? planResult.tasks
        : (Array.isArray(planResult.generatedPlan) 
            ? planResult.generatedPlan 
            : (Array.isArray(planResult.checklistTasks) ? planResult.checklistTasks : []));
      const schedule = Array.isArray(planResult.schedule) ? planResult.schedule : [];

      // 1. Cache plan in Firebase under users/{activeUid}/dailyPlans/{date}
      await saveUserDailyPlanToFirestore(activeUid, {
        date: todayStr,
        goalId: userGoal,
        goal: userGoal,
        goalVersion: userGoalVersion,
        focusSummary: summary,
        generatedPlan: planTasks,
        schedule: schedule
      });

      // 2. Add tasks to Firestore users/{activeUid}/tasks
      const createdTasks = [];
      for (const pt of planTasks) {
        const taskObj = {
          text: pt.title || pt.text,
          title: pt.title || pt.text,
          goal: pt.goal || pt.targetGoal || userGoal,
          category: pt.category || (pt.priority === "Deep Work" ? "Deep Work" : "High Priority"),
          priority: pt.priority || "High Priority",
          estimatedMinutes: pt.estimatedMinutes || 30,
          due: "Today",
          completed: false
        };
        const created = await addUserTaskToFirestore(activeUid, taskObj);
        createdTasks.push(created);
      }

      // 3. Update React state immediately
      setAiFocusSummary(summary);
      if (schedule.length > 0) {
        setDynamicSchedule(schedule);
      }
      setTasks(prev => [...createdTasks, ...prev]);
      setTodayPlanExists(true);
    } catch (err) {
      console.error("Error generating AI daily plan:", err);
      setAiPlanError("Could not generate your AI Daily Plan. Please check your connection and retry.");
    } finally {
      setGeneratingAIPlan(false);
    }
  };

  const toggleTask = async (taskId, currentCompleted) => {
    const nextCompleted = !currentCompleted;
    setTasks(prev => prev.map(t => (t.taskId === taskId || t.id === taskId) ? { ...t, completed: nextCompleted } : t));

    if (uid) {
      await updateUserTaskInFirestore(uid, taskId, { completed: nextCompleted });
    }

    if (nextCompleted) {
      addXP(50);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;

    const taskData = {
      text: newTaskInput.trim(),
      title: newTaskInput.trim(),
      category: selectedCategory,
      due: "Due Today",
      completed: false,
      createdAt: new Date().toISOString()
    };

    const added = await addUserTaskToFirestore(uid, taskData);
    setTasks(prev => [added, ...prev]);
    setNewTaskInput("");
  };

  const handleDeleteTask = async (taskId, e) => {
    e.stopPropagation();
    setTasks(prev => prev.filter(t => t.taskId !== taskId && t.id !== taskId));
    if (uid) {
      await deleteUserTaskFromFirestore(uid, taskId);
    }
  };

  const highPriorityList = tasks.filter(t => t.category !== "Deep Work");
  const deepWorkList = tasks.filter(t => t.category === "Deep Work");

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content tasks-main">
        {/* Header */}
        <div className="tasks-header">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <div className="tasks-subhead">Today's Focus • {userGoal}</div>
              <h1 className="tasks-title">{todayFormatted}</h1>
              {aiFocusSummary && (
                <div style={{ fontSize: "0.88rem", color: "#C2410C", fontWeight: 600, marginTop: "4px" }}>
                  ✨ {aiFocusSummary}
                </div>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn-gp-secondary"
                onClick={handleGenerateAIPlan}
                disabled={generatingAIPlan}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  borderRadius: "999px",
                  padding: "8px 18px",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                  background: "#FFF7ED",
                  border: "1px solid #FDBA74",
                  color: "#9A3412",
                  fontWeight: 600
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>auto_awesome</span>
                {generatingAIPlan 
                  ? "Synthesizing AI Plan..." 
                  : todayPlanExists 
                    ? "✨ Regenerate AI Plan" 
                    : "Generate AI Daily Plan"}
              </button>

              <div style={{
                background: "#FFF7ED",
                border: "1px solid #FFEDD5",
                borderRadius: "16px",
                padding: "8px 18px",
                display: "flex",
                alignItems: "center",
                gap: "10px"
              }}>
                <span className="material-symbols-outlined" style={{ color: "#EA580C" }}>task_alt</span>
                <div>
                  <div style={{ fontSize: "0.78rem", color: "#9A3412", fontWeight: 700 }}>DAILY COMPLETION</div>
                  <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#EA580C" }}>
                    {completedCount} / {tasks.length} Completed
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Plan Error Alert with Retry */}
          {aiPlanError && (
            <div style={{
              background: "#FEF2F2",
              border: "1px solid #FCA5A5",
              color: "#991B1B",
              padding: "12px 18px",
              borderRadius: "12px",
              marginTop: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
              fontSize: "0.88rem"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span className="material-symbols-outlined" style={{ color: "#DC2626", fontSize: "20px" }}>error</span>
                <span>{aiPlanError}</span>
              </div>
              <button
                type="button"
                onClick={handleGenerateAIPlan}
                style={{
                  background: "#DC2626",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "8px",
                  padding: "6px 14px",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  cursor: "pointer"
                }}
              >
                Retry
              </button>
            </div>
          )}
        </div>

        {/* 2-Column Grid */}
        <div className="tasks-grid">
          
          {/* Left Column: Tasks */}
          <div className="tasks-left-col">

            {/* Input Bar */}
            <form onSubmit={handleAddTask} className="task-add-bar gp-card" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <span className="material-symbols-outlined add-icon">add_circle</span>
              <input
                type="text"
                className="task-add-input"
                placeholder={`Add task for ${userGoal}...`}
                value={newTaskInput}
                onChange={(e) => setNewTaskInput(e.target.value)}
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  background: "#F8FAFC",
                  border: "1px solid #CBD5E1",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  fontSize: "0.85rem",
                  color: "#334155"
                }}
              >
                <option value="High Priority">Priority</option>
                <option value="Deep Work">Deep Work</option>
              </select>
              <button type="submit" className="task-add-btn">Add</button>
            </form>

            {loading ? (
              <div style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>Loading today's tasks...</div>
            ) : tasks.length === 0 ? (
              <div className="gp-card" style={{ textAlign: "center", padding: "40px 20px" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "40px", color: "#CBD5E1", marginBottom: "8px" }}>checklist</span>
                <h3 style={{ fontSize: "1.05rem", color: "#1E293B", marginBottom: "6px" }}>No Tasks Scheduled For Today</h3>
                <p style={{ color: "#64748B", fontSize: "0.88rem", marginBottom: "16px" }}>Add your first task above, or generate an AI daily action plan tailored to your goal.</p>
                <button 
                  type="button" 
                  className="btn-gp-primary"
                  onClick={handleGenerateAIPlan}
                  disabled={generatingAIPlan}
                  style={{ borderRadius: "999px", padding: "9px 20px" }}
                >
                  {generatingAIPlan ? "Synthesizing AI Plan..." : "✨ Generate AI Daily Plan"}
                </button>
              </div>
            ) : (
              <>
                {/* High Priority Section */}
                <div className="task-section">
                  <div className="task-section-title">DAILY FOCUS TASKS ({highPriorityList.length})</div>

                  <div className="task-list">
                    {highPriorityList.map((t) => {
                      const tId = t.taskId || t.id;
                      return (
                        <div key={tId} className={`task-card-item gp-card ${t.completed ? "completed" : ""}`}>
                          <button 
                            type="button"
                            className={`task-checkbox ${t.completed ? "checked" : ""}`}
                            onClick={() => toggleTask(tId, t.completed)}
                            title={t.completed ? "Mark incomplete" : "Mark complete (+50 XP)"}
                          >
                            {t.completed && <span className="material-symbols-outlined check-mark">check</span>}
                          </button>

                          <div className="task-info-block" onClick={() => toggleTask(tId, t.completed)} style={{ cursor: "pointer" }}>
                            <span className="task-title-text">{t.text || t.title}</span>
                            {t.due && <span className="task-due-text">{t.due}</span>}
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            {t.goal && (
                              <span style={{
                                background: "#FFF7ED",
                                color: "#EA580C",
                                border: "1px solid #FFEDD5",
                                padding: "2px 8px",
                                borderRadius: "6px",
                                fontSize: "0.72rem",
                                fontWeight: 700
                              }}>
                                {t.goal}
                              </span>
                            )}
                            <span className="task-badge badge-work">Goal Task</span>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteTask(tId, e)}
                              style={{ background: "none", border: "none", color: "#94A3B8", cursor: "pointer", padding: "4px" }}
                              title="Delete task"
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>delete</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Deep Work Session Section */}
                {deepWorkList.length > 0 && (
                  <div className="task-section">
                    <div className="task-section-title">DEEP WORK SESSIONS ({deepWorkList.length})</div>

                    <div className="task-list">
                      {deepWorkList.map((t) => {
                        const tId = t.taskId || t.id;
                        return (
                          <div key={tId} className={`task-card-item gp-card ${t.completed ? "completed" : ""}`}>
                            <button 
                              type="button"
                              className={`task-checkbox ${t.completed ? "checked" : ""}`}
                              onClick={() => toggleTask(tId, t.completed)}
                              title={t.completed ? "Mark incomplete" : "Mark complete (+50 XP)"}
                            >
                              {t.completed && <span className="material-symbols-outlined check-mark">check</span>}
                            </button>

                            <div className="task-info-block" onClick={() => toggleTask(tId, t.completed)} style={{ cursor: "pointer" }}>
                              <span className="task-title-text">{t.text || t.title}</span>
                              {t.due && <span className="task-due-text">{t.due}</span>}
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                              {t.goal && (
                                <span style={{
                                  background: "#FFF7ED",
                                  color: "#EA580C",
                                  border: "1px solid #FFEDD5",
                                  padding: "2px 8px",
                                  borderRadius: "6px",
                                  fontSize: "0.72rem",
                                  fontWeight: 700
                                }}>
                                  {t.goal}
                                </span>
                              )}
                              <span className="task-badge badge-critical">Deep Work</span>
                              <button
                                type="button"
                                onClick={(e) => handleDeleteTask(tId, e)}
                                style={{ background: "none", border: "none", color: "#94A3B8", cursor: "pointer", padding: "4px" }}
                                title="Delete task"
                              >
                                <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>delete</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

          </div>

          {/* Right Column: Goal Study Plan Schedule */}
          <div className="tasks-right-col">
            <div className="gp-card schedule-card">
              <h2 className="schedule-title">Daily Study Routine for {userGoal}</h2>

              <div className="schedule-timeline">
                {dynamicSchedule && dynamicSchedule.length > 0 ? (
                  dynamicSchedule.map((item, idx) => (
                    <div key={idx} className={`sched-item ${idx === 0 ? "current" : ""}`}>
                      <div className="sched-node-col">
                        <div className={`sched-node ${idx === 0 ? "node-active" : "node-gray"}`}></div>
                        {idx < dynamicSchedule.length - 1 && <div className="sched-line"></div>}
                      </div>
                      <div className="sched-content">
                        <div className={`sched-time ${idx === 0 ? "time-active" : ""}`}>{item.time}</div>
                        <div className={`sched-box ${idx === 0 ? "box-orange" : idx % 2 === 1 ? "box-blue" : "box-gray"}`}>
                          <strong>{item.activity}</strong>
                          {item.category && <div style={{ fontSize: "0.78rem", opacity: 0.85, marginTop: "2px" }}>{item.category}</div>}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="sched-item">
                      <div className="sched-node-col">
                        <div className="sched-node"></div>
                        <div className="sched-line"></div>
                      </div>
                      <div className="sched-content">
                        <div className="sched-time">07:00 AM - 08:30 AM</div>
                        <div className="sched-box box-blue">
                          Core Concept & Theory Review
                        </div>
                      </div>
                    </div>

                    <div className="sched-item current">
                      <div className="sched-node-col">
                        <div className="sched-node node-active"></div>
                        <div className="sched-line"></div>
                      </div>
                      <div className="sched-content">
                        <div className="sched-time time-active">02:00 PM - 04:00 PM (Deep Block)</div>
                        <div className="sched-box box-orange">
                          Practical Exercises & Problem Sets
                        </div>
                      </div>
                    </div>

                    <div className="sched-item">
                      <div className="sched-node-col">
                        <div className="sched-node node-gray"></div>
                      </div>
                      <div className="sched-content">
                        <div className="sched-time">07:30 PM - 08:30 PM</div>
                        <div className="sched-box box-gray">
                          Revision, Milestone Wrap-up & AI Check
                        </div>
                      </div>
                    </div>
                  </>
                )}

              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default Tasks;
