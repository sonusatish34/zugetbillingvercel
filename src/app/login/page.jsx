"use client";
import React, { useState, useEffect } from "react";
import { FaWhatsapp, FaArrowLeft } from "react-icons/fa";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { setAuthCredentials, isAuthenticated } from "@/lib/auth";
import { API_BASE_URL } from "@/api/config";

const Login = ({ role = "user" }) => {
const router = useRouter();

useEffect(() => {
  if (isAuthenticated()) {
    router.replace("/");
  }
}, [router]);

// --- States ---
const [loading, setLoading] = useState(false);
const [otp, setOtp] = useState(["", "", "", ""]);
const [phoneNumber, setPhoneNumber] = useState("");
const [otpSuccess, setOtpSuccess] = useState(false);
const [error, setError] = useState("");
const [otpError, setOtpError] = useState("");

// Auto-focus on the first OTP digit when the OTP screen becomes active
useEffect(() => {
  if (otpSuccess) {
    setTimeout(() => {
      document.getElementById("otp-0")?.focus();
    }, 50);
  }
}, [otpSuccess]);

// Clean UI revert to phone screen
const handleBackToPhone = () => {
  setOtpSuccess(false);
  setOtp(["", "", "", ""]);
  setOtpError("");
  setError("");
};

// Send OTP Logic
const sendOtp = async () => {
  setLoading(true);
  setError("");
  const url = `${API_BASE_URL}/admin/send-otp`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ mobile_number: phoneNumber, role_id: 8 }),
    });
    const data = await response.json();
    if (response.ok && data.status === "success") {
      window.localStorage.setItem("user_role_id", data?.data?.app_user_data?.role_id);
      window.localStorage.setItem("app_user_id", data?.data?.app_user_data?._id);
      setOtpSuccess(true);
    } else {
      setError(data?.message || "Failed to send OTP. Please try again.");
    }
  } catch (err) {
    setError("An operational error occurred while sending the OTP.");
  } finally {
    setLoading(false);
  }
};

// Validate OTP Logic
const validateOtp = async (e) => {
  if (e) e.preventDefault(); // Prevents page reload on form submit
  if (otp.join("").length < 4 || loading) return;

  setLoading(true);
  setOtpError("");
  const url = `${API_BASE_URL}/admin/otp-validate`;
  const userroleid = window.localStorage.getItem("user_role_id");
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        otp: otp.join(""),
        mobile_number: phoneNumber,
        role_id: userroleid,
      }),
    });
    const data = await response.json();
    if (data.status === "success") {
      setAuthCredentials(phoneNumber, data.jwt_token);
      router.push("/");
    } else {
      setOtpError("Invalid verification code. Please check and retry.");
    }
  } catch (err) {
    setOtpError("An error occurred during verification.");
  } finally {
    setLoading(false);
  }
};

const handlePhoneSubmit = async (e) => {
  e.preventDefault();
  if (phoneNumber.length === 10) {
    await sendOtp();
  } else {
    setError("Please enter a valid 10-digit mobile number.");
  }
};

// Paste handler for OTP inputs
const handleOtpPaste = (e) => {
  const pasteData = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 4);
  if (pasteData.length > 0) {
    const newOtp = [...otp];
    for (let i = 0; i < pasteData.length; i++) {
      newOtp[i] = pasteData[i];
    }
    setOtp(newOtp);
    const targetIndex = pasteData.length === 4 ? 3 : pasteData.length;
    document.getElementById(`otp-${targetIndex}`)?.focus();
  }
  e.preventDefault();
};

const ButtonLoader = () => (
  <div className="flex items-center justify-center gap-2.5">
    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
    <span className="font-medium tracking-wide">Processing Securely...</span>
  </div>

);
const PHONE_PLACEHOLDERS = ["Enter 10 digit mobile no", "eg: 9123456789"];

const [placeholderIndex, setPlaceholderIndex] = useState(0);

useEffect(() => {
if (phoneNumber) return;
const interval = setInterval(() => {
  setPlaceholderIndex((i) => (i + 1) % PHONE_PLACEHOLDERS.length);
}, 2200);
return () => clearInterval(interval);
}, [phoneNumber]);

const currentPlaceholder =
PHONE_PLACEHOLDERS[placeholderIndex] ?? PHONE_PLACEHOLDERS[0];

