import React, { useState, useEffect } from "react";
import {
  PiggyBank, Plus, Trash2, X, Pencil,
  ChevronDown, ChevronUp, IndianRupee, LayoutGrid, Table,
  Info, TrendingUp, Target, Wallet, AlertTriangle
} from "lucide-react";
import axios from "axios";
import dayjs from "dayjs";

const API = "http://localhost:5000/api/savings";

const SavingTracker = ({ isDark }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?.id || user?.user_id;
  const headers = { Authorization: `Bearer ${token}` };

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showContribModal, setShowContribModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [expandedGoal, setExpandedGoal] = useState(null);
  const [contributions, setContributions] = useState({});
  const [availableSavings, setAvailableSavings] = useState(0);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [savingsInfo, setSavingsInfo] = useState({
    availableSavings: 0,
    isOverspent: false,
    deficit: 0
  });

  const [goalForm, setGoalForm] = useState({ goal_name: "", target_amount: "", deadline: "" });
  const [contribForm, setContribForm] = useState({
    amount: "", note: "", contributed_at: dayjs().format("YYYY-MM-DD")
  });

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/${userId}`, { headers });
      setGoals(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchAvailableSavings = async () => {
    try {
      const res = await axios.get(`${API}/available/${userId}`, { headers });
      setSavingsInfo(res.data);
      setAvailableSavings(res.data.availableSavings);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (userId) { fetchGoals(); fetchAvailableSavings(); }
  }, [userId]);

  const fetchContributions = async (goalId) => {
    try {
      const res = await axios.get(`${API}/contributions/${goalId}`, { headers });
      setContributions((prev) => ({ ...prev, [goalId]: res.data }));
    } catch (err) { console.error(err); }
  };

  const toggleExpand = (goalId) => {
    if (expandedGoal === goalId) { setExpandedGoal(null); }
    else {
      setExpandedGoal(goalId);
      if (!contributions[goalId]) fetchContributions(goalId);
    }
  };

  const handleGoalSubmit = async () => {
    if (!goalForm.goal_name || !goalForm.target_amount) return alert("Name and target are required");
    try {
      if (editingGoal) {
        await axios.put(`${API}/${editingGoal}`, goalForm, { headers });
      } else {
        await axios.post(API, { ...goalForm, user_id: userId }, { headers });
      }
      closeGoalModal();
      fetchGoals();
    } catch (err) { console.error(err); }
  };

  const openEditGoal = (goal) => {
    setGoalForm({
      goal_name: goal.goal_name,
      target_amount: goal.target_amount,
      deadline: goal.deadline ? dayjs(goal.deadline).format("YYYY-MM-DD") : "",
    });
    setEditingGoal(goal.goal_id);
    setShowGoalModal(true);
  };

  const closeGoalModal = () => {
    setShowGoalModal(false);
    setGoalForm({ goal_name: "", target_amount: "", deadline: "" });
    setEditingGoal(null);
  };

  const handleDeleteGoal = async (id) => {
    if (!window.confirm("Delete this goal and all contributions?")) return;
    try {
      await axios.delete(`${API}/${id}`, { headers });
      fetchGoals();
    } catch (err) { console.error(err); }
  };

  const handleContribSubmit = async () => {
    if (!contribForm.amount) return alert("Amount is required");
    if (Number(contribForm.amount) > Number(availableSavings)) {
      return alert(`Insufficient savings. Available: ₹${availableSavings.toLocaleString()}`);
    }
    try {
      await axios.post(`${API}/contributions`, { goal_id: selectedGoal, ...contribForm }, { headers });
      fetchGoals();
      fetchAvailableSavings();
      setShowContribModal(false);
      setContribForm({ amount: "", note: "", contributed_at: dayjs().format("YYYY-MM-DD") });
    } catch (err) { console.error(err); }
  };

  const handleDeleteContrib = async (contrib, goalId) => {
    try {
      await axios.delete(
        `${API}/contributions/${contrib.contribution_id}?amount=${contrib.amount}&goalId=${goalId}`,
        { headers }
      );
      fetchGoals();
      fetchAvailableSavings();
      if (expandedGoal === goalId) fetchContributions(goalId);
    } catch (err) { console.error(err); }
  };

  const estimateCompletion = (goal, contribList) => {
    if (!contribList || contribList.length < 2) return null;
    const sorted = [...contribList].sort((a, b) => new Date(a.contributed_at) - new Date(b.contributed_at));
    const days = dayjs(sorted[sorted.length - 1].contributed_at).diff(dayjs(sorted[0].contributed_at), "day");
    if (days === 0) return null;
    const avgPerDay = Number(goal.saved_amount) / days;
    if (avgPerDay <= 0) return null;
    const remaining = Number(goal.target_amount) - Number(goal.saved_amount);
    return dayjs().add(Math.ceil(remaining / avgPerDay), "day").format("MMM DD, YYYY");
  };

  const totalSaved = goals.reduce((s, g) => s + Number(g.saved_amount), 0);
  const totalTarget = goals.reduce((s, g) => s + Number(g.target_amount), 0);
  const totalRemaining = totalTarget - totalSaved;
  const completedGoals = goals.filter((g) => Number(g.saved_amount) >= Number(g.target_amount)).length;

  const t = isDark ? "text-white" : "text-gray-800";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const cardBg = isDark ? "bg-[#1a1d2e]" : "bg-white";
  const border = isDark ? "border-gray-700" : "border-gray-200";

  const selectedGoalData = goals.find((g) => g.goal_id === selectedGoal);

  return (
    <div className="space-y-6">

      {/* ── HOW IT WORKS BANNER ─────────────────────── */}
      <div className={`rounded-xl border p-4 ${isDark ? "bg-[#1a1d2e] border-violet-500/30" : "bg-violet-50 border-violet-200"}`}>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Info size={16} className="text-violet-400" />
            <span className={`text-sm font-semibold ${isDark ? "text-violet-300" : "text-violet-700"}`}>
              How Saving Tracker works
            </span>
          </div>
          <button
            onClick={() => setShowHowItWorks(!showHowItWorks)}
            className="text-xs text-violet-400 hover:text-violet-300"
          >
            {showHowItWorks ? "Hide" : "Show"}
          </button>
        </div>

        {showHowItWorks && (
          <div className={`mt-3 text-sm space-y-2 ${isDark ? "text-gray-300" : "text-gray-600"}`}>
            <p>
              <span className="text-green-400 font-semibold">Available Savings</span> =
              Your total Income minus total Expenses. This is the money you <em>can</em> allocate to goals.
            </p>
            <p>
              <span className="text-violet-400 font-semibold">Total Saved</span> =
              Money you've actually assigned to your saving goals so far.
            </p>
            <p>
              <span className="text-blue-400 font-semibold">How to save</span> =
              Click "+ Add Money" on any goal and enter an amount. It gets deducted from Available Savings and added to that goal.
            </p>
            <p>
              <span className="text-yellow-400 font-semibold">Estimated Completion</span> =
              Based on your average contribution pace, we predict when you'll hit the goal.
            </p>
          </div>
        )}
      </div>

      {/* ── SUMMARY CARDS ───────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

        {/* Available Savings */}
        <div className={`${cardBg} rounded-xl p-5 border ${border} relative`}>
          <div className="flex justify-between items-start mb-3">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <Wallet className="text-green-500" size={18} />
            </div>
          </div>
          <p className={`text-xs ${sub}`}>Available to Save</p>
          <h2 className="font-bold text-xl text-green-400 mt-1">
            ₹{Number(availableSavings).toLocaleString()}
          </h2>
          <p className={`text-xs mt-1 ${sub}`}>Income − Expenses</p>
        </div>

        {/* Total Saved */}
        <div className={`${cardBg} rounded-xl p-5 border ${border}`}>
          <div className="flex justify-between items-start mb-3">
            <div className="p-2 bg-violet-500/10 rounded-lg">
              <PiggyBank className="text-violet-500" size={18} />
            </div>
          </div>
          <p className={`text-xs ${sub}`}>Saved Towards Goals</p>
          <h2 className="font-bold text-xl text-violet-400 mt-1">
            ₹{totalSaved.toLocaleString()}
          </h2>
          <p className={`text-xs mt-1 ${sub}`}>Across {goals.length} goal{goals.length !== 1 ? "s" : ""}</p>
        </div>

        {/* Still Needed */}
        <div className={`${cardBg} rounded-xl p-5 border ${border}`}>
          <div className="flex justify-between items-start mb-3">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <Target className="text-orange-500" size={18} />
            </div>
          </div>
          <p className={`text-xs ${sub}`}>Still Needed</p>
          <h2 className="font-bold text-xl text-orange-400 mt-1">
            ₹{Math.max(totalRemaining, 0).toLocaleString()}
          </h2>
          <p className={`text-xs mt-1 ${sub}`}>To reach all targets</p>
        </div>

        {/* Goals Completed */}
        <div className={`${cardBg} rounded-xl p-5 border ${border}`}>
          <div className="flex justify-between items-start mb-3">
            <div className="p-2 bg-yellow-500/10 rounded-lg">
              <TrendingUp className="text-yellow-500" size={18} />
            </div>
          </div>
          <p className={`text-xs ${sub}`}>Goals Completed</p>
          <h2 className="font-bold text-xl text-yellow-400 mt-1">
            {completedGoals} / {goals.length}
          </h2>
          <p className={`text-xs mt-1 ${sub}`}>
            {goals.length > 0
              ? `${((completedGoals / goals.length) * 100).toFixed(0)}% done`
              : "No goals yet"}
          </p>
        </div>

      </div>
      {savingsInfo.isOverspent && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 flex items-start gap-3">
          <AlertTriangle className="text-red-400 mt-0.5 shrink-0" size={18} />
          <div>
            <p className="text-red-400 font-semibold text-sm">You're overspent by ₹{savingsInfo.deficit.toLocaleString()}</p>
            <p className="text-red-300/70 text-xs mt-1">
              Your expenses + saved goals exceed your income. Your existing contributions are safe,
              but you can't add more until your income covers your spending.
            </p>
          </div>
        </div>
      )}

      {/* ── OVERALL PROGRESS ─────────────────────────── */}
      {goals.length > 0 && (
        <div className={`${cardBg} rounded-xl p-5 border ${border}`}>
          <div className="flex justify-between items-center mb-3">
            <h3 className={`font-semibold ${t}`}>Overall Saving Progress</h3>
            <span className={`text-sm font-bold ${totalTarget > 0 ? "text-violet-400" : sub}`}>
              {totalTarget > 0 ? `${((totalSaved / totalTarget) * 100).toFixed(1)}%` : "0%"}
            </span>
          </div>
          <div className={`w-full h-3 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-violet-400 transition-all"
              style={{ width: `${totalTarget > 0 ? Math.min((totalSaved / totalTarget) * 100, 100) : 0}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs">
            <span className="text-violet-400">₹{totalSaved.toLocaleString()} saved</span>
            <span className={sub}>₹{totalTarget.toLocaleString()} total target</span>
          </div>
        </div>
      )}

      {/* ── TOOLBAR ──────────────────────────────────── */}
      <div className="flex justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          {["grid", "table"].map((mode) => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className={`p-2 rounded transition-all ${viewMode === mode
                ? "bg-violet-600 text-white"
                : isDark ? "bg-[#1a1d2e] text-gray-300" : "bg-white text-black"}`}>
              {mode === "grid" ? <LayoutGrid size={18} /> : <Table size={18} />}
            </button>
          ))}
        </div>
        <button
          onClick={() => { setEditingGoal(null); setGoalForm({ goal_name: "", target_amount: "", deadline: "" }); setShowGoalModal(true); }}
          className="bg-violet-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-violet-700">
          <Plus size={18} /> New Goal
        </button>
      </div>

      {loading && <p className={`text-center ${sub}`}>Loading...</p>}

      {!loading && goals.length === 0 && (
        <div className={`text-center py-16 rounded-xl ${cardBg}`}>
          <PiggyBank size={40} className="mx-auto text-gray-400 mb-3" />
          <p className="text-gray-400 font-medium">No saving goals yet</p>
          <p className={`text-sm mt-1 ${sub}`}>
            You have ₹{Number(availableSavings).toLocaleString()} available to start saving
          </p>
          <button onClick={() => setShowGoalModal(true)}
            className="mt-4 bg-violet-600 text-white px-5 py-2 rounded text-sm hover:bg-violet-700">
            Create your first goal
          </button>
        </div>
      )}

      {/* ── GRID VIEW ────────────────────────────────── */}
      {!loading && viewMode === "grid" && goals.length > 0 && (
        <div className="space-y-4">
          {goals.map((goal) => {
            const saved = Number(goal.saved_amount);
            const target = Number(goal.target_amount);
            const pct = target > 0 ? Math.min((saved / target) * 100, 100) : 0;
            const remaining = target - saved;
            const isCompleted = saved >= target;
            const isExpanded = expandedGoal === goal.goal_id;
            const contribList = contributions[goal.goal_id] || [];
            const estimated = estimateCompletion(goal, contribList);
            const isOverdue = goal.deadline && dayjs().isAfter(dayjs(goal.deadline)) && !isCompleted;

            return (
              <div key={goal.goal_id}
                className={`rounded-xl border ${isDark ? "bg-[#1a1d2e] border-gray-700" : "bg-white border-gray-200"}`}>
                <div className="p-5">

                  {/* Goal Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`font-bold text-lg ${t}`}>{goal.goal_name}</h3>
                        {isCompleted && (
                          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                            ✓ Completed!
                          </span>
                        )}
                        {isOverdue && !isCompleted && (
                          <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">
                            ⚠ Overdue
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3 mt-1">
                        {goal.deadline && (
                          <p className={`text-xs ${isOverdue ? "text-red-400" : sub}`}>
                            📅 Deadline: {dayjs(goal.deadline).format("DD MMM YYYY")}
                          </p>
                        )}
                        {estimated && !isCompleted && (
                          <p className="text-xs text-violet-400">
                            🎯 Est. completion: {estimated}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => openEditGoal(goal)}>
                        <Pencil size={15} className="text-blue-400 hover:text-blue-300" />
                      </button>
                      <button onClick={() => handleDeleteGoal(goal.goal_id)}>
                        <Trash2 size={15} className="text-red-400 hover:text-red-300" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className={`w-full h-4 rounded-full mb-2 ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                    <div
                      className={`h-full rounded-full transition-all relative ${isCompleted ? "bg-green-500" : "bg-violet-500"}`}
                      style={{ width: `${pct}%` }}
                    >
                      {pct > 15 && (
                        <span className="absolute right-2 top-0 text-white text-xs font-bold leading-4">
                          {pct.toFixed(0)}%
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Amount Details */}
                  <div className={`grid grid-cols-3 gap-3 mt-4 p-3 rounded-lg ${isDark ? "bg-[#111827]" : "bg-gray-50"}`}>
                    <div className="text-center">
                      <p className={`text-xs ${sub} mb-1`}>Saved</p>
                      <p className="font-bold text-green-400">₹{saved.toLocaleString()}</p>
                    </div>
                    <div className={`text-center border-x ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                      <p className={`text-xs ${sub} mb-1`}>Remaining</p>
                      <p className={`font-bold ${remaining <= 0 ? "text-green-400" : "text-orange-400"}`}>
                        ₹{Math.max(remaining, 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className={`text-xs ${sub} mb-1`}>Target</p>
                      <p className={`font-bold ${t}`}>₹{target.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    {!isCompleted && (
                      <button
                        onClick={() => { setSelectedGoal(goal.goal_id); setShowContribModal(true); }}
                        className="flex-1 py-2 text-sm rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-medium"
                      >
                        + Add Money to this Goal
                      </button>
                    )}
                    <button
                      onClick={() => toggleExpand(goal.goal_id)}
                      className={`flex items-center gap-1 px-4 py-2 text-sm rounded-lg border font-medium
                        ${isDark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}
                    >
                      History {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                {/* Contributions History */}
                {isExpanded && (
                  <div className={`border-t px-5 pb-5 ${isDark ? "border-gray-700" : "border-gray-100"}`}>
                    <p className={`text-sm font-semibold mt-4 mb-3 ${t}`}>Contribution History</p>
                    {contribList.length === 0 ? (
                      <p className={`text-sm ${sub}`}>No contributions yet — click "+ Add Money" to start saving!</p>
                    ) : (
                      <div className="space-y-2">
                        {contribList.map((c) => (
                          <div key={c.contribution_id}
                            className={`flex justify-between items-center p-3 rounded-lg ${isDark ? "bg-[#111827]" : "bg-gray-50"}`}>
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 bg-green-500/10 rounded-full">
                                <IndianRupee size={12} className="text-green-400" />
                              </div>
                              <div>
                                <p className="text-green-400 font-semibold text-sm">+₹{Number(c.amount).toLocaleString()}</p>
                                {c.note && <p className={`text-xs ${sub}`}>{c.note}</p>}
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <p className={`text-xs ${sub}`}>{dayjs(c.contributed_at).format("DD MMM YYYY")}</p>
                              <button onClick={() => handleDeleteContrib(c, goal.goal_id)}>
                                <Trash2 size={13} className="text-red-400 hover:text-red-300" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── TABLE VIEW ───────────────────────────────── */}
      {!loading && viewMode === "table" && goals.length > 0 && (
        <div className={`overflow-auto rounded-xl ${cardBg}`}>
          <table className="w-full">
            <thead>
              <tr className={isDark ? "text-gray-400" : "text-gray-600"}>
                {["Goal", "Target", "Saved", "Remaining", "Progress", "Deadline", "Status", "Action"].map((h) => (
                  <th key={h} className="p-3 text-center text-sm">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {goals.map((goal) => {
                const saved = Number(goal.saved_amount);
                const target = Number(goal.target_amount);
                const pct = target > 0 ? Math.min((saved / target) * 100, 100) : 0;
                const remaining = target - saved;
                const isCompleted = saved >= target;
                const isOverdue = goal.deadline && dayjs().isAfter(dayjs(goal.deadline)) && !isCompleted;
                const contribList = contributions[goal.goal_id] || [];
                const isExpanded = expandedGoal === goal.goal_id;

                return (
                  <React.Fragment key={goal.goal_id}>
                    <tr className={`text-center border-t ${isDark ? "border-gray-700 text-gray-300" : "border-gray-100 text-gray-700"}`}>
                      <td className={`p-3 font-medium text-left ${t}`}>{goal.goal_name}</td>
                      <td className="p-3">₹{target.toLocaleString()}</td>
                      <td className="p-3 text-green-400 font-semibold">₹{saved.toLocaleString()}</td>
                      <td className={`p-3 font-semibold ${remaining <= 0 ? "text-green-400" : "text-orange-400"}`}>
                        ₹{Math.max(remaining, 0).toLocaleString()}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2 justify-center">
                          <div className={`w-24 h-2.5 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                            <div className={`h-full rounded-full ${isCompleted ? "bg-green-500" : "bg-violet-500"}`}
                              style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs font-medium">{pct.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td className={`p-3 text-xs ${isOverdue ? "text-red-400" : sub}`}>
                        {goal.deadline ? dayjs(goal.deadline).format("DD MMM YYYY") : "-"}
                      </td>
                      <td className="p-3">
                        {isCompleted
                          ? <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">✓ Completed</span>
                          : isOverdue
                            ? <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">⚠ Overdue</span>
                            : <span className="text-xs bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">In Progress</span>
                        }
                      </td>
                      <td className="p-3">
                        <div className="flex justify-center gap-2 flex-wrap">
                          {!isCompleted && (
                            <button onClick={() => { setSelectedGoal(goal.goal_id); setShowContribModal(true); }}
                              className="text-xs bg-violet-600 hover:bg-violet-700 text-white px-2 py-1 rounded">
                              + Add
                            </button>
                          )}
                          <button onClick={() => openEditGoal(goal)}>
                            <Pencil size={15} className="text-blue-400 hover:text-blue-300" />
                          </button>
                          <button onClick={() => handleDeleteGoal(goal.goal_id)}>
                            <Trash2 size={15} className="text-red-400 hover:text-red-300" />
                          </button>
                          <button onClick={() => toggleExpand(goal.goal_id)}>
                            {isExpanded ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className={`border-t ${isDark ? "border-gray-700" : "border-gray-100"}`}>
                        <td colSpan={8} className={`px-6 py-4 ${isDark ? "bg-[#111827]" : "bg-gray-50"}`}>
                          <p className={`text-sm font-semibold mb-3 ${t}`}>
                            Contribution History — {goal.goal_name}
                          </p>
                          {contribList.length === 0 ? (
                            <p className={`text-sm ${sub}`}>No contributions yet</p>
                          ) : (
                            <table className="w-full text-sm">
                              <thead>
                                <tr className={isDark ? "text-gray-500" : "text-gray-400"}>
                                  <th className="text-left pb-2">Amount</th>
                                  <th className="text-left pb-2">Note</th>
                                  <th className="text-left pb-2">Date</th>
                                  <th className="text-left pb-2">Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {contribList.map((c) => (
                                  <tr key={c.contribution_id} className={`border-t ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                                    <td className="py-2 text-green-400 font-semibold">+₹{Number(c.amount).toLocaleString()}</td>
                                    <td className={`py-2 ${sub}`}>{c.note || "-"}</td>
                                    <td className={`py-2 ${sub}`}>{dayjs(c.contributed_at).format("DD MMM YYYY")}</td>
                                    <td className="py-2">
                                      <button onClick={() => handleDeleteContrib(c, goal.goal_id)}>
                                        <Trash2 size={13} className="text-red-400 hover:text-red-300" />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── GOAL MODAL ───────────────────────────────── */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className={`w-[90%] max-w-md rounded-xl p-6 ${cardBg}`}>
            <div className="flex justify-between mb-5">
              <h2 className={`font-bold text-xl ${t}`}>{editingGoal ? "Edit Goal" : "New Saving Goal"}</h2>
              <button onClick={closeGoalModal}><X className={isDark ? "text-white" : "text-gray-700"} /></button>
            </div>
            <div className="space-y-4">
              <input placeholder="Goal Name (e.g. Buy Laptop)" value={goalForm.goal_name}
                onChange={(e) => setGoalForm({ ...goalForm, goal_name: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black" />
              <input type="number" placeholder="Target Amount (₹)" value={goalForm.target_amount}
                onChange={(e) => setGoalForm({ ...goalForm, target_amount: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black" />
              <div>
                <label className={`text-sm mb-1 block ${sub}`}>Deadline (optional)</label>
                <input type="date" value={goalForm.deadline}
                  onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })}
                  className="w-full p-3 rounded bg-gray-100 text-black" />
              </div>
              <button onClick={handleGoalSubmit}
                className="w-full p-3 rounded bg-violet-600 text-white hover:bg-violet-700 font-medium">
                {editingGoal ? "Update Goal" : "Create Goal"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CONTRIBUTION MODAL ───────────────────────── */}
      {showContribModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className={`w-[90%] max-w-md rounded-xl p-6 ${cardBg}`}>
            <div className="flex justify-between mb-2">
              <h2 className={`font-bold text-xl ${t}`}>Add Money</h2>
              <button onClick={() => setShowContribModal(false)}>
                <X className={isDark ? "text-white" : "text-gray-700"} />
              </button>
            </div>

            {/* Context info */}
            {selectedGoalData && (
              <div className={`mb-4 p-3 rounded-lg ${isDark ? "bg-[#111827]" : "bg-gray-50"}`}>
                <p className={`text-xs ${sub} mb-1`}>Saving towards</p>
                <p className={`font-semibold ${t}`}>{selectedGoalData.goal_name}</p>
                <div className="flex justify-between mt-2 text-xs">
                  <span className="text-green-400">
                    Saved: ₹{Number(selectedGoalData.saved_amount).toLocaleString()}
                  </span>
                  <span className={sub}>
                    Target: ₹{Number(selectedGoalData.target_amount).toLocaleString()}
                  </span>
                </div>
                <div className={`mt-2 p-2 rounded ${isDark ? "bg-[#1a1d2e]" : "bg-white"} border ${border}`}>
                  <p className={`text-xs ${sub}`}>Available to contribute</p>
                  <p className="text-green-400 font-bold">₹{Number(availableSavings).toLocaleString()}</p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <input type="number"
                placeholder={`Amount (max ₹${Number(availableSavings).toLocaleString()})`}
                value={contribForm.amount}
                onChange={(e) => setContribForm({ ...contribForm, amount: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black" />
              <input placeholder="Note (optional e.g. 'Monthly saving')" value={contribForm.note}
                onChange={(e) => setContribForm({ ...contribForm, note: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black" />
              <div>
                <label className={`text-sm mb-1 block ${sub}`}>Date</label>
                <input type="date" value={contribForm.contributed_at}
                  onChange={(e) => setContribForm({ ...contribForm, contributed_at: e.target.value })}
                  className="w-full p-3 rounded bg-gray-100 text-black" />
              </div>
              <button onClick={handleContribSubmit}
                className="w-full p-3 rounded bg-violet-600 text-white hover:bg-violet-700 font-medium">
                Confirm — Add ₹{contribForm.amount ? Number(contribForm.amount).toLocaleString() : "0"} to Goal
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SavingTracker;