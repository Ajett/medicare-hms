import { Link } from "react-router-dom";
import { Plus, Phone, Mail, ShieldCheck, Clock, HeartHandshake, MessageSquareHeart } from "lucide-react";

function PublicFooter() {
  const openAi = () => {
    window.dispatchEvent(new CustomEvent("medicare:open-chatbot"));
  };

  return (
    <footer className="bg-[#0b132b] text-slate-300">
      <div className="mx-auto max-w-[1360px] px-5 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* BRAND */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3 text-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                <Plus className="h-5 w-5 stroke-[2.5]" />
              </span>
              <span className="flex flex-col leading-none">
                <strong className="text-xl font-extrabold tracking-tight text-white">
                  Medi<span className="text-cyan-400">Care</span>
                </strong>
                <small className="mt-1 text-[9px] font-bold tracking-[0.24em] text-slate-400">
                  HEALTHCARE
                </small>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
              Next-generation hospital management connecting patients, doctors,
              clinical records, and 24/7 CareAssist AI support on one unified platform.
            </p>

            <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                Secure Portal
              </span>
              <span className="inline-flex items-center gap-1">
                <HeartHandshake className="h-3.5 w-3.5 text-cyan-400" />
                Patient First
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                24/7 Access
              </span>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Explore
            </h4>
            <div className="flex flex-col gap-3 text-sm">
              <Link to="/about" className="text-slate-300 transition hover:text-cyan-300">
                About Us
              </Link>
              <Link to="/find-doctor" className="text-slate-300 transition hover:text-cyan-300">
                Find a Doctor
              </Link>
              <Link to="/hospitals" className="text-slate-300 transition hover:text-cyan-300">
                Our Hospitals
              </Link>
              <Link to="/specialities" className="text-slate-300 transition hover:text-cyan-300">
                Specialities
              </Link>
            </div>
          </div>

          {/* SERVICES */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Patient Services
            </h4>
            <div className="flex flex-col gap-3 text-sm">
              <Link to="/services" className="text-slate-300 transition hover:text-cyan-300">
                Healthcare Services
              </Link>
              <Link to="/health-library" className="text-slate-300 transition hover:text-cyan-300">
                Health Library
              </Link>
              <Link to="/login" className="text-slate-300 transition hover:text-cyan-300">
                Patient Sign In
              </Link>
              <Link to="/help" className="text-slate-300 transition hover:text-cyan-300">
                Help &amp; FAQs
              </Link>
            </div>
          </div>

          {/* SUPPORT */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              24/7 Support
            </h4>
            <div className="space-y-3 text-sm">
              <a
                href="tel:+9118001234567"
                className="flex items-center gap-2 text-slate-300 transition hover:text-cyan-300"
              >
                <Phone className="h-4 w-4 text-cyan-400" />
                +91 1800 123 4567
              </a>
              <a
                href="mailto:care@medicare.health"
                className="flex items-center gap-2 text-slate-300 transition hover:text-cyan-300"
              >
                <Mail className="h-4 w-4 text-cyan-400" />
                care@medicare.health
              </a>
              <button
                type="button"
                onClick={openAi}
                className="mt-2 inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-blue-950/60 px-4 py-2.5 text-xs font-bold text-cyan-300 transition hover:bg-blue-900/70"
              >
                <MessageSquareHeart className="h-4 w-4" />
                Chat with CareAssist AI
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p className="m-0">
            © {new Date().getFullYear()} MediCare Healthcare. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="text-slate-400 hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-slate-400 hover:text-white">
              Terms of Service
            </Link>
            <Link to="/contact" className="text-slate-400 hover:text-white">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default PublicFooter;
