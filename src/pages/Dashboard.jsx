import React, { useState, useEffect } from "react";
import {
  Wallet, CreditCard, PiggyBank, TrendingUp,
  Target, ArrowUpCircle, ArrowDownCircle, RefreshCw,
} from "lucide-react";
import axios from "axios";
import dayjs from "dayjs";
import { DatePicker } from "antd";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";

const API = "http://localhost:5000/api/dashboard";

const PIE_COLORS = [
  "#7c3aed", "#6d28d9", "#4f46e5", "#0ea5e9",
  "#10b981", "#f59e0b", "#ef4444", "#ec4899",
  "#14b8a6", "#f97316",
];

const Dashboard = ({ isDark }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?.id;
  const headers = { Authorization: `Bearer ${token}` };

  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/${userId}`, {
        headers,
        params: {
          month: selectedDate.month() + 1,
          year: selectedDate.year(),
        },
      });
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (userId) fetchDashboard(); }, [userId, selectedDate]);

  const bg = isDark ? "bg-[#1a1d2e]" : "bg-white";
  const border = isDark ? "border-gray-700" : "border-gray-200";
  const text = isDark ? "text-white" : "text-gray-800";
  const subtext = isDark ? "text-gray-400" : "text-gray-500";

  // ── CUSTOM TOOLTIP for Bar Chart ───────────────────────
  const BarTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className={`p-3 rounded-lg shadow-lg border text-sm ${isDark ? "bg-[#111827] border-gray-700 text-white" : "bg-white border-gray-200 text-gray-800"}`}>
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.fill }}>
            {p.name}: ₹{Number(p.value).toLocaleString()}
          </p>
        ))}
      </div>
    );
  };

  // ── CUSTOM TOOLTIP for Pie Chart ───────────────────────
  const PieTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className={`p-3 rounded-lg shadow-lg border text-sm ${isDark ? "bg-[#111827] border-gray-700 text-white" : "bg-white border-gray-200 text-gray-800"}`}>
        <p className="font-semibold">{payload[0].name}</p>
        <p style={{ color: payload[0].payload.fill }}>₹{Number(payload[0].value).toLocaleString()}</p>
        <p className={subtext}>{payload[0].payload.percent?.toFixed(1)}%</p>
      </div>
    );
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <RefreshCw className="animate-spin text-violet-500" size={32} />
    </div>
  );

  if (!data) return null;

  const { summary, budgets, chartData, categoryData, goals, recentTransactions } = data;

  // add percent to pie data
  const totalCatExpense = categoryData.reduce((s, c) => s + Number(c.total), 0);
  const pieData = categoryData.map((c, i) => ({
    name: c.category,
    value: Number(c.total),
    percent: totalCatExpense > 0 ? (Number(c.total) / totalCatExpense) * 100 : 0,
    fill: PIE_COLORS[i % PIE_COLORS.length],
  }));

  const totalBudgeted = budgets.reduce((s, b) => s + Number(b.budgeted), 0);
  const totalBudgetSpent = budgets.reduce((s, b) => s + Number(b.spent), 0);
  const budgetPct = totalBudgeted > 0 ? Math.min((totalBudgetSpent / totalBudgeted) * 100, 100) : 0;

  return (
    <div className="space-y-6">

      {/* Toolbar */}
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h2 className={`text-xl font-bold ${text}`}>
          Overview — {selectedDate.format("MMMM YYYY")}
        </h2>
        <div className="flex gap-3 items-center">
          <DatePicker picker="month" value={selectedDate} onChange={setSelectedDate} />
          <button onClick={fetchDashboard}
            className="p-2 rounded bg-violet-600 text-white hover:bg-violet-700">
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* ── SUMMARY CARDS ─────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

        <div className={`${bg} rounded-xl p-5 border ${border}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className={`text-sm ${subtext}`}>Total Income</p>
              <h2 className="font-bold text-xl text-green-400 mt-1">
                ₹{summary.income.toLocaleString()}
              </h2>
            </div>
            <div className="p-2 bg-green-500/10 rounded-lg">
              <Wallet className="text-green-500" size={20} />
            </div>
          </div>
        </div>

        <div className={`${bg} rounded-xl p-5 border ${border}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className={`text-sm ${subtext}`}>Total Expense</p>
              <h2 className="font-bold text-xl text-red-400 mt-1">
                ₹{summary.expense.toLocaleString()}
              </h2>
            </div>
            <div className="p-2 bg-red-500/10 rounded-lg">
              <CreditCard className="text-red-500" size={20} />
            </div>
          </div>
        </div>

        <div className={`${bg} rounded-xl p-5 border ${border}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className={`text-sm ${subtext}`}>Balance</p>
              <h2 className={`font-bold text-xl mt-1 ${summary.balance >= 0 ? "text-blue-400" : "text-red-400"}`}>
                ₹{summary.balance.toLocaleString()}
              </h2>
            </div>
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <TrendingUp className="text-blue-500" size={20} />
            </div>
          </div>
        </div>

        <div className={`${bg} rounded-xl p-5 border ${border}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className={`text-sm ${subtext}`}>Total Saved</p>
              <h2 className="font-bold text-xl text-violet-400 mt-1">
                ₹{summary.totalSaved.toLocaleString()}
              </h2>
              <p className={`text-xs mt-0.5 ${subtext}`}>
                of ₹{summary.totalTarget.toLocaleString()} target
              </p>
            </div>
            <div className="p-2 bg-violet-500/10 rounded-lg">
              <PiggyBank className="text-violet-500" size={20} />
            </div>
          </div>
        </div>

      </div>

      {/* ── BUDGET SUMMARY CARD ────────────────────────── */}
      <div className={`${bg} rounded-xl p-5 border ${border}`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className={`font-bold text-lg ${text}`}>Budget Usage</h3>
          <span className={`text-sm ${subtext}`}>
            ₹{totalBudgetSpent.toLocaleString()} / ₹{totalBudgeted.toLocaleString()}
          </span>
        </div>

        {budgets.length === 0 ? (
          <p className={`text-sm ${subtext}`}>No budgets set for this month</p>
        ) : (
          <div className="space-y-3">
            {/* Overall bar */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className={subtext}>Overall</span>
                <span className={budgetPct >= 100 ? "text-red-400" : budgetPct >= 80 ? "text-orange-400" : "text-green-400"}>
                  {budgetPct.toFixed(1)}%
                </span>
              </div>
              <div className={`w-full h-2.5 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                <div
                  className={`h-full rounded-full transition-all ${budgetPct >= 100 ? "bg-red-500" : budgetPct >= 80 ? "bg-orange-500" : "bg-green-500"}`}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
            </div>

            {/* Per category */}
            <div className="grid md:grid-cols-2 gap-3 mt-3">
              {budgets.map((b) => {
                const pct = Number(b.budgeted) > 0
                  ? Math.min((Number(b.spent) / Number(b.budgeted)) * 100, 100) : 0;
                const color = pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-orange-500" : "bg-violet-500";
                const tcolor = pct >= 100 ? "text-red-400" : pct >= 80 ? "text-orange-400" : "text-violet-400";
                return (
                  <div key={b.category}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={text}>{b.category}</span>
                      <span className={tcolor}>
                        ₹{Number(b.spent).toLocaleString()} / ₹{Number(b.budgeted).toLocaleString()}
                      </span>
                    </div>
                    <div className={`w-full h-1.5 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── CHARTS ROW ────────────────────────────────── */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Income vs Expense Bar Chart */}
        <div className={`${bg} rounded-xl p-5 border ${border}`}>
          <h3 className={`font-bold text-lg mb-4 ${text}`}>Income vs Expense</h3>
          {chartData.length === 0 ? (
            <p className={`text-sm ${subtext}`}>No data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#374151" : "#e5e7eb"} />
                <XAxis dataKey="month" tick={{ fill: isDark ? "#9ca3af" : "#6b7280", fontSize: 11 }} />
                <YAxis tick={{ fill: isDark ? "#9ca3af" : "#6b7280", fontSize: 11 }}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<BarTooltip />} />
                <Legend wrapperStyle={{ color: isDark ? "#9ca3af" : "#6b7280", fontSize: 12 }} />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Expense by Category Donut */}
        <div className={`${bg} rounded-xl p-5 border ${border}`}>
          <h3 className={`font-bold text-lg mb-4 ${text}`}>Expense by Category</h3>
          {pieData.length === 0 ? (
            <p className={`text-sm ${subtext}`}>No expenses this month</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend
                  formatter={(value) => <span style={{ color: isDark ? "#9ca3af" : "#6b7280", fontSize: 12 }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      {/* ── SAVING GOALS ──────────────────────────────── */}
      <div className={`${bg} rounded-xl p-5 border ${border}`}>
        <h3 className={`font-bold text-lg mb-4 ${text}`}>Saving Goals</h3>
        {goals.length === 0 ? (
          <p className={`text-sm ${subtext}`}>No saving goals yet</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {goals.map((goal, i) => {
              const saved = Number(goal.saved_amount);
              const target = Number(goal.target_amount);
              const pct = target > 0 ? Math.min((saved / target) * 100, 100) : 0;
              const isCompleted = saved >= target;
              const isOverdue = goal.deadline && dayjs().isAfter(dayjs(goal.deadline)) && !isCompleted;
              return (
                <div key={i}>
                  <div className="flex justify-between items-center mb-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${text}`}>{goal.goal_name}</span>
                      {isCompleted && <span className="text-xs text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded-full">Done</span>}
                      {isOverdue && <span className="text-xs text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded-full">Overdue</span>}
                    </div>
                    <span className={`text-xs ${subtext}`}>{pct.toFixed(1)}%</span>
                  </div>
                  <div className={`w-full h-2.5 rounded-full ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                    <div
                      className={`h-full rounded-full transition-all ${isCompleted ? "bg-green-500" : "bg-violet-500"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-green-400">₹{saved.toLocaleString()} saved</span>
                    <span className={`text-xs ${subtext}`}>₹{target.toLocaleString()} target</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── RECENT TRANSACTIONS ───────────────────────── */}
      <div className={`${bg} rounded-xl p-5 border ${border}`}>
        <h3 className={`font-bold text-lg mb-4 ${text}`}>Recent Transactions</h3>
        {recentTransactions.length === 0 ? (
          <p className={`text-sm ${subtext}`}>No transactions yet</p>
        ) : (
          <div className="space-y-3">
            {recentTransactions.map((txn, i) => (
              <div key={i} className={`flex justify-between items-center p-3 rounded-lg border ${isDark ? "border-gray-700 bg-[#111827]" : "border-gray-100 bg-gray-50"}`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${txn.type === "income" ? "bg-green-500/10" : "bg-red-500/10"}`}>
                    {txn.type === "income"
                      ? <ArrowUpCircle size={18} className="text-green-500" />
                      : <ArrowDownCircle size={18} className="text-red-500" />
                    }
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${text}`}>{txn.label}</p>
                    {txn.description && <p className={`text-xs ${subtext}`}>{txn.description}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold text-sm ${txn.type === "income" ? "text-green-400" : "text-red-400"}`}>
                    {txn.type === "income" ? "+" : "-"}₹{Number(txn.amount).toLocaleString()}
                  </p>
                  <p className={`text-xs ${subtext}`}>{dayjs(txn.date).format("DD MMM YYYY")}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;