import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa";
import { useAdminAuth } from "./context/AdminAuthContext";

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAdminAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const destination = location.state?.from?.pathname || "/admin-v2";

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error("Please enter both username and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(username.trim(), password);
      toast.success("Welcome back! Authentication successful.");
      navigate(destination, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Invalid credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgb(var(--portfolio-surface))",
            color: "rgb(var(--portfolio-text))",
            border: "1px solid rgb(var(--portfolio-border))",
            borderRadius: "5px",
            boxShadow: "none",
            fontFamily: '"Inter Tight", sans-serif',
          },
          iconTheme: {
            primary: "rgb(var(--portfolio-accent))",
            secondary: "rgb(var(--portfolio-surface))",
          },
        }}
      />

      <main className="min-h-[82vh] bg-bg px-4 py-10 font-sans text-text sm:px-6 sm:py-16">
        <div className="mx-auto flex min-h-[62vh] w-full max-w-5xl flex-col justify-center motion-safe:animate-fade-in-up">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="group mb-8 inline-flex min-h-11 w-fit items-center gap-2 px-1 font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          >
            <FaArrowLeft className="text-[10px] transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
            <span>Back to Portfolio</span>
          </button>

          <div className="grid gap-8 md:grid-cols-12 md:items-center md:gap-12">
            <header className="order-1 md:order-1 md:col-span-5">
              <p className="mb-5 font-mono text-xs uppercase tracking-widest text-muted">
                Admin console
              </p>
              <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-text sm:text-6xl">
                Sign in<span className="text-accent">.</span>
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-6 text-muted sm:text-base">
                Manage your portfolio content.
              </p>
            </header>

            <section className="order-2 border border-border bg-surface p-5 sm:p-8 md:order-2 md:col-span-7">
              <form
                onSubmit={handleLogin}
                aria-busy={isSubmitting}
                className="space-y-6"
              >
                <div>
                  <label
                    htmlFor="admin-username"
                    className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text"
                  >
                    <span>Username</span>
                    <span className="text-muted">Required</span>
                  </label>
                  <input
                    id="admin-username"
                    type="text"
                    required
                    autoFocus
                    autoComplete="username"
                    placeholder="Enter admin username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text"
                  >
                    <span>Password</span>
                    <span className="text-muted">Required</span>
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="min-h-11 w-full rounded-[5px] border border-border bg-surface py-2.5 pl-3.5 pr-20 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-pressed={showPassword}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 min-h-11 -translate-y-1/2 px-2 font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[5px] bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <span className="font-mono text-xs uppercase tracking-wide">
                      Signing in…
                    </span>
                  ) : (
                    <>
                      <span>Sign In to Dashboard</span>
                      <FaArrowRight className="text-xs transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </>
                  )}
                </button>
              </form>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
