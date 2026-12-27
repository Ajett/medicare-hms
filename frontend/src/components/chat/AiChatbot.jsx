import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bot,
  Send,
  X,
  Sparkles,
  Trash2,
  Maximize2,
  Minimize2,
  Stethoscope,
  Building2,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  Phone,
  MapPin,
  MessageSquareHeart,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/useAuth";

const STORAGE_KEY = "medicare_ai_chat_history_v1";

function formatInlineMarkdown(text) {
  if (!text) return null;
  return text.split("\n").map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
    return (
      <p key={lineIdx} className={`${lineIdx > 0 ? "mt-1.5" : ""} m-0 leading-relaxed`}>
        {parts.map((part, idx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={idx} className="font-semibold text-inherit">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={idx}
                className="rounded bg-black/8 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (linkMatch) {
            return (
              <span key={idx} className="font-semibold underline decoration-dotted">
                {linkMatch[1]}
              </span>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </p>
    );
  });
}

export default function AiChatbot() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [suggestions, setSuggestions] = useState([
    "Find a Cardiologist",
    "Show MediCare hospital locations",
    "How do I book an appointment?",
    "I have recurring headaches — which specialist?",
  ]);

  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore parse errors
    }
    return [
      {
        id: "welcome",
        role: "assistant",
        content:
          "Namaste! I'm **MediCare CareAssist AI**, your 24/7 healthcare support companion.\n\nAsk me to find specialists, check hospital locations, guide you on appointments, billing, or medical records.",
        actions: [
          { label: "Find a Doctor", path: "/find-doctor" },
          { label: "Our Hospitals", path: "/hospitals" },
        ],
        timestamp: new Date().toISOString(),
      },
    ];
  });

  const scrollRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore storage quota
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  const sendMessage = useCallback(
    async (textOverride) => {
      const text = (textOverride ?? input).trim();
      if (!text || sending) return;

      const userMsg = {
        id: `u-${Date.now()}`,
        role: "user",
        content: text,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      if (!textOverride) setInput("");
      setSending(true);

      try {
        const historyPayload = messages.slice(-6).map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const res = await api.post("/api/public/chat", {
          message: text,
          history: historyPayload,
          currentPage: pathname,
        });

        const data = res.data || {};
        const botMsg = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            "I'm here to help! Please try asking about doctors, hospitals, or appointments.",
          doctors: data.doctors || [],
          hospitals: data.hospitals || [],
          actions: data.actions || [],
          suggestions: data.suggestions || [],
          poweredBy: data.poweredBy || "MediCare CareAssist AI",
          timestamp: data.timestamp || new Date().toISOString(),
        };

        setMessages((prev) => [...prev, botMsg]);
        if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          setSuggestions(data.suggestions);
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content:
              "I'm having trouble connecting to the support server right now. You can still browse **Doctors**, **Hospitals**, or reach our 24/7 helpline at **+91 1800 123 4567**.",
            actions: [
              { label: "Find a Doctor", path: "/find-doctor" },
              { label: "Help Center", path: "/help" },
            ],
            timestamp: new Date().toISOString(),
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    [input, sending, messages, pathname]
  );

  useEffect(() => {
    const handleOpenEvent = (e) => {
      setOpen(true);
      if (e?.detail?.prompt) {
        sendMessage(e.detail.prompt);
      }
    };
    window.addEventListener("medicare:open-chatbot", handleOpenEvent);
    return () => window.removeEventListener("medicare:open-chatbot", handleOpenEvent);
  }, [sendMessage]);

  useEffect(() => {
    if (!open) return;
    api
      .get("/api/public/chat/suggestions")
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setSuggestions(res.data);
        }
      })
      .catch(() => {});
  }, [open, isAuthenticated]);

  const clearChat = () => {
    const initial = [
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        content: isAuthenticated
          ? `Fresh session started for **${user?.username}**! How can I assist you with your healthcare portal today?`
          : "Fresh session started! Ask me about specialist doctors, hospital locations, appointments, or support.",
        actions: [
          { label: "Find a Doctor", path: "/find-doctor" },
          { label: "Our Hospitals", path: "/hospitals" },
        ],
        timestamp: new Date().toISOString(),
      },
    ];
    setMessages(initial);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const setFeedback = (id, value) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, feedback: value } : m))
    );
  };

  const handleNavigate = (path) => {
    navigate(path);
    if (window.innerWidth < 640) {
      setOpen(false);
    }
  };

  return (
    <>
      {/* FLOATING LAUNCHER */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open MediCare AI Support Assistant"
          className="group fixed bottom-5 right-5 z-[1150] flex items-center gap-3 rounded-full bg-[#1d4ed8] px-4 py-3.5 text-white shadow-[0_14px_34px_rgba(0,107,85,0.34)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0b132b] dark:bg-[#2563eb] dark:hover:bg-[#06b6d4]"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
            <MessageSquareHeart className="h-5 w-5 text-white" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1d4ed8] bg-[#4ade80]" />
          </span>
          <span className="hidden pr-1 text-left sm:block">
            <span className="block text-xs font-bold leading-tight text-white">
              CareAssist AI
            </span>
            <span className="block text-[10px] font-medium text-[#bae6fd]">
              24/7 Support
            </span>
          </span>
        </button>
      )}

      {/* CHAT WIDGET DRAWER */}
      {open && (
        <div
          role="dialog"
          aria-label="MediCare AI Customer Support"
          className={`fixed bottom-0 right-0 z-[1200] flex flex-col overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_60px_rgba(15,23,42,0.3)] transition-all duration-200 sm:bottom-5 sm:right-5 sm:rounded-3xl ${
            expanded
              ? "h-full w-full sm:h-[82vh] sm:w-[540px]"
              : "h-[90vh] w-full sm:h-[610px] sm:w-[410px]"
          }`}
        >
          {/* HEADER */}
          <div className="relative flex items-center justify-between bg-gradient-to-r from-[#0b132b] to-[#1d4ed8] px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                <Bot className="h-5 w-5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1d4ed8] bg-[#4ade80]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="m-0 text-sm font-bold text-white">
                    MediCare CareAssist
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-[#bae6fd]">
                    <Sparkles className="h-2.5 w-2.5" />
                    AI
                  </span>
                </div>
                <p className="m-0 mt-0.5 text-[11px] text-white/80">
                  Online 24/7 · Live Hospital & Doctor Directory
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearChat}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                title={expanded ? "Compact view" : "Expand view"}
                aria-label={expanded ? "Compact view" : "Expand view"}
                className="hidden rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white sm:inline-flex"
              >
                {expanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* MESSAGES */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto bg-[var(--background)] p-4"
          >
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13px] shadow-sm ${
                      isUser
                        ? "rounded-br-md bg-[#1d4ed8] text-white dark:bg-[#2563eb]"
                        : "rounded-bl-md border border-[var(--border)] bg-[var(--surface)] text-[var(--heading)]"
                    }`}
                  >
                    {formatInlineMarkdown(m.content)}

                    {/* EMBEDDED DOCTOR CARDS */}
                    {Array.isArray(m.doctors) && m.doctors.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {m.doctors.map((doc) => (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => handleNavigate(`/doctors/${doc.id}`)}
                            className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-2.5 text-left transition hover:border-[#1d4ed8] hover:bg-[#eff6ff] dark:hover:border-[#22d3ee] dark:hover:bg-[#1e293b]"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1d4ed8] text-white">
                              <Stethoscope className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="m-0 truncate text-xs font-bold text-[var(--heading)]">
                                {doc.name}
                              </p>
                              <p className="m-0 truncate text-[11px] font-medium text-[#1d4ed8] dark:text-[#22d3ee]">
                                {doc.specialization}
                              </p>
                              <p className="m-0 truncate text-[10px] text-[var(--muted)]">
                                {doc.hospitalName || doc.location || "MediCare Network"}
                              </p>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#1d4ed8] dark:text-[#22d3ee]" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* EMBEDDED HOSPITAL CARDS */}
                    {Array.isArray(m.hospitals) && m.hospitals.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {m.hospitals.map((hosp) => (
                          <button
                            key={hosp.id}
                            type="button"
                            onClick={() => handleNavigate(`/hospitals/${hosp.id}`)}
                            className="flex w-full items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-2.5 text-left transition hover:border-[#1d4ed8] hover:bg-[#eff6ff] dark:hover:border-[#22d3ee] dark:hover:bg-[#1e293b]"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#1d4ed8] dark:bg-[#172554] dark:text-[#22d3ee]">
                              <Building2 className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="m-0 truncate text-xs font-bold text-[var(--heading)]">
                                {hosp.name}
                              </p>
                              <p className="m-0 mt-0.5 flex items-center gap-1 truncate text-[11px] text-[var(--muted)]">
                                <MapPin className="h-3 w-3 shrink-0" />
                                {hosp.location}
                              </p>
                              {hosp.phone && (
                                <p className="m-0 mt-0.5 flex items-center gap-1 text-[10px] text-[#1d4ed8] dark:text-[#22d3ee]">
                                  <Phone className="h-3 w-3 shrink-0" />
                                  {hosp.phone}
                                </p>
                              )}
                            </div>
                            <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[#1d4ed8] dark:text-[#22d3ee]" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* ACTION BUTTONS */}
                    {Array.isArray(m.actions) && m.actions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {m.actions.map((act) => (
                          <button
                            key={act.label + act.path}
                            type="button"
                            onClick={() => handleNavigate(act.path)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#eff6ff] px-2.5 py-1.5 text-[11px] font-semibold text-[#1d4ed8] transition hover:bg-[#1d4ed8] hover:text-white dark:bg-[#172554] dark:text-[#38bdf8] dark:hover:bg-[#2563eb] dark:hover:text-white"
                          >
                            {act.label}
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* META & FEEDBACK */}
                  {!isUser && (
                    <div className="mt-1 flex items-center gap-2 px-1 text-[10px] text-[var(--muted)]">
                      <span>{m.poweredBy || "CareAssist AI"}</span>
                      {m.id !== "welcome" && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setFeedback(m.id, "up")}
                            aria-label="Helpful"
                            className={`rounded p-0.5 transition ${
                              m.feedback === "up"
                                ? "text-[#1d4ed8] dark:text-[#22d3ee]"
                                : "hover:text-[#1d4ed8] dark:hover:text-[#22d3ee]"
                            }`}
                          >
                            <ThumbsUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFeedback(m.id, "down")}
                            aria-label="Not helpful"
                            className={`rounded p-0.5 transition ${
                              m.feedback === "down"
                                ? "text-red-500"
                                : "hover:text-red-500"
                            }`}
                          >
                            <ThumbsDown className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* TYPING INDICATOR */}
            {sending && (
              <div className="flex items-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#1d4ed8] dark:bg-[#22d3ee] [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#1d4ed8] dark:bg-[#22d3ee] [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#1d4ed8] dark:bg-[#22d3ee]" />
                </div>
              </div>
            )}
          </div>

          {/* SUGGESTION CHIPS */}
          {suggestions.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2">
              {suggestions.slice(0, 4).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  disabled={sending}
                  className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-medium text-[#1d4ed8] transition hover:border-[#1d4ed8] hover:bg-[#eff6ff] disabled:opacity-50 dark:text-[#38bdf8] dark:hover:border-[#22d3ee] dark:hover:bg-[#1e293b]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* INPUT BAR */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--surface)] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about doctors, symptoms, bills, or hospitals..."
              className="h-11 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 text-sm text-[var(--heading)] outline-none transition placeholder:text-[var(--muted)] focus:border-[#1d4ed8] dark:focus:border-[#22d3ee]"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1d4ed8] text-white shadow-sm transition hover:bg-[#0b132b] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#2563eb] dark:hover:bg-[#06b6d4]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
