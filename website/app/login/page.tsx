"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { REDIRECT_AFTER_LOGIN_KEY } from "@/hooks/useAuthGuard";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, setUser, setToken } = useAppStore();
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);

  function getPostLoginRedirect(): string {
    try {
      const saved = sessionStorage.getItem(REDIRECT_AFTER_LOGIN_KEY);
      if (saved) {
        sessionStorage.removeItem(REDIRECT_AFTER_LOGIN_KEY);
        return saved;
      }
    } catch {}
    return "/";
  }

  const [tab, setTab] = useState<"login" | "register">(
    searchParams.get("tab") === "register" ? "register" : "login"
  );
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [regFirst, setRegFirst] = useState("");
  const [regLast, setRegLast] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!loginEmail || !loginPass) {
      setError(t("Please fill in all fields.", "يرجى تعبئة جميع الحقول."));
      return;
    }
    setLoading(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          const data = json.data;
          const avatarFull = data.avatar_url
            ? (data.avatar_url.startsWith("http") ? data.avatar_url : `${apiBase}${data.avatar_url}`)
            : undefined;
          // Set token first (persists to localStorage)
          setToken(data.token);
          // Set all user state from server response
          setUser({
            id: String(data.id),
            name: data.name || loginEmail.split("@")[0],
            email: loginEmail,
            phone: data.phone || "",
            bio: data.bio || "",
            avatar: avatarFull,
          });
          // Set preferences and favorites from server
          useAppStore.setState({
            lang: data.lang || "en",
            darkMode: data.dark_mode || false,
            favourites: data.favourites || [],
          });
          router.push(getPostLoginRedirect());
        } else {
          setError(t("Invalid email or password.", "البريد الإلكتروني أو كلمة المرور غير صحيحة."));
        }
      } else {
        setError(t("Invalid email or password.", "البريد الإلكتروني أو كلمة المرور غير صحيحة."));
      }
    } catch {
      setError(t("Unable to connect to server. Please try again later.", "تعذر الاتصال بالخادم. يرجى المحاولة مرة أخرى لاحقاً."));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!regFirst || !regLast || !regEmail || !regPass) {
      setError(t("Please fill in all required fields.", "يرجى تعبئة جميع الحقول المطلوبة."));
      return;
    }
    if (regPass.length < 8) {
      setError(t("Password must be at least 8 characters.", "يجب أن تكون كلمة المرور 8 أحرف على الأقل."));
      return;
    }
    if (regPass !== regConfirm) {
      setError(t("Passwords do not match.", "كلمتا المرور غير متطابقتين."));
      return;
    }
    setLoading(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiBase}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: `${regFirst} ${regLast}`, email: regEmail, phone: regPhone, password: regPass }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          const data = json.data;
          setUser({ id: String(data.id), name: data.name || `${regFirst} ${regLast}`, email: regEmail, phone: regPhone });
          setToken(data.token);
          router.push(getPostLoginRedirect());
        } else {
          setError(json.error || t("Registration failed.", "فشل التسجيل."));
        }
      } else {
        const json = await res.json().catch(() => null);
        setError(json?.error || t("Registration failed.", "فشل التسجيل."));
      }
    } catch {
      setError(t("Unable to connect to server. Please try again later.", "تعذر الاتصال بالخادم. يرجى المحاولة مرة أخرى لاحقاً."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#fcf9f8] font-body text-zinc-900 min-h-screen flex flex-col">
      {/* Simple Nav */}
      <header className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <Link
            href="/"
            className="text-[#FF385C] text-2xl font-bold tracking-tighter flex items-center gap-1"
            style={{ fontFamily: "var(--font-headline)" }}
          >
            <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              bedtime
            </span>
            <span>Rentify</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1 text-sm font-semibold hover:bg-zinc-100 py-2 px-4 rounded-full transition"
          >
            <span className="material-symbols-outlined text-lg">{lang === "ar" ? "arrow_forward" : "arrow_back"}</span>
            {t("Home", "الرئيسية")}
          </Link>
        </div>
      </header>

      {/* Auth Container */}
      <main className="flex-grow flex items-center justify-center p-4">
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-zinc-200">
            <button
              onClick={() => setTab("login")}
              className={`flex-1 py-4 text-center text-sm font-semibold transition-all border-b-2 ${
                tab === "login"
                  ? "border-zinc-900 text-zinc-900 font-bold"
                  : "border-transparent text-zinc-500 hover:text-zinc-700"
              }`}
            >
              {t("Log In", "تسجيل الدخول")}
            </button>
            <button
              onClick={() => setTab("register")}
              className={`flex-1 py-4 text-center text-sm font-semibold transition-all border-b-2 ${
                tab === "register"
                  ? "border-zinc-900 text-zinc-900 font-bold"
                  : "border-transparent text-zinc-500 hover:text-zinc-700"
              }`}
            >
              {t("Sign Up", "إنشاء حساب")}
            </button>
          </div>

          <div className="p-8">
            <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: "var(--font-headline)" }}>
              {tab === "login" ? t("Welcome back", "أهلاً بعودتك") : t("Create an account", "إنشاء حساب")}
            </h2>

            {error && (
              <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-xl mb-4 border border-red-200">
                {error}
              </div>
            )}

            {/* Login Form */}
            {tab === "login" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-1">
                    {t("Email", "البريد الإلكتروني")}
                  </label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder={t("Email address", "عنوان البريد الإلكتروني")}
                    className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-1">
                    {t("Password", "كلمة المرور")}
                  </label>
                  <div className="relative">
                    <input
                      type={showLoginPass ? "text" : "password"}
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder={t("Password", "كلمة المرور")}
                      className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none pe-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPass(!showLoginPass)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      <span className="material-symbols-outlined text-lg">
                        {showLoginPass ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>
                <div className="text-end">
                  <button type="button" className="text-sm font-semibold text-zinc-600 hover:text-[#FF385C] underline">
                    {t("Forgot password?", "نسيت كلمة المرور؟")}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#FF385C] hover:bg-[#ba0036] text-white font-bold py-3 rounded-lg mt-4 transition-colors disabled:opacity-60"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {loading ? t("Please wait...", "يرجى الانتظار...") : t("Log In", "تسجيل الدخول")}
                </button>

                <div className="relative flex items-center my-2">
                  <div className="flex-grow border-t border-zinc-200" />
                  <span className="mx-3 text-xs text-zinc-400 font-medium">{t("or continue with", "أو المتابعة عبر")}</span>
                  <div className="flex-grow border-t border-zinc-200" />
                </div>

                <button type="button" className="w-full flex items-center justify-center gap-3 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 font-semibold py-3 rounded-lg transition-colors">
                  <svg width="18" height="18" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.08 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-3.59-13.46-8.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                    <path fill="none" d="M0 0h48v48H0z"/>
                  </svg>
                  {t("Continue with Google", "المتابعة باستخدام جوجل")}
                </button>
                <button type="button" className="w-full flex items-center justify-center gap-3 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 font-semibold py-3 rounded-lg transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
                    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
                  </svg>
                  {t("Continue with Facebook", "المتابعة باستخدام فيسبوك")}
                </button>
              </form>
            )}

            {/* Register Form */}
            {tab === "register" && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-zinc-700 mb-1">
                      {t("First Name", "الاسم الأول")}
                    </label>
                    <input
                      type="text"
                      value={regFirst}
                      onChange={(e) => setRegFirst(e.target.value)}
                      placeholder={t("First Name", "الاسم الأول")}
                      className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-zinc-700 mb-1">
                      {t("Last Name", "اسم العائلة")}
                    </label>
                    <input
                      type="text"
                      value={regLast}
                      onChange={(e) => setRegLast(e.target.value)}
                      placeholder={t("Last Name", "اسم العائلة")}
                      className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-1">
                    {t("Email", "البريد الإلكتروني")}
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={t("Email address", "عنوان البريد الإلكتروني")}
                    className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-1">
                    {t("Phone Number", "رقم الهاتف")}
                  </label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="e.g. 07XXXXXXXX"
                    className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-1">
                    {t("Password", "كلمة المرور")}
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPass ? "text" : "password"}
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                      placeholder={t("Min 8 characters", "8 أحرف على الأقل")}
                      className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none pe-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPass(!showRegPass)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      <span className="material-symbols-outlined text-lg">
                        {showRegPass ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-1">
                    {t("Confirm Password", "تأكيد كلمة المرور")}
                  </label>
                  <div className="relative">
                    <input
                      type={showRegConfirm ? "text" : "password"}
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      placeholder={t("Confirm Password", "تأكيد كلمة المرور")}
                      className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#FF385C] focus:border-[#FF385C] outline-none pe-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirm(!showRegConfirm)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      <span className="material-symbols-outlined text-lg">
                        {showRegConfirm ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                <p className="text-xs text-zinc-500 mt-4 leading-relaxed">
                  {t("By signing up, you agree to Rentify's ", "بالتسجيل، توافق على ")}
                  <button type="button" className="underline font-semibold hover:text-[#ba0036]">
                    {t("Terms of Service", "شروط الخدمة")}
                  </button>
                  {t(" and ", " و")}
                  <button type="button" className="underline font-semibold hover:text-[#ba0036]">
                    {t("Privacy Policy", "سياسة الخصوصية")}
                  </button>.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#FF385C] hover:bg-[#ba0036] text-white font-bold py-3 rounded-lg mt-4 transition-colors disabled:opacity-60"
                  style={{ fontFamily: "var(--font-headline)" }}
                >
                  {loading ? t("Please wait...", "يرجى الانتظار...") : t("Sign Up", "إنشاء حساب")}
                </button>

                <div className="relative flex items-center my-2">
                  <div className="flex-grow border-t border-zinc-200" />
                  <span className="mx-3 text-xs text-zinc-400 font-medium">{t("or sign up with", "أو التسجيل عبر")}</span>
                  <div className="flex-grow border-t border-zinc-200" />
                </div>

                <button type="button" className="w-full flex items-center justify-center gap-3 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 font-semibold py-3 rounded-lg transition-colors">
                  <svg width="18" height="18" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.08 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-3.59-13.46-8.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                    <path fill="none" d="M0 0h48v48H0z"/>
                  </svg>
                  {t("Continue with Google", "المتابعة باستخدام جوجل")}
                </button>
                <button type="button" className="w-full flex items-center justify-center gap-3 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 font-semibold py-3 rounded-lg transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
                    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
                  </svg>
                  {t("Continue with Facebook", "المتابعة باستخدام فيسبوك")}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
