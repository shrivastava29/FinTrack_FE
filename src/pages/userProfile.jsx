import React, { useState, useEffect } from "react";
import {
    User,
    Mail,
    Phone,
    MapPin,
    Edit3,
    Lock,
    Eye,
    EyeOff,
    X,
} from "lucide-react";
import axios from "axios";


const UserProfile = ({ isDark }) => {
    const [showModal, setShowModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [userData, setUserData] = useState({
        name: "",
        email: "",
        phone: "",
        location: "",
    });

    const [passwords, setPasswords] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const token = localStorage.getItem("token");

    // ================= FETCH USER =================
    useEffect(() => {
        const fetchProfile = async () => {
            console.log("📡 Fetching profile...");

            try {
                const res = await axios.get("http://localhost:5000/api/profile", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                console.log("Profile data:", res.data);
                setUserData({
                    name: res.data.full_name,
                    email: res.data.email,
                    phone: res.data.phone || "",
                    location: res.data.location || "",
                });
            } catch (err) {
                console.error("Status:", err.response?.status);
                console.error("Message:", err.response?.data);
            }
        };

        if (token) fetchProfile();  // 👈 this guard is important
    }, [token]);

    // ================= UPDATE PROFILE =================
    const handleSave = async () => {
        try {
            await axios.put(
                "http://localhost:5000/api/profile",
                userData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Profile updated successfully");
        } catch (err) {
            console.log(err);
        }
    };


    const handleChange = (field, value) => {
        setUserData({
            ...userData,
            [field]: value,
        });
    };

    const handlePasswordChange = (field, value) => {
        setPasswords({
            ...passwords,
            [field]: value,
        });
    };


    // ================= CHANGE PASSWORD =================
    const updatePassword = async () => {
        if (passwords.newPassword !== passwords.confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        try {
            await axios.put(
                "http://localhost:5000/api/profile/password",
                {
                    currentPassword: passwords.currentPassword,
                    newPassword: passwords.newPassword,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Password changed successfully");

            setPasswords({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });

            setShowModal(false);
        } catch (err) {
            console.log(err);
        }
    };
    return (
        <div className="max-w-5xl mx-auto p-6">

            {/* Header */}
            <div
                className={`rounded-2xl shadow-lg p-6 mb-6
        ${isDark ? "bg-[#1a1d2e]" : "bg-white"}`}
            >
                <div className="flex flex-col md:flex-row items-center gap-6">

                    <div className="relative">
                        <img
                            src="https://i.pravatar.cc/150?img=5"
                            alt="profile"
                            className="w-28 h-28 rounded-full object-cover border-4 border-violet-500"
                        />

                        <button
                            className="absolute bottom-0 right-0 p-2 rounded-full
              bg-violet-600 text-white"
                        >
                            <Edit3 size={15} />
                        </button>
                    </div>

                    <div className="flex-1 text-center md:text-left">

                        <h2
                            className={`text-2xl font-bold
              ${isDark ? "text-white" : "text-gray-800"}`}
                        >
                            {userData.name}
                        </h2>

                        <p
                            className={`mt-1
              ${isDark
                                    ? "text-gray-400"
                                    : "text-gray-500"
                                }`}
                        >
                            Personal Finance Dashboard User
                        </p>

                    </div>

                </div>
            </div>

            {/* Personal Information */}
            <div
                className={`rounded-2xl shadow-lg p-6
        ${isDark ? "bg-[#1a1d2e]" : "bg-white"}`}
            >
                <h3
                    className={`text-xl font-bold mb-5
          ${isDark ? "text-white" : "text-gray-800"}`}
                >
                    Personal Information
                </h3>

                <div className="grid md:grid-cols-2 gap-5">

                    <div>
                        <label className={`flex items-center gap-2 mb-2
  ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            <User size={18} />
                            Name
                        </label>

                        <input
                            value={userData.name}
                            onChange={(e) =>
                                handleChange(
                                    "name",
                                    e.target.value
                                )
                            }
                            className={`w-full p-3 rounded-lg
              ${isDark
                                    ? "bg-[#111827] text-white"
                                    : "bg-gray-100 text-black font-semibold"
                                }`}
                        />
                    </div>

                    <div>
                        <label className={`flex items-center gap-2 mb-2
  ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            <Mail size={18} />
                            Email
                        </label>

                        <input
                            value={userData.email}
                            onChange={(e) =>
                                handleChange(
                                    "email",
                                    e.target.value
                                )
                            }
                            className={`w-full p-3 rounded-lg
              ${isDark
                                    ? "bg-[#111827] text-white"
                                    : "bg-gray-100 text-black font-semibold"
                                }`}
                        />
                    </div>

                    <div>
                        <label className={`flex items-center gap-2 mb-2
  ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            <Phone size={18} />
                            Phone
                        </label>

                        <input
                            value={userData.phone}
                            onChange={(e) =>
                                handleChange(
                                    "phone",
                                    e.target.value
                                )
                            }
                            className={`w-full p-3 rounded-lg
              ${isDark
                                    ? "bg-[#111827] text-white"
                                    : "bg-gray-100 text-black font-semibold"
                                }`}
                        />
                    </div>

                    <div>
                        <label className={`flex items-center gap-2 mb-2
  ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            <MapPin size={18} />
                            Location
                        </label>

                        <input
                            value={userData.location}
                            onChange={(e) =>
                                handleChange(
                                    "location",
                                    e.target.value
                                )
                            }
                            className={`w-full p-3 rounded-lg
              ${isDark
                                    ? "bg-[#111827] text-white"
                                    : "bg-gray-100 text-black font-semibold"
                                }`}
                        />
                    </div>

                </div>

                <div className="flex gap-4 mt-8">

                    <button
                        onClick={handleSave}
                        className="px-6 py-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white"
                    >
                        Save Changes
                    </button>

                    <button
                        onClick={() =>
                            setShowModal(true)
                        }
                        className="px-6 py-3 rounded-lg border border-violet-600 text-violet-600"
                    >
                        Change Password
                    </button>

                </div>
            </div>

            {/* Password Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

                    <div
                        className={`w-[90%] max-w-md rounded-2xl p-6
      ${isDark ? "bg-[#1a1d2e]" : "bg-white"}`}
                    >

                        <div className="flex justify-between items-center mb-5">

                            <h2
                                className={`text-xl font-bold
          ${isDark ? "text-white" : "text-gray-800"}`}
                            >
                                Change Password
                            </h2>

                            <button
                                onClick={() => setShowModal(false)}
                                className={`${isDark ? "text-white" : "text-gray-700"
                                    }`}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {[
                            ["currentPassword", "Current Password"],
                            ["newPassword", "New Password"],
                            ["confirmPassword", "Confirm Password"],
                        ].map(([field, label]) => (
                            <div
                                key={field}
                                className="mb-4 relative"
                            >

                                <label
                                    className={`mb-2 block font-medium
            ${isDark
                                            ? "text-gray-300"
                                            : "text-gray-700"
                                        }`}
                                >
                                    {label}
                                </label>

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={passwords[field]}
                                    onChange={(e) =>
                                        handlePasswordChange(
                                            field,
                                            e.target.value
                                        )
                                    }
                                    className={`w-full p-3 rounded-lg pr-10 outline-none
            ${isDark
                                            ? "bg-[#111827] text-white placeholder-gray-400"
                                            : "bg-gray-100 text-gray-800 placeholder-gray-500"
                                        }`}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className={`absolute right-3 top-11
            ${isDark
                                            ? "text-gray-300"
                                            : "text-gray-600"
                                        }`}
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>

                            </div>
                        ))}

                        <button
                            onClick={updatePassword}
                            className="w-full mt-4 p-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white"
                        >
                            Update Password
                        </button>

                    </div>

                </div>
            )}
        </div>
    );
};

export default UserProfile;