import React, { useState, useEffect } from "react";
import { Target, Plus, Trash2, X, AlertTriangle, Pencil, CheckCircle, TrendingUp, LayoutGrid, Table } from "lucide-react";
import axios from "axios";
import { DatePicker } from "antd";
import dayjs from "dayjs";

const categories = [
  "Rent", "Food", "Transport", "Shopping", "Bills",
  "Health", "Education", "Investment", "Entertainment", "Others",
];

const API = "http://localhost:5000/api/budget";

const BudgetPlanner = ({ isDark }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?.id;
  const headers = { Authorization: `Bearer ${token}` };

  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [form, setForm] = useState({ category: "Food", amount: "" });
  const [totalSpent, setTotalSpent] = useState(0);
  const month = selectedDate.month() + 1;
  const year = selectedDate.year();

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/${userId}/${month}/${year}`, { headers });
      setBudgets(res.data.budgets);
      setTotalSpent(res.data.totalSpent);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };
  useEffect(() => { if (userId) fetchBudgets(); }, [userId, selectedDate]);

  const handleSave = async () => {
    if (!form.amount) return alert("Amount is required");
    try {
      if (editingBudget) {
        // reuse setBudget endpoint (upsert handles it)
        await axios.post(API, {
          user_id: userId,
          category: form.category,
          amount: form.amount,
          month, year,
        }, { headers });
      } else {
        await axios.post(API, {
          user_id: userId,
          category: form.category,
          amount: form.amount,
          month, year,
        }, { headers });
      }
      closeModal();
      fetchBudgets();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this budget?")) return;
    try {
      await axios.delete(`${API}/${id}`, { headers });
      fetchBudgets();
    } catch (err) { console.error(err); }
  };

  const openEdit = (b) => {
    setForm({ category: b.category, amount: b.amount });
    setEditingBudget(b.budget_id);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({ category: "Food", amount: "" });
    setEditingBudget(null);
  };

  const totalBudgeted = budgets.reduce((s, b) => s + Number(b.amount), 0);
  const totalRemaining = totalBudgeted - totalSpent;

  const getStatus = (budget, spent) => {
    const pct = budget > 0 ? (spent / budget) * 100 : 0;
    if (pct >= 100) return { color: "bg-red-500", text: "text-red-400", label: "Exceeded", icon: <AlertTriangle size={14} /> };
    if (pct >= 80) return { color: "bg-orange-500", text: "text-orange-400", label: "Warning", icon: <AlertTriangle size={14} /> };
    return { color: "bg-green-500", text: "text-green-400", label: "On Track", icon: <CheckCircle size={14} /> };
  };

  const card = `p-5 rounded-xl ${isDark ? "bg-[#1a1d2e]" : "bg-white text-black font-semibold"}`;

  return (
    <div className="space-y-6">

      {/* Summary */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className={card}>
          <Target className="text-violet-500 mb-2" />
          <p className={isDark ? "text-gray-400" : "text-gray-600"}>Total Budgeted</p>
          <h2 className="font-bold text-2xl">₹{totalBudgeted.toLocaleString()}</h2>
        </div>
        <div className={card}>
          <TrendingUp className="text-red-500 mb-2" />
          <p className={isDark ? "text-gray-400" : "text-gray-600"}>Total Spent</p>
          <h2 className="font-bold text-2xl">₹{totalSpent.toLocaleString()}</h2>
        </div>
        <div className={card}>
          <CheckCircle className="text-green-500 mb-2" />
          <p className={isDark ? "text-gray-400" : "text-gray-600"}>Remaining</p>
          <h2 className={`font-bold text-2xl ${totalRemaining < 0 ? "text-red-400" : "text-green-400"}`}>
            ₹{totalRemaining.toLocaleString()}
          </h2>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          {["grid", "table"].map((mode) => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className={`p-2 rounded transition-all ${viewMode === mode ? "bg-violet-600 text-white" : isDark ? "bg-[#1a1d2e] text-gray-300" : "bg-white text-black"}`}>
              {mode === "grid" ? <LayoutGrid size={18} /> : <Table size={18} />}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <DatePicker picker="month" value={selectedDate} onChange={setSelectedDate} />
          <button onClick={() => setShowModal(true)}
            className="bg-violet-600 text-white px-4 py-2 rounded flex items-center gap-2">
            <Plus size={18} /> Set Budget
          </button>
        </div>
      </div>

      {loading && <p className={`text-center ${isDark ? "text-gray-400" : "text-gray-500"}`}>Loading...</p>}

      {/* Empty state */}
      {!loading && budgets.length === 0 && (
        <div className={`text-center py-16 rounded-xl ${isDark ? "bg-[#1a1d2e]" : "bg-white"}`}>
          <Target size={40} className="mx-auto text-gray-400 mb-3" />
          <p className="text-gray-400">No budgets set for this month</p>
          <button onClick={() => setShowModal(true)}
            className="mt-4 bg-violet-600 text-white px-4 py-2 rounded text-sm">
            Set your first budget
          </button>
        </div>
      )}

      {/* Grid View */}
      {!loading && viewMode === "grid" && budgets.length > 0 && (
        <div className="grid md:grid-cols-5 gap-4">
          {budgets.map((b) => {
            const spent = Number(b.spent);
            const budget = Number(b.amount);
            const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
            const remaining = budget - spent;
            const status = getStatus(budget, spent);
            return (
              <div key={b.budget_id}
                className={`rounded-xl p-5 border ${isDark ? "bg-[#1a1d2e] border-gray-700" : "bg-white border-gray-200"}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className={`font-bold text-lg ${isDark ? "text-white" : "text-gray-800"}`}>{b.category}</h3>
                    <div className={`flex items-center gap-1 text-xs mt-1 ${status.text}`}>
                      {status.icon} {status.label}
                    </div>
                  </div>

                </div>
                <div className={`w-full h-3 rounded-full mb-3 ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                  <div className={`h-full rounded-full transition-all ${status.color}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between text-sm">
                  <div>
                    <p className={isDark ? "text-gray-400" : "text-gray-500"}>Spent</p>
                    <p className="font-bold text-red-400">₹{spent.toLocaleString()}</p>
                  </div>
                  <div className="text-center">
                    <p className={isDark ? "text-gray-400" : "text-gray-500"}>Budget</p>
                    <p className={`font-bold ${isDark ? "text-white" : "text-gray-800"}`}>₹{budget.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className={isDark ? "text-gray-400" : "text-gray-500"}>Remaining</p>
                    <p className={`font-bold ${remaining < 0 ? "text-red-400" : "text-green-400"}`}>
                      ₹{remaining.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="mt-3 text-right">
                  <span className={`text-xs font-semibold ${status.text}`}>{pct.toFixed(1)}% used</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {!loading && viewMode === "table" && budgets.length > 0 && (
        <div className={`overflow-auto rounded-xl ${isDark ? "bg-[#1a1d2e]" : "bg-white"}`}>
          <table className="w-full">
            <thead>
              <tr className={isDark ? "text-gray-400" : "text-gray-600"}>
                {["Category", "Budgeted", "Spent", "Remaining", "Usage", "Status", "Action"].map((h) => (
                  <th key={h} className="p-3 text-center text-sm">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {budgets.map((b) => {
                const spent = Number(b.spent);
                const budget = Number(b.amount);
                const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
                const remaining = budget - spent;
                const status = getStatus(budget, spent);
                return (
                  <tr key={b.budget_id}
                    className={`text-center border-t ${isDark ? "border-gray-700 text-gray-300" : "border-gray-100 text-gray-700"}`}>
                    <td className="p-3 font-medium">{b.category}</td>
                    <td className="p-3">₹{budget.toLocaleString()}</td>
                    <td className="p-3 text-red-400">₹{spent.toLocaleString()}</td>
                    <td className={`p-3 font-semibold ${remaining < 0 ? "text-red-400" : "text-green-400"}`}>
                      ₹{remaining.toLocaleString()}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2 justify-center">
                        <div className={`w-20 h-2 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                          <div className={`h-full rounded-full ${status.color}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs">{pct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`flex items-center justify-center gap-1 text-xs ${status.text}`}>
                        {status.icon} {status.label}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-center gap-3">
                        <button onClick={() => openEdit(b)}>
                          <Pencil size={16} className="text-blue-400 hover:text-blue-300" />
                        </button>
                        <button onClick={() => handleDelete(b.budget_id)}>
                          <Trash2 size={16} className="text-red-400 hover:text-red-300" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className={`w-[90%] max-w-md rounded-xl p-6 ${isDark ? "bg-[#1a1d2e]" : "bg-white"}`}>
            <div className="flex justify-between mb-5">
              <h2 className={`font-bold text-xl ${isDark ? "text-white" : "text-gray-800"}`}>
                {editingBudget ? "Edit Budget" : "Set Budget"}
              </h2>
              <button onClick={closeModal}><X className={isDark ? "text-white" : "text-gray-700"} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className={`text-sm mb-1 block ${isDark ? "text-gray-300" : "text-gray-600"}`}>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full p-3 rounded bg-gray-100 text-black">
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={`text-sm mb-1 block ${isDark ? "text-gray-300" : "text-gray-600"}`}>Budget Amount (₹)</label>
                <input type="number" placeholder="e.g. 5000" value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full p-3 rounded bg-gray-100 text-black" />
              </div>
              <button onClick={handleSave}
                className="w-full p-3 rounded bg-violet-600 text-white hover:bg-violet-700">
                {editingBudget ? "Update Budget" : "Save Budget"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetPlanner;