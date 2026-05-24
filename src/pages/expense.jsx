import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  CreditCard, Plus, Trash2, IndianRupee,
  ShoppingBag, LayoutGrid, Table, X, Pencil, Filter,
} from "lucide-react";
import axios from "axios";
import { DatePicker } from "antd";
import dayjs from "dayjs";

const categories = [
  "Rent", "Food", "Transport", "Shopping", "Bills",
  "Health", "Education", "Investment", "Entertainment", "Others",
];
const paymentModes = ["Cash", "UPI", "Card"];
const API = "http://localhost:5000/api/expense";

const Expense = ({ isDark }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?.id;

  const [viewMode, setViewMode] = useState("grid");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState({
    amount: "", category: "", description: "", date: "", payment_method: "",
  });

  // which column's filter popup is open
  const [openFilter, setOpenFilter] = useState(null);
  const filterRef = useRef(null);

  const [newExpense, setNewExpense] = useState({
    amount: "", category: "Food", description: "",
    date: dayjs().format("YYYY-MM-DD"), paymentMode: "Cash",
  });

  const headers = { Authorization: `Bearer ${token}` };

  // close popup on outside click
  useEffect(() => {
    const handler = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setOpenFilter(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── FETCH ──────────────────────────────────────────────
  useEffect(() => {
    if (!userId) return;
    const fetchExpenses = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/${userId}`, { headers });
        const filtered = res.data.filter((item) =>
          dayjs(item.expense_date).format("MM-YYYY") === selectedDate.format("MM-YYYY")
        );
        setExpenses(filtered);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExpenses();
  }, [userId, selectedDate]);

  // ── FILTERED ROWS ──────────────────────────────────────
  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      return (
        (!filters.amount || String(item.amount).includes(filters.amount)) &&
        (!filters.category || item.category === filters.category) &&
        (!filters.description || item.description?.toLowerCase().includes(filters.description.toLowerCase())) &&
        (!filters.date || dayjs(item.expense_date).format("DD MMM YYYY").toLowerCase().includes(filters.date.toLowerCase())) &&
        (!filters.payment_method || item.payment_method === filters.payment_method)
      );
    });
  }, [expenses, filters]);

  const setFilter = (col, val) => setFilters((prev) => ({ ...prev, [col]: val }));
  const clearFilter = (col) => setFilter(col, "");
  const clearAllFilters = () => setFilters({ amount: "", category: "", description: "", date: "", payment_method: "" });
  const hasActiveFilter = Object.values(filters).some(Boolean);

  // ── ADD / UPDATE ───────────────────────────────────────
  const handleSubmit = async () => {
    if (!newExpense.amount) return alert("Amount is required");
    const payload = {
      user_id: userId, category: newExpense.category, amount: newExpense.amount,
      payment_method: newExpense.paymentMode, description: newExpense.description,
      expense_date: newExpense.date,
    };
    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, payload, { headers });
      } else {
        await axios.post(API, payload, { headers });
      }
      const res = await axios.get(`${API}/${userId}`, { headers });
      const filtered = res.data.filter((item) =>
        dayjs(item.expense_date).format("MM-YYYY") === selectedDate.format("MM-YYYY")
      );
      setExpenses(filtered);
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
    resetForm();
  };

  const deleteExpense = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    try {
      await axios.delete(`${API}/${id}`, { headers });
      setExpenses(expenses.filter((item) => item.expense_id !== id));
    } catch (err) { console.error(err); }
  };

  const editExpense = (item) => {
    setNewExpense({
      amount: item.amount, category: item.category, description: item.description,
      date: dayjs(item.expense_date).format("YYYY-MM-DD"), paymentMode: item.payment_method,
    });
    setEditingId(item.expense_id);
    setShowModal(true);
  };

  const resetForm = () => {
    setNewExpense({ amount: "", category: "Food", description: "", date: dayjs().format("YYYY-MM-DD"), paymentMode: "Cash" });
    setEditingId(null);
    setShowModal(false);
  };

  const totalExpense = expenses.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  const categoryTotals = categories.map((category) => ({
    category,
    total: expenses.filter((i) => i.category === category).reduce((sum, i) => sum + Number(i.amount || 0), 0),
  }));
  const highestExpense = categoryTotals.reduce((a, b) => (a.total > b.total ? a : b), { category: "-", total: 0 });
  const isPreviousMonth = selectedDate.isBefore(dayjs(), "month");

  // ── COLUMN HEADER with filter icon ────────────────────
  const ColHeader = ({ label, col, children }) => {
    const isActive = !!filters[col];
    const isOpen = openFilter === col;

    return (
      <th className="p-3 text-center text-sm">
        <div className="flex items-center justify-center gap-1 relative">
          <span>{label}</span>
          <button
            onClick={() => setOpenFilter(isOpen ? null : col)}
            className={`p-0.5 rounded transition-colors ${isActive
                ? "text-violet-400"
                : isDark ? "text-gray-500 hover:text-gray-300" : "text-gray-400 hover:text-gray-600"
              }`}
          >
            <Filter size={12} />
          </button>

          {/* Filter popup */}
          {isOpen && (
            <div
              ref={filterRef}
              className={`absolute top-7 left-1/2 -translate-x-1/2 z-50 w-44 rounded-lg shadow-xl border p-3
                ${isDark ? "bg-[#111827] border-gray-700" : "bg-white border-gray-200"}`}
            >
              <div className="flex justify-between items-center mb-2">
                <span className={`text-xs font-semibold ${isDark ? "text-gray-300" : "text-gray-600"}`}>
                  Filter {label}
                </span>
                {isActive && (
                  <button
                    onClick={() => { clearFilter(col); setOpenFilter(null); }}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Clear
                  </button>
                )}
              </div>
              {children}
              <button
                onClick={() => setOpenFilter(null)}
                className="mt-2 w-full text-xs py-1 rounded bg-violet-600 hover:bg-violet-700 text-white"
              >
                Apply
              </button>
            </div>
          )}
        </div>
      </th>
    );
  };

  const inputCls = `w-full px-2 py-1.5 text-xs rounded border outline-none
    ${isDark ? "bg-[#1a1d2e] text-gray-300 border-gray-600 placeholder-gray-500"
      : "bg-gray-50 text-gray-700 border-gray-300 placeholder-gray-400"}`;

  return (
    <div className="space-y-6">

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className={`p-5 rounded-xl ${isDark ? "bg-[#1a1d2e]" : "bg-white text-black font-semibold"}`}>
          <CreditCard className="text-red-500 mb-2" />
          <p>Total Expense</p>
          <h2 className="font-bold text-2xl">₹{totalExpense.toLocaleString()}</h2>
        </div>
        <div className={`p-5 rounded-xl ${isDark ? "bg-[#1a1d2e]" : "bg-white text-black font-semibold"}`}>
          <ShoppingBag className="text-blue-500 mb-2" />
          <p>Categories</p>
          <h2 className="font-bold text-2xl">{categories.length}</h2>
        </div>
        <div className={`p-5 rounded-xl ${isDark ? "bg-[#1a1d2e]" : "bg-white text-black font-semibold"}`}>
          <IndianRupee className="text-yellow-500 mb-2" />
          <p>Highest Expense</p>
          <h2 className="font-bold text-2xl">{highestExpense.category}</h2>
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
          <DatePicker picker="month" value={selectedDate} onChange={(date) => setSelectedDate(date)} />
          <button disabled={isPreviousMonth} onClick={() => setShowModal(true)}
            className="bg-violet-600 text-white px-4 rounded flex items-center gap-2 disabled:opacity-50">
            <Plus size={18} /> Add Expense
          </button>
        </div>
      </div>

      {loading && <p className={`text-center ${isDark ? "text-gray-400" : "text-gray-500"}`}>Loading...</p>}

      {/* Grid View */}
      {!loading && viewMode === "grid" && (
        <div className="grid md:grid-cols-5 gap-3">
          {categoryTotals.map((item) => {
            const count = expenses.filter((i) => i.category === item.category).length;
            const pct = totalExpense > 0 ? ((item.total / totalExpense) * 100).toFixed(1) : 0;
            return (
              <div key={item.category} className={`rounded-xl p-5 shadow-lg border ${isDark ? "bg-[#1a1d2e] border-gray-700" : "bg-white border-gray-200"}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <CreditCard className="text-violet-500 mb-5" />
                    <h2 className={`font-bold text-l ${isDark ? "text-white" : "text-gray-800"}`}>{item.category}</h2>
                    <p className="text-red-400 text-2xl font-bold mt-3">₹{item.total.toLocaleString()}</p>
                  </div>
                  <div className="text-right min-w-[90px]">
                    <div className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-600"}`}>{count}</div>
                    <div className={`text-xs mb-3 ${isDark ? "text-gray-400" : "text-gray-500"}`}>Transactions</div>
                    <div className={`text-lg font-bold ${isDark ? "text-violet-400" : "text-violet-600"}`}>{pct}%</div>
                    <div className={`w-full h-2 rounded-full mt-2 ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                      <div className="h-full rounded-full bg-violet-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {!loading && viewMode === "table" && (
        <div className={`overflow-auto rounded-xl ${isDark ? "bg-[#1a1d2e]" : "bg-white"}`}>

          {/* Active filter summary */}
          {hasActiveFilter && (
            <div className="flex items-center justify-between px-4 pt-3">
              <span className="text-xs text-violet-400">
                Showing {filteredExpenses.length} of {expenses.length} records
              </span>
              <button onClick={clearAllFilters} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                <X size={12} /> Clear all filters
              </button>
            </div>
          )}

          <table className="w-full">
            <thead>
              <tr className={isDark ? "text-gray-400" : "text-gray-600"}>

                <ColHeader label="Amount" col="amount">
                  <input
                    autoFocus
                    placeholder="e.g. 500"
                    value={filters.amount}
                    onChange={(e) => setFilter("amount", e.target.value)}
                    className={inputCls}
                  />
                </ColHeader>

                <ColHeader label="Category" col="category">
                  <select value={filters.category} onChange={(e) => setFilter("category", e.target.value)} className={inputCls}>
                    <option value="">All</option>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </ColHeader>

                <ColHeader label="Description" col="description">
                  <input
                    autoFocus
                    placeholder="Search..."
                    value={filters.description}
                    onChange={(e) => setFilter("description", e.target.value)}
                    className={inputCls}
                  />
                </ColHeader>

                <ColHeader label="Date" col="date">
                  <input
                    autoFocus
                    placeholder="e.g. Jan 2025"
                    value={filters.date}
                    onChange={(e) => setFilter("date", e.target.value)}
                    className={inputCls}
                  />
                </ColHeader>

                <ColHeader label="Payment" col="payment_method">
                  <select value={filters.payment_method} onChange={(e) => setFilter("payment_method", e.target.value)} className={inputCls}>
                    <option value="">All</option>
                    {paymentModes.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </ColHeader>

                <th className="p-3 text-center text-sm">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-400">
                    {hasActiveFilter ? "No records match your filters" : "No expense records for this month"}
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((item) => (
                  <tr key={item.expense_id} className={`text-center border-t ${isDark ? "border-gray-700 text-gray-300" : "border-gray-100 text-gray-700"}`}>
                    <td className="p-3">₹{Number(item.amount).toLocaleString()}</td>
                    <td className="p-3">{item.category}</td>
                    <td className="p-3">{item.description}</td>
                    <td className="p-3">{dayjs(item.expense_date).format("DD MMM YYYY")}</td>
                    <td className="p-3">{item.payment_method}</td>
                    <td className="p-3">
                      <div className="flex justify-center gap-3">
                        <button onClick={() => editExpense(item)}><Pencil size={18} className="text-blue-500" /></button>
                        <button onClick={() => deleteExpense(item.expense_id)}><Trash2 size={18} className="text-red-500" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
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
                {editingId ? "Edit Expense" : "Add Expense"}
              </h2>
              <button onClick={resetForm}><X className={isDark ? "text-white" : "text-gray-700"} /></button>
            </div>
            <div className="space-y-4">
              <input placeholder="Amount" type="number" value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black" />
              <select value={newExpense.category}
                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black">
                {categories.map((cat) => <option key={cat}>{cat}</option>)}
              </select>
              <input placeholder="Description" value={newExpense.description}
                onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black" />
              <input type="date" value={newExpense.date}
                onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black" />
              <select value={newExpense.paymentMode}
                onChange={(e) => setNewExpense({ ...newExpense, paymentMode: e.target.value })}
                className="w-full p-3 rounded bg-gray-100 text-black">
                {paymentModes.map((mode) => <option key={mode}>{mode}</option>)}
              </select>
              <button onClick={handleSubmit} className="w-full p-3 rounded bg-violet-600 text-white hover:bg-violet-700">
                {editingId ? "Update Expense" : "Add Expense"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expense;