import React, { useEffect, useState, useRef } from "react";
import { Tabs } from "antd";

import {

  BarChart2Icon,
  SearchIcon,
  FileTextIcon,
  DatabaseIcon,
  ClipboardListIcon,
  ClipboardCheckIcon,
  UsersIcon,
  Cpu,
  GitMergeIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ActivityIcon,
  TrendingUpIcon,
  FileBarChartIcon,
  WrenchIcon,
  PackageIcon,
  AlertTriangleIcon,
  User2Icon,
  PanelRightOpen,
  PanelLeftOpen,
  Sun,
  Moon,
} from "lucide-react";

import {
  LayoutDashboard,
  Wallet,
  CreditCard,
  Receipt,
  PiggyBank,
  Target,
  UserCircle,
  PieChart,
} from "lucide-react";
import { Button } from "antd";

import Dashboard from "../pages/Dashboard";
import Income from "../pages/income";

import Expense from "../pages/expense";
import TransactionHistory from "../pages/transactionHistory";
import BudgetPlanner from "../pages/budgetPlanner";
import SavingTracker from "../pages/savingTracker";
import UserProfile from "../pages/userProfile";
import BudgetAnalyzer from "../pages/budgetAnalyzer";



import Footer from "./ui/footer";
import { Tooltip } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import "../styles/style.scss";

const NAV = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    component: Dashboard,
  },
  {
    key: "income",
    label: "Income",
    icon: Wallet,
    component: Income,
  },
  {
    key: "expense",
    label: "Expense",
    icon: CreditCard,
    component: Expense,
  },
  // {
  //   key: "transactionHistory",
  //   label: "Transaction History",
  //   icon: Receipt,
  //   component: TransactionHistory,
  // },
  {
    key: "budgetPlanner",
    label: "Budget Planner",
    icon: Target,
    component: BudgetPlanner,
  },
  {
    key: "savingTracker",
    label: "Saving Tracker",
    icon: PiggyBank,
    component: SavingTracker,
  },
  {
    key: "userProfile",
    label: "User Profile",
    icon: UserCircle,
    component: UserProfile,
  },
  {
    key: "budgetAnalyzer",
    label: "Budget Analyzer",
    icon: PieChart,
    component: BudgetAnalyzer,
  },
];

function getFilteredNav(user) {
  if (!user) return [];
  // console.log("User object:", user);
  const uname = user.username?.toUpperCase();


  return NAV;
}

