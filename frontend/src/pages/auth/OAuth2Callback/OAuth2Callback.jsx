import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";

function OAuth2Callback() {
  const navigate = useNavigate();
  const { loginWithTokens } = useAuth();

  const processedRef = useRef(false);

  useEffect(() => {
    // Prevent React StrictMode / re-render from processing the callback twice
    if (processedRef.current) {
      return;
    }

    processedRef.current = true;

    try {
      const searchParams = new URLSearchParams(window.location.search);
      const queryError = searchParams.get("error");
      if (queryError) {
        navigate(`/login?error=${encodeURIComponent(queryError)}`, { replace: true });
        return;
      }

      const hash = window.location.hash.substring(1);

      if (!hash) {
        console.error("Google OAuth callback hash is missing.");
        navigate("/login?error=" + encodeURIComponent("Google authentication did not return session tokens."), { replace: true });
        return;
      }

      const params = new URLSearchParams(hash);
      const hashError = params.get("error");
      if (hashError) {
        navigate(`/login?error=${encodeURIComponent(hashError)}`, { replace: true });
        return;
      }

      const accessToken = params.get("accessToken");
      const refreshToken = params.get("refreshToken");
      const username = params.get("username");
      const role = params.get("role");

      if (!accessToken || !refreshToken || !role) {
        console.error("Google login tokens are missing.");
        navigate("/login?error=" + encodeURIComponent("Google authentication tokens were incomplete."), { replace: true });
        return;
      }

      // Save authentication
      loginWithTokens(
        accessToken,
        refreshToken,
        username,
        role
      );

      // Remove tokens from browser URL
      window.history.replaceState(
        {},
        document.title,
        "/oauth2/callback"
      );

      // Go to dashboard
      navigate("/dashboard", { replace: true });

    } catch (error) {
      console.error("Google OAuth callback error:", error);

      navigate("/login?error=" + encodeURIComponent("Unable to complete Google sign-in."), { replace: true });
    }
  }, [navigate, loginWithTokens]);

  return (
    <main className="min-h-screen bg-[var(--background)]">

      <div className="grid min-h-screen lg:grid-cols-2">

        {/* =========================================
            LEFT SIDE
        ========================================== */}
        <section className="relative hidden overflow-hidden bg-[#0f172a] text-white lg:flex">

          {/* Decorative circles */}
          <div className="absolute -right-28 -top-28 h-72 w-72 rounded-full bg-[#1d4ed8]" />

          <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-[#1d4ed8]" />

          <div className="relative z-10 flex w-full flex-col justify-between px-12 py-10 xl:px-16">

            {/* LOGO */}
            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface)] text-2xl font-light text-[#1d4ed8] shadow-sm">
                  +
                </div>

                <div>
                  <div className="text-xl font-bold leading-none">
                    MediCare
                  </div>

                  <div className="mt-1 text-[9px] tracking-[0.25em] text-white/55">
                    HOSPITAL MANAGEMENT
                  </div>
                </div>

              </div>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="text-sm font-medium !text-white/80 no-underline transition hover:!text-white"
              >
                ← Back to website
              </button>

            </div>

            {/* LEFT CONTENT */}
            <div className="max-w-lg">

              <p className="text-[10px] font-bold tracking-[0.22em] text-[#bae6fd]">
                MEDICARE HEALTHCARE PORTAL
              </p>

              <h1 className="mt-6 text-5xl font-bold leading-[1.08] tracking-tight xl:text-6xl">

                Your health,

                <span className="block font-serif font-normal italic text-[#bae6fd]">
                  our priority.
                </span>

              </h1>

              <p className="mt-6 max-w-md text-sm leading-7 text-white/65">
                Securely access your MediCare healthcare portal to manage
                appointments, doctors, medical records and healthcare services.
              </p>

              {/* FEATURES */}
              <div className="mt-10 space-y-5">

                {[
                  [
                    "✓",
                    "Secure access",
                    "Protected healthcare information",
                  ],
                  [
                    "+",
                    "Complete care",
                    "Everything in one place",
                  ],
                  [
                    "♥",
                    "Patient first",
                    "Designed for better care",
                  ],
                ].map(([icon, title, text]) => (
                  <div
                    key={title}
                    className="flex items-center gap-4"
                  >

                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-sm text-[#bae6fd]">
                      {icon}
                    </span>

                    <div>

                      <strong className="block text-sm text-white">
                        {title}
                      </strong>

                      <span className="text-xs text-white/50">
                        {text}
                      </span>

                    </div>

                  </div>
                ))}

              </div>

            </div>

            {/* FOOTER */}
            <div className="flex items-center justify-between text-[9px] text-white/35">

              <span>
                © {new Date().getFullYear()} MediCare Healthcare
              </span>

              <span>
                Care · Security · Trust
              </span>

            </div>

          </div>
        </section>

        {/* =========================================
            RIGHT SIDE
        ========================================== */}
        <section className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-5 py-10 sm:px-8">

          <div className="w-full max-w-md">

            {/* Mobile logo */}
            <div className="mb-14 lg:hidden">

              <button
                type="button"
                onClick={() => navigate("/")}
                className="flex items-center gap-3"
              >

                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1d4ed8] text-2xl font-light text-white">
                  +
                </span>

                <span className="text-left">

                  <strong className="block text-xl leading-none text-[var(--heading)]">
                    MediCare
                  </strong>

                  <small className="text-[9px] tracking-[0.2em] text-[var(--muted)]">
                    HOSPITAL MANAGEMENT
                  </small>

                </span>

              </button>

            </div>

            {/* STATUS ICON */}
            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eff6ff] dark:bg-[#172554]/80 text-2xl font-light text-[#1d4ed8] dark:text-[#38bdf8]">
              +
            </div>

            {/* HEADER */}
            <div>

              <p className="text-[10px] font-bold tracking-[0.22em] text-[#1d4ed8] dark:text-[#38bdf8]">
                SECURE SIGN IN
              </p>

              <h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-[var(--heading)] sm:text-5xl">

                Completing

                <span className="block font-serif font-normal italic text-[#1d4ed8] dark:text-[#38bdf8]">
                  authentication.
                </span>

              </h2>

              <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
                Please wait while we securely complete your Google
                authentication and prepare your MediCare account.
              </p>

            </div>

            {/* LOADING CARD */}
            <div className="mt-9 rounded-2xl border border-[var(--border)] bg-[#f8fcfb] p-5">

              <div className="flex items-center gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] dark:bg-[#172554]/80">

                  <span
                    className="h-6 w-6 animate-spin rounded-full border-[3px] border-[#cfe8e2] border-t-[#1d4ed8]"
                    aria-hidden="true"
                  />

                </div>

                <div>

                  <strong className="block text-sm font-bold text-[var(--heading)]">
                    Signing you in...
                  </strong>

                  <span className="mt-1 block text-xs text-[var(--muted)]">
                    Completing Google authentication
                  </span>

                </div>

              </div>

              {/* Progress line */}
              <div className="mt-5 h-1 overflow-hidden rounded-full bg-[#dceee9]">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-[#1d4ed8]" />
              </div>

            </div>

            {/* SECURITY INFO */}
            <div className="mt-5 flex gap-3 rounded-2xl border border-[var(--border)] bg-[#f0f9ff] dark:bg-[#172554]/60 p-4">

              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-sm font-bold text-[#1d4ed8] dark:text-[#38bdf8]">
                ✓
              </span>

              <div>

                <strong className="block text-sm text-[var(--heading)]">
                  Secure & private
                </strong>

                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                  Your authentication information is being processed securely.
                </p>

              </div>

            </div>

            {/* BACKUP LINK */}
            <div className="mt-7 text-center">

              <button
                type="button"
                onClick={() => navigate("/login", { replace: true })}
                className="text-xs font-semibold text-[#1d4ed8] dark:text-[#38bdf8] transition hover:text-[#0b132b]"
              >
                Return to login
              </button>

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}

export default OAuth2Callback;