import React, { useState, useEffect } from "react";
import { 
  Bot, FileSpreadsheet, Layout, Sparkles, 
  Settings, Award, Terminal, ClipboardList, 
  ExternalLink, LogIn, AlertCircle, ShieldCheck, ShieldAlert
} from "lucide-react";
import OnboardingPOCView from "./components/OnboardingPOCView";
import ExcelParserView from "./components/ExcelParserView";
import PresentationGuide from "./components/PresentationGuide";
import { OnboardingTask } from "./types";

const DEFAULT_TASKS: OnboardingTask[] = [
  {
    id: "init-1",
    taskName: "IT Hardware Setup & Platform Access Logins",
    onboardingPhase: "Phase 1 - Welcome Orientation",
    priority: "High",
    status: "Done",
    owner: "Benny",
    dueDate: "2026-06-25",
    notes: "Log into Slack, Gmail, Monday.com and Gainsight Sandbox.",
    team: "Enterprise CS",
    employeeName: "Benny"
  },
  {
    id: "init-2",
    taskName: "Onboarding Buddy Expectation Sync & Coffee Chat",
    onboardingPhase: "Phase 1 - Welcome Orientation",
    priority: "High",
    status: "In Progress",
    owner: "Mark Fletcher",
    dueDate: "2026-06-29",
    notes: "Sync on communication rhythms, typical workflows, and buddy roles.",
    team: "Enterprise CS",
    employeeName: "Benny"
  },
  {
    id: "init-3",
    taskName: "Study Customer Success Playbook & Core Value Frameworks",
    onboardingPhase: "Phase 1 - Welcome Orientation",
    priority: "Medium",
    status: "Not Started",
    owner: "Benny",
    dueDate: "2026-06-30",
    notes: "Read the value maps and standard escalation channels document.",
    team: "Enterprise CS",
    employeeName: "Benny"
  },
  {
    id: "init-4",
    taskName: "Shadow 3 Live Kickoff Meetings or Renewal Status Calls",
    onboardingPhase: "Phase 2 - Tool certifications",
    priority: "High",
    status: "Not Started",
    owner: "Benny",
    dueDate: "2026-07-03",
    notes: "Focus on contract alignment strategies and product health checks.",
    team: "Enterprise CS",
    employeeName: "Benny"
  },
  {
    id: "init-5",
    taskName: "Complete GainSight/Salesforce Certification Exams",
    onboardingPhase: "Phase 2 - Tool certifications",
    priority: "High",
    status: "Not Started",
    owner: "Mark Fletcher",
    dueDate: "2026-07-07",
    notes: "Required before real-time account handover and transitional tracking.",
    team: "Enterprise CS",
    employeeName: "Benny"
  }
];

export default function App() {
  const [currentTab, setCurrentTab] = useState<"poc" | "personalizer" | "parser" | "deck">("poc");
  
  const [ssoConnected, setSsoConnected] = useState<boolean>(true);
  
  const ssoEmail = "benny.k@carnelian365.onmicrosoft.com";
  const ssoName = ssoConnected ? ssoEmail.split("@")[0].split(".")[0].replace(/^\w/, (c) => c.toUpperCase()) : "Guest";

  const [employeeName, setEmployeeName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("sygnia_onboard_employee_name");
      if (saved) return saved;
    } catch (e) {}
    return "Benny";
  });

  const [viewerMode, setViewerMode] = useState<"employee" | "manager">("employee");

  // Sync with SSO name if connected
  useEffect(() => {
    if (ssoConnected) {
      setEmployeeName(ssoName);
    }
  }, [ssoConnected]);

  // Global tasks state initialized with either saved tasks or default checklist
  const [tasks, setTasks] = useState<OnboardingTask[]>(() => {
    try {
      const saved = localStorage.getItem("sygnia_onboard_tasks");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to parse saved tasks", e);
    }
    return DEFAULT_TASKS;
  });

  // Save tasks to localStorage on update
  useEffect(() => {
    try {
      localStorage.setItem("sygnia_onboard_tasks", JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks", e);
    }
  }, [tasks]);

  // Save employeeName to localStorage on update
  useEffect(() => {
    try {
      localStorage.setItem("sygnia_onboard_employee_name", employeeName);
    } catch (e) {
      console.error("Failed to save employee name", e);
    }
  }, [employeeName]);

  const handleParsedDataLoaded = (parsedTasksList: OnboardingTask[], parsedEmployeeName?: string) => {
    setTasks(parsedTasksList);
    if (parsedEmployeeName) {
      setEmployeeName(parsedEmployeeName);
    }
  };

  return (
    <div className="min-h-screen bg-sygnia-black flex flex-col font-sans text-zinc-100 antialiased selection:bg-sygnia-gold/30">
      
      {/* Universal Sticky Header */}
      <header className="sticky top-0 z-50 bg-sygnia-panel/95 backdrop-blur-md border-b border-sygnia-border/80 px-6 py-4 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-start">
          <div className="flex items-center gap-3">
            <div className="relative h-16 w-16 bg-gradient-to-b from-[#1b2520] to-[#121815] rounded-xl flex items-center justify-center overflow-hidden shadow-[0_0_15px_rgba(212,163,89,0.2)] border-2 border-sygnia-gold shrink-0 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_25px_rgba(212,163,89,0.5)] group">
              <div className="absolute inset-0 bg-gradient-to-t from-sygnia-black/60 to-transparent z-10"></div>
              <img 
                src="/src/assets/images/wolf_premium_logo_1783427239390.jpg" 
                alt="Sygnia Cyber Wolf" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover relative z-0 transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-white text-xl tracking-widest uppercase">
                  SYGNIA <span className="text-sygnia-gold font-light">ONBOARD</span>
                </span>
              </div>
            </div>
          </div>

          {/* Slogan Badge for Mobile/Small Screens */}
          <div className="sm:hidden">
            <span className="font-mono text-[9px] font-bold text-sygnia-gold tracking-widest border border-sygnia-gold-glow-strong px-2 py-1 rounded bg-sygnia-gold-glow">
              WE CYBER HARDER!
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-row flex-nowrap items-center bg-sygnia-panel-light p-1 rounded-xl border border-sygnia-border w-full lg:w-auto overflow-x-auto scrollbar-none gap-1 shrink-0">
          <button
            onClick={() => setCurrentTab("poc")}
            className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              currentTab === "poc" 
                ? "bg-sygnia-gold text-sygnia-black shadow-md shadow-sygnia-gold/20 border border-sygnia-gold-glow-strong" 
                : "text-zinc-400 hover:text-white hover:bg-sygnia-panel"
            }`}
          >
            <Layout className="w-3.5 h-3.5" /> Active Checklist
          </button>
          
          <button
            onClick={() => setCurrentTab("personalizer")}
            className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              currentTab === "personalizer" 
                ? "bg-sygnia-gold text-sygnia-black shadow-md shadow-sygnia-gold/20 border border-sygnia-gold-glow-strong" 
                : "text-zinc-400 hover:text-white hover:bg-sygnia-panel"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Plan Personalizer
          </button>
          
          <button
            onClick={() => setCurrentTab("parser")}
            className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              currentTab === "parser" 
                ? "bg-sygnia-gold text-sygnia-black shadow-md shadow-sygnia-gold/20 border border-sygnia-gold-glow-strong" 
                : "text-zinc-400 hover:text-white hover:bg-sygnia-panel"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Integration & Notion/Excel Parser
          </button>

          <button
            onClick={() => setCurrentTab("deck")}
            className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              currentTab === "deck" 
                ? "bg-sygnia-gold text-sygnia-black shadow-md shadow-sygnia-gold/20 border border-sygnia-gold-glow-strong" 
                : "text-zinc-400 hover:text-white hover:bg-sygnia-panel"
            }`}
          >
            <Award className="w-3.5 h-3.5" /> Hackathon Pitch Deck
          </button>
        </nav>

        {/* Viewer Switcher & SSO Login on Right */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto shrink-0 justify-between lg:justify-end">
          
          {/* SSO Login Status */}
          <button 
            onClick={() => setSsoConnected(!ssoConnected)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all border flex items-center gap-1.5 cursor-pointer max-w-[240px] ${
              ssoConnected 
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/15" 
                : "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/15"
            }`}
            title="SSO Provider"
          >
            <LogIn className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[150px] sm:max-w-[180px]">
              {ssoConnected ? "SSO: benny.k@carnelian365.onmicrosoft.com" : "Sign In with SSO"}
            </span>
          </button>

          {/* Viewer Mode Segmented Controller */}
          <div className="bg-sygnia-panel-light p-1 rounded-xl border border-sygnia-border flex items-center gap-1">
            <button
              onClick={() => setViewerMode("employee")}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                viewerMode === "employee" 
                  ? "bg-sygnia-gold text-sygnia-black shadow-sm" 
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Viewer: Employee
            </button>
            <button
              onClick={() => setViewerMode("manager")}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                viewerMode === "manager" 
                  ? "bg-sygnia-gold text-sygnia-black shadow-sm" 
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Viewer: Manager
            </button>
          </div>

          <div className="hidden xl:flex items-center gap-2 text-sygnia-muted text-[10px] font-mono uppercase tracking-wider border-l border-sygnia-border pl-3">
            <span className={`w-2 h-2 rounded-full ${ssoConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`}></span>
            <span>{ssoConnected ? "Secured" : "Offline"}</span>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        
        {/* Tab Selection Renderers */}
        <div className="min-h-[500px]">
          {(currentTab === "poc" || currentTab === "personalizer") && (
            <OnboardingPOCView 
              currentTasks={tasks} 
              onTasksUpdate={setTasks} 
              selectedEmployeeName={employeeName}
              viewerMode={viewerMode}
              currentTab={currentTab}
            />
          )}

          {currentTab === "parser" && (
            <ExcelParserView 
              onParsedDataLoaded={handleParsedDataLoaded}
            />
          )}

          {currentTab === "deck" && (
            <PresentationGuide />
          )}
        </div>

      </main>

      {/* Corporate Humble Footer */}
      <footer className="bg-sygnia-panel text-sygnia-muted py-6 px-6 mt-12 border-t border-sygnia-border text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 font-black text-white uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-sygnia-gold" /> SYGNIA CO. TACTICAL CORE
            </div>
            <p className="text-[11px] text-zinc-500">Formulated and crafted for the Customer Success Gathering Hackathon 2026 • We Cyber Harder!</p>
          </div>
          
          <div className="flex gap-6 text-[11px] text-zinc-500 font-mono uppercase tracking-wider">
            <span>Corporate Security Compliant</span>
            <span>Local State Storage Sync</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