//find component by key in NAV
function findItem(key, navList) {
  for (let item of navList) {
    if (item.key === key) return item;

    if (item.children) {
      const child = item.children.find((c) => c.key === key);
      if (child) return child;
    }
  }
  return null;
}
// which parent nav key owns a given active key
function getParentItem(activeKey) {
  for (const item of NAV) {
    if (item.children?.some((c) => c.key === activeKey)) return item;
  }
  return null;
}
export default function MainIndex({ onLogout, user }) {
  //const [activeKey, setActiveKey] = useState("monitoring");
  const filteredNav = getFilteredNav(user);

  const [activeKey, setActiveKey] = useState(filteredNav[0]?.key || "");
  const [openGroup, setOpenGroup] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const [hoveredGroup, setHoveredGroup] = useState(null);
  const [submenuTop, setSubmenuTop] = useState(0);

  const closeTimer = useRef(null);

  const menuRef = useRef(null);
  useEffect(() => {
    const handleResize = () => {
      setIsCollapsed(window.innerWidth <= 768);
    };

    handleResize(); // initial check

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);
  function openSubmenu(key, top) {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setSubmenuTop(top);
    setHoveredGroup(key);
  }

  function closeSubmenu() {
    closeTimer.current = setTimeout(() => {
      setHoveredGroup(null);
    }, 100); // small delay so click fires before close
  }

  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleNavClick(item) {
    if (item.children) {
      if (isCollapsed) {
        // toggle submenu in collapsed mode
        setHoveredGroup((prev) => (prev === item.key ? null : item.key));
      } else {
        setOpenGroup((prev) => (prev === item.key ? null : item.key));
      }
    } else {
      setActiveKey(item.key);
      setOpenGroup(null);
      setHoveredGroup(null);
    }
  }
  //Click on sub tab
  function handleSubClick(childkey, groupkey) {
    setActiveKey(childkey);
    setOpenGroup(groupkey);
  }

  //const activeItem = findItem(activeKey);
  //const parentItem = getParentItem(activeKey);

  const activeItem = findItem(activeKey, filteredNav);
  const parentItem = getParentItem(activeKey);
  const ActiveComponent = activeItem?.component ?? null;

  function isGroupActive(item) {
    if (Array.isArray(item.children)) {
      return item.children.some((c) => c.key === activeKey);
    }
    return item.key === activeKey;
  }
  return (
    <div className={`flex h-screen overflow-hidden ${isDark ? "bg-[#1a1d2e]" : "bg-white"} font-sans`}>
      {/* SIDEBAR - fixed height, never scrolls */}
      <aside
        className={`${isCollapsed ? "w-16 min-w-16" : "w-56 min-w-56"
          } flex flex-col bg-[#1a1d2e] transition-all duration-300 h-screen flex-shrink-0 bg-[#1e2130] bg-gradient-to-b ${isDark ? "from-[#1e2130] to-[#181b29]" : "from-white to-[#f1f0ff]"}`}
      >
        {/* Logo/Header - fixed */}
        <div className={`flex-shrink-0 flex items-center justify-end gap-3 px-10 py-[2.8px] border-b border-t ${isDark ? "border-gray-600/50" : "border-violet-200"}`}>
          {!isCollapsed && <Cpu className="h-4 w-4 text-violet-500" />}
          {!isCollapsed && (
            <div className="flex items-center">
              <span className={`text-300 font-display font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r ${isDark ? "from-violet-300 to-violet-500" : "from-violet-500 to-violet-800"}`}>
                Fin
              </span>
              <span className={`text-300 font-bold ${isDark ? "text-slate-200" : "text-slate-700"} tracking-wide`}>
                Track
              </span>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="slidebar-btn w-10 h-10 flex items-center justify-center
            text-gray-500 rounded-full shadow-md
             border-0 outline-none appearance-none
           focus:outline-none focus:ring-2 focus:ring-violet-400
           transition"
          >
            {isCollapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelRightOpen size={18} />
            )}
          </button>
        </div>

        {/* Nav - only this scrolls */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 nav-scroll">
          <nav className="nav-bar flex flex-col gap-1 px-0.5">
            {getFilteredNav(user).map((item) => {
              const Icon = item.icon;
              const groupOpen = openGroup === item.key;
              const active = isGroupActive(item);

              return (
                <div
                  key={item.key}
                  className="relative"
                  onMouseEnter={(e) => {
                    if (isCollapsed && item.children) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      openSubmenu(item.key, rect.top);
                    }
                  }}
                  onMouseLeave={() => {
                    if (isCollapsed && item.children) closeSubmenu();
                  }}
                >
                  <Tooltip
                    title={isCollapsed && !item.children ? item.label : ""}
                    placement="right"
                  >
                    <button
                      onClick={() => handleNavClick(item)}
                      className={[
                        `tab-btn flex items-center ${isCollapsed ? "justify-center" : "gap-2.5"
                        } w-full px-2.5 py-1 rounded-lg text-left text-[8px] transition-colors duration-150 cursor-pointer`,
                        active ? "nav-item-active" : "nav-item-inactive",
                        isDark ? "nav-item-dark" : "nav-item-light",
                      ].join(" ")}
                    >
                      <Icon size={15} className="shrink-0 opacity-80" />
                      {!isCollapsed && (
                        <span className="flex-1 leading-snug">
                          {item.label}
                        </span>
                      )}
                      {item.children &&
                        !isCollapsed &&
                        (groupOpen ? (
                          <ChevronDownIcon
                            size={12}
                            className="shrink-0 opacity-60"
                          />
                        ) : (
                          <ChevronRightIcon
                            size={12}
                            className="shrink-0 opacity-60"
                          />
                        ))}
                    </button>
                  </Tooltip>

                  {/* Collapsed floating submenu */}
                  {isCollapsed &&
                    item.children &&
                    hoveredGroup === item.key && (
                      <div
                        className="fixed z-[9999]"
                        style={{ top: submenuTop, left: 70 }}
                        onMouseEnter={cancelClose}
                        onMouseLeave={closeSubmenu}
                      >
                        <div className="bg-[#111827] rounded-xl shadow-2xl border border-white/10 py-2 min-w-[200px]">
                          <div className="px-4 py-2 text-xs font-semibold text-violet-400 uppercase tracking-wider border-b border-white/10">
                            {item.label}
                          </div>
                          <div className="mt-1 flex flex-col">
                            {item.children.map((child) => {
                              const SubIcon = child.icon;
                              const subActive = activeKey === child.key;
                              return (
                                <button
                                  key={child.key}
                                  onClick={() => {
                                    handleSubClick(child.key, item.key);
                                    setHoveredGroup(null);
                                  }}
                                  className={`flex items-center gap-3 w-full px-4 py-2 text-sm text-left
                                !bg-transparent !border-0 outline-none transition-all duration-150
                                ${subActive
                                      ? "text-violet-300 bg-violet-500/20"
                                      : "text-violet-400 hover:bg-white/10 hover:text-violet-300"
                                    }`}
                                >
                                  <SubIcon size={16} className="opacity-80" />
                                  <span className="whitespace-nowrap">
                                    {child.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                  {/* Expanded inline submenu */}
                  {!isCollapsed && item.children && groupOpen && (
                    <div className="flex flex-col gap-px ml-4 pl-3 border-l-2 border-violet-500/30 mt-0.5 mb-1">
                      {item.children.map((child) => {
                        const SubIcon = child.icon;
                        const subActive = activeKey === child.key;
                        return (
                          <button
                            key={child.key}
                            onClick={() => handleSubClick(child.key, item.key)}
                            className={[
                              `subtab-btn  flex items-center gap-2 w-full px-2.5 py-2 rounded-md text-left text-[12.5px] transition-colors duration-150 cursor-pointer`,
                              subActive
                                ? "subtab-btn-active"
                                : "subtab-btn-inactive",
                              isDark ? "nav-item-dark" : "nav-item-light",
                            ].join(" ")}
                          >
                            <SubIcon
                              size={12}
                              className="shrink-0 opacity-75"
                            />
                            <span className="flex-1 leading-snug">
                              {child.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* User section - fixed at bottom */}
        <div
          ref={menuRef}
          className={`flex-shrink-0 relative px-3 py-[6px] border-t ${isDark ? "border-gray-600/50" : "border-violet-200"}`}
        >
          {isCollapsed ? (
            <>
              <div
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center justify-center cursor-pointer"
              >
                <User2Icon className="h-6 w-6 text-violet-500" />

                <div className="
        absolute left-14 px-3 py-1 rounded-md
        bg-black text-white text-xs whitespace-nowrap
        opacity-0 group-hover:opacity-100
        transition pointer-events-none
      ">
                  {user?.full_name}
                </div>
              </div>
              {showUserMenu && (
                <div className="absolute bottom-14 left-1/2 -translate-x-1/2 bg-[#1a1d2e] border border-white/[0.08] rounded-lg shadow-lg z-50">
                  <Tooltip title="Logout" placement="right">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="flex items-center justify-center w-10 h-10 rounded-lg
                      text-violet-600 hover:text-violet-400 hover:bg-red-500/80
                      transition-all duration-200 cursor-pointer border-0 bg-transparent"
                    >
                      <LogoutOutlined style={{ fontSize: 16 }} />
                    </button>
                  </Tooltip>
                </div>
              )}
            </>
          ) : (
            <>
              <div
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <User2Icon className="h-6 w-6 text-violet-500" />
                <span className={`font-bold ${isDark ? "text-slate-200" : "text-slate-700"} tracking-wide`}>
                  {user?.full_name}
                </span>
              </div>
              {showUserMenu && (
                <div className="absolute bottom-14 left-4 w-40 bg-[#1a1d2e] border border-white/[0.08] rounded-lg shadow-lg z-50">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm rounded-lg
                    text-violet-600 hover:text-violet-400 hover:bg-red-500/80 transition-all duration-200"
                  >
                    <LogoutOutlined />
                    Logout
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </aside>
      <div className={`w-px ${isDark ? "bg-gray-500/50" : "bg-gray-300"} flex-shrink-0`} />

      {/* MAIN - fixed height, footer pinned */}
      <main className="flex flex-1 flex-col min-w-0 h-screen">
        {/* Topbar - fixed */}
        {/* <div className="flex-shrink-0 flex justify-between bg-[#1a1d2e] border-b border-gray-600/50 px-7 py-[6.3px]"> */}
        <div className={`flex-shrink-0 flex justify-between ${isDark ? "bg-[#1e2130]" : "bg-white"} border-b-2 border-violet-500/20 px-7 py-[6.3px]`}>
          <div className="flex items-center gap-1.5 text-[13px]">
            {parentItem && (
              <>
                <span className={`${isDark ? "text-slate-200" : "text-slate-700 "} font-bold`}>{parentItem.label}</span>
                <span className={`${isDark ? "text-slate-200" : "text-slate-700 "} mx-1`}>/</span>
              </>
            )}
            <span className={`${isDark ? "text-slate-200" : "text-slate-700 "} font-bold text-[22px]`}>
              {activeItem?.label}
            </span>
          </div>
          <button
            onClick={() => setIsDark(!isDark)}
            className={`theme-toggle-btn ${isDark ? "dark" : "light"}`}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>

        {/* Content - only this scrolls */}
        {/* <div className="bg-[#1a1d2e] flex-1 overflow-y-auto p-7"> */}
        <div className={`${isDark ? "bg-[#13151f]" : "bg-gray-100"} flex-1 overflow-y-auto p-5 mb-4 nav-scroll`}>
          {ActiveComponent ? (
            <ActiveComponent isDark={isDark} />
          ) : (
            <p className="text-center text-slate-400 text-sm mt-20">
              Select a tab to get started
            </p>
          )}
        </div>

        {/* Footer - fixed at bottom */}
        <div className="flex-shrink-0">
          <Footer
            isDark={isDark}
          />
        </div>
      </main>
    </div>
  );
}