return (
  <div
    className="relative min-h-screen w-full flex justify-center items-center p-4 sm:p-6 bg-cover bg-center bg-no-repeat antialiased transition-all duration-300"
    style={{ backgroundImage: "url('/Untitled design (2).jpg.jpeg')" }} 
    // style={{ backgroundImage: "url('/logingbg.webp')" }} 
  >
  
    <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]" />

    {/* Card Container Layout */}
    <div className="relative z-10 flex flex-col md:flex-row w-full max-w-4xl bg-white rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.3)] overflow-hidden min-h-[460px]">

      {/* Left Aspect Banner */}
      <div className="relative bg-gradient-to-br from-blue-600 to-blue-800 h-44 sm:h-52 md:h-auto w-full md:w-[45%] shrink-0 overflow-hidden">
        <Image
          className="h-full w-full object-cover object-center transform transition duration-700 hover:scale-105"
          width={1200}
          height={1200}
          src="/logowebp.webp"
          alt="Zuget Brand Identity Visual"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
      </div>

      {/* Right Dynamic Interface Canvas */}
      <div className="flex-1 flex flex-col justify-center p-6 sm:p-10 lg:p-12 bg-white transition-all duration-300">
        {!otpSuccess ? (
          /* PHONE NUMBER SCREEN */
          <form onSubmit={handlePhoneSubmit} className="w-full max-w-md mx-auto space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-extrabold text-3xl tracking-tight text-slate-900">Welcome Back</h2>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Merchant Portal Access</p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">WhatsApp Mobile Number</label>
              <div className="relative rounded-xl shadow-xs">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={phoneNumber}
                  disabled={loading}
                  onChange={(e) => {
                    if (error) setError("");
                    setPhoneNumber(e.target.value.replace(/[^0-9]/g, "").slice(0, 10));
                  }}
                  className="w-full px-4 py-3.5 text-lg font-medium bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-4 focus:ring-purple-600/10 focus:border-purple-600 focus:bg-white placeholder:text-slate-400 placeholder:font-normal placeholder:text-base tracking-wider transition-all"
placeholder={currentPlaceholder}
                />
              </div>
              {error && (
                <p className="text-rose-500 font-medium text-xs bg-rose-50/50 border border-rose-100 rounded-lg px-3 py-1.5 animate-pulse">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || phoneNumber.length < 10}
              className="w-full bg-purple-600 hover:bg-purple-700 active:scale-[0.98] text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-purple-600/20 hover:shadow-xl hover:shadow-purple-600/30 transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer text-base"
            >
              {loading ? <ButtonLoader /> : "Send WhatsApp OTP"}
            </button>
          </form>
        ) : (
          /* OTP VERIFICATION SCREEN */
          <form onSubmit={validateOtp} className="w-full max-w-md mx-auto space-y-7">
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleBackToPhone}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-purple-600 transition-colors group cursor-pointer"
              >
                <FaArrowLeft className="transform group-hover:-translate-x-0.5 transition-transform" /> Change Phone Number
              </button>
              <div className="pt-1">
                <p className="font-extrabold text-2xl tracking-tight flex flex-wrap items-center gap-2 text-slate-900">
                  Verify Code
                </p>
                <p className="text-sm font-medium text-slate-500 mt-1 flex items-center gap-1.5">
                  Sent securely to <span className="text-slate-800 font-semibold">{phoneNumber}</span>
                  <FaWhatsapp className="text-emerald-500 text-lg shrink-0" />
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex gap-3 justify-between w-full">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    disabled={loading}
                    onPaste={handleOtpPaste}
                    onChange={(e) => {
                      if (otpError) setOtpError("");
                      const value = e.target.value.replace(/[^0-9]/g, "");
                      const newOtp = [...otp];
                      newOtp[index] = value;
                      setOtp(newOtp);

                      if (value && index < otp.length - 1) {
                        document.getElementById(`otp-${index + 1}`)?.focus();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace") {
                        const newOtp = [...otp];
                        if (otp[index]) {
                          newOtp[index] = "";
                          setOtp(newOtp);
                        } else if (index > 0) {
                          newOtp[index - 1] = "";
                          setOtp(newOtp);
                          document.getElementById(`otp-${index - 1}`)?.focus();
                        }
                        e.preventDefault();
                      }
                    }}
                    className="w-[22%] aspect-square text-center text-xl font-bold border-2 border-slate-200 rounded-xl bg-slate-50 focus:ring-4 focus:ring-purple-600/10 focus:border-purple-600 focus:bg-white outline-hidden transition-all text-slate-900"
                  />
                ))}
              </div>

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={loading || otp.join("").length < 4}
                  className="w-full bg-purple-600 hover:bg-purple-700 active:scale-[0.98] text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-purple-600/20 hover:shadow-xl hover:shadow-purple-600/30 transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer text-base"
                >
                  {loading ? <ButtonLoader /> : "Verify & Log In"}
                </button>
                {otpError && (
                  <p className="text-rose-500 font-medium text-xs bg-rose-50/50 border border-rose-100 rounded-lg px-3 py-1.5 text-center animate-pulse">
                    {otpError}
                  </p>
                )}
              </div>
            </div>
          </form>
        )}
      </div>

    </div>
  </div>
);
};

export default Login;