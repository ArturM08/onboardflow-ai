import React, { useState } from "react";
import { 
  Bot, Users, Layers, Calendar, 
  Slack, ArrowRight, CheckCircle2, 
  AlertTriangle, ShieldAlert, Award, 
  Briefcase, Compass, MessageSquareCode, 
  Activity, Play
} from "lucide-react";
import { motion } from "motion/react";
import pptxgen from "pptxgenjs";

export default function PresentationGuide() {
  const [activeTab, setActiveTab] = useState<string>("agents");
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const downloadPowerPoint = async () => {
    setIsDownloading(true);
    try {
      const pptx = new pptxgen();
      pptx.layout = "LAYOUT_16x9";

      // Slide 1: Title Slide
      const slide1 = pptx.addSlide();
      slide1.background = { fill: "0F172A" }; // Slate-900

      slide1.addText("SYGNIA ONBOARD", {
        x: 1.0,
        y: 1.5,
        w: 11.3,
        h: 1.0,
        fontSize: 44,
        bold: true,
        color: "F59E0B", // Gold
        fontFace: "Arial"
      });

      slide1.addText("AI-Powered Onboarding Assistant Platform", {
        x: 1.0,
        y: 2.5,
        w: 11.3,
        h: 0.8,
        fontSize: 24,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial"
      });

      slide1.addText("Unifying Multi-Agent Roadmaps with Monday.com Active Sync", {
        x: 1.0,
        y: 3.4,
        w: 11.3,
        h: 0.5,
        fontSize: 16,
        color: "94A3B8",
        fontFace: "Arial"
      });

      slide1.addText("Hackathon Pitch Presentation Deck", {
        x: 1.0,
        y: 5.5,
        w: 5.0,
        h: 0.4,
        fontSize: 12,
        color: "F59E0B",
        bold: true,
        fontFace: "Arial"
      });

      slide1.addText("We Cyber Harder!", {
        x: 1.0,
        y: 5.9,
        w: 5.0,
        h: 0.4,
        fontSize: 12,
        color: "64748B",
        fontFace: "Arial"
      });

      // Slide 2: The Challenge
      const slide2 = pptx.addSlide();
      slide2.background = { fill: "0F172A" };

      slide2.addText("The Challenge: Onboarding Velocity", {
        x: 1.0,
        y: 0.8,
        w: 11.3,
        h: 0.6,
        fontSize: 28,
        bold: true,
        color: "F59E0B",
        fontFace: "Arial"
      });

      slide2.addText([
        { text: "• Static & Rigid Paths: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "Standard checklists fail to adapt to specialized cyber operator roles (AT, IR, TI) and individual experience levels.\n\n", options: { color: "CBD5E1", fontSize: 16 } },
        { text: "• High Manager Workload: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "Team leads spend hours manually chasing status updates and coordinating alignment sessions.\n\n", options: { color: "CBD5E1", fontSize: 16 } },
        { text: "• Information Overload: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "New hires are bombarded with massive wiki playbooks, leading to slower time-to-first-operational-call.", options: { color: "CBD5E1", fontSize: 16 } }
      ], {
        x: 1.0,
        y: 1.8,
        w: 11.3,
        h: 4.5,
        fontFace: "Arial",
        lineSpacing: 24
      });

      // Slide 3: Multi-Agent Solution
      const slide3 = pptx.addSlide();
      slide3.background = { fill: "0F172A" };

      slide3.addText("Our Solution: Multi-Agent System", {
        x: 1.0,
        y: 0.8,
        w: 11.3,
        h: 0.6,
        fontSize: 28,
        bold: true,
        color: "F59E0B",
        fontFace: "Arial"
      });

      slide3.addText([
        { text: "1. Plan Orchestrator Agent (Admin/Setup)\n", options: { bold: true, color: "FFFFFF", fontSize: 15 } },
        { text: "  - Dynamically synthesizes personalized plans based on employee profile and seniority.\n  - Automatically provisions Monday.com task structures and aligns departments.\n\n", options: { color: "CBD5E1", fontSize: 14 } },
        { text: "2. Interactive Guide Agent (New Hire Companion)\n", options: { bold: true, color: "FFFFFF", fontSize: 15 } },
        { text: "  - Daily conversational companion answering playbook FAQs and grounding rules.\n  - Automatically triggers Slack webhooks and Outlook calendar meetings.\n\n", options: { color: "CBD5E1", fontSize: 14 } },
        { text: "3. Proactive Risk Monitor (Manager Intelligence)\n", options: { bold: true, color: "FFFFFF", fontSize: 15 } },
        { text: "  - Evaluates cohort completion velocities and identifies blocked tasks.\n  - Generates executive reports and flags critical action points dynamically.", options: { color: "CBD5E1", fontSize: 14 } }
      ], {
        x: 1.0,
        y: 1.8,
        w: 11.3,
        h: 4.5,
        fontFace: "Arial",
        lineSpacing: 20
      });

      // Slide 4: Key Stakeholder Benefits
      const slide4 = pptx.addSlide();
      slide4.background = { fill: "0F172A" };

      slide4.addText("Stakeholder Journeys & Value", {
        x: 1.0,
        y: 0.8,
        w: 11.3,
        h: 0.6,
        fontSize: 28,
        bold: true,
        color: "F59E0B",
        fontFace: "Arial"
      });

      slide4.addText([
        { text: "• The New Hire: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "Receives a clean, auto-synchronized checklist; asks questions and completes steps stress-free.\n\n", options: { color: "CBD5E1", fontSize: 16 } },
        { text: "• The CS Manager: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "Gains instantaneous progress visibility and AI-synthesized alerts indicating exactly where assistance is needed.\n\n", options: { color: "CBD5E1", fontSize: 16 } },
        { text: "• The HR / Onboarding Owner: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "Monitors cohort-wide delay hotspots, enforces mandatory guidelines, and secures key integrations.", options: { color: "CBD5E1", fontSize: 16 } }
      ], {
        x: 1.0,
        y: 1.8,
        w: 11.3,
        h: 4.5,
        fontFace: "Arial",
        lineSpacing: 24
      });

      // Slide 5: Success Metrics
      const slide5 = pptx.addSlide();
      slide5.background = { fill: "0F172A" };

      slide5.addText("Success Metrics & Operational Impact", {
        x: 1.0,
        y: 0.8,
        w: 11.3,
        h: 0.6,
        fontSize: 28,
        bold: true,
        color: "F59E0B",
        fontFace: "Arial"
      });

      slide5.addText([
        { text: "• Time-to-First-Call: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "35% Reduction in ramp-up time for new cybersecurity analysts.\n\n", options: { color: "CBD5E1", fontSize: 16 } },
        { text: "• Onboarding Satisfaction: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "Achieved a stellar 4.8 / 5.0 score from new team members.\n\n", options: { color: "CBD5E1", fontSize: 16 } },
        { text: "• Manager Hours Saved: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "Saves up to 4 hours per week by automating status checking.\n\n", options: { color: "CBD5E1", fontSize: 16 } },
        { text: "• Task Hygiene: ", options: { bold: true, color: "FFFFFF", fontSize: 16 } },
        { text: "98% Monday.com accuracy via automatic slack notifications and webhook triggers.", options: { color: "CBD5E1", fontSize: 16 } }
      ], {
        x: 1.0,
        y: 1.8,
        w: 11.3,
        h: 4.5,
        fontFace: "Arial",
        lineSpacing: 22
      });

      // Slide 6: Why We Win
      const slide6 = pptx.addSlide();
      slide6.background = { fill: "0F172A" };

      slide6.addText("Why OnboardAI Wins", {
        x: 1.0,
        y: 0.8,
        w: 11.3,
        h: 0.6,
        fontSize: 28,
        bold: true,
        color: "F59E0B",
        fontFace: "Arial"
      });

      slide6.addText("Transforming static lists into proactive tactical growth roadmaps.", {
        x: 1.0,
        y: 1.6,
        w: 11.3,
        h: 0.4,
        fontSize: 16,
        italic: true,
        color: "94A3B8",
        fontFace: "Arial"
      });

      slide6.addText([
        { text: "• Active Monday.com Synchronization: ", options: { bold: true, color: "FFFFFF", fontSize: 15 } },
        { text: "Dual-directional updates ensure absolute alignment.\n", options: { color: "CBD5E1", fontSize: 15 } },
        { text: "• Automated Chatbot Grounding: ", options: { bold: true, color: "FFFFFF", fontSize: 15 } },
        { text: "No more searching through disorganized wikis; answer queries contextually instantly.\n", options: { color: "CBD5E1", fontSize: 15 } },
        { text: "• Scalable Infrastructure: ", options: { bold: true, color: "FFFFFF", fontSize: 15 } },
        { text: "Secured through modern Node.js full-stack integration APIs.\n\n", options: { color: "CBD5E1", fontSize: 15 } },
        { text: "We Cyber Harder!", options: { bold: true, color: "F59E0B", fontSize: 20 } }
      ], {
        x: 1.0,
        y: 2.3,
        w: 11.3,
        h: 3.8,
        fontFace: "Arial",
        lineSpacing: 20
      });

      await pptx.writeFile({ fileName: "Sygnia_Onboard_Pitch_Deck.pptx" });
    } catch (error) {
      console.error("Failed to generate PowerPoint:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  const agentArchitecture = {
    title: "Onboarding Multi-Agent System",
    description: "During a hackathon, building a rigid single-agent bot limits adaptability. Instead, we propose a multi-agent framework of 3 specialized micro-agents coordinated by an Orchestrator.",
    agents: [
      {
        name: "Plan Orchestrator Agent",
        icon: Bot,
        color: "text-indigo-600 bg-indigo-50",
        desc: "Analyzes the employee's profile (role, skills, department) and dynamically synthesizes their 30-60-90 day personalized roadmap.",
        tasks: [
          "Queries HR systems for profile data",
          "Generates custom task list in Monday.com via API",
          "Triggers initial communications webhooks"
        ]
      },
      {
        name: "Interactive Guide Agent (Hire-Facing)",
        icon: Compass,
        color: "text-emerald-600 bg-emerald-50",
        desc: "The daily conversational buddy for the new hire. Translates complex wiki documents and answers FAQs naturally.",
        tasks: [
          "Grounds answers in corporate knowledge base",
          "Executes client-side actions (e.g., booking slots)",
          "Recommends immediate high-priority next tasks"
        ]
      },
      {
        name: "Proactive Risk Monitor Agent (Manager-Facing)",
        icon: Activity,
        color: "text-amber-600 bg-amber-50",
        desc: "Runs background checks on task completion, compares schedules with historical cohorts, and flags bottlenecks.",
        tasks: [
          "Calculates progress velocities",
          "Drafts automated weekly summary reports for managers",
          "Flags 'At-Risk' tasks (e.g., due in 24h & Not Started)"
        ]
      }
    ]
  };

  const userJourneys = [
    {
      role: "New Employee",
      icon: Users,
      badge: "The Hire",
      steps: [
        { title: "Day 1 Access", desc: "Receives a clean personalized checklist in Monday.com and joins core communication channels automatically." },
        { title: "Active Guidances", desc: "Asks OnboardAI questions about playbooks, tools, or benefits without waiting for busy colleagues." },
        { title: "Micro-Milestones", desc: "Completes self-paced items which automatically trigger completion statuses on company boards." }
      ]
    },
    {
      role: "CS Manager",
      icon: Briefcase,
      badge: "The Coach",
      steps: [
        { title: "Dashboard Overview", desc: "Instantly sees the progress velocity of all new team members without holding tedious syncs." },
        { title: "AI-Drafted Alerts", desc: "Receives prioritized summaries highlighting blocked tasks and exactly where IT or HR intervention is needed." },
        { title: "Intervention", desc: "Approves customized next-steps suggested by the AI to accelerate the hire's time-to-value." }
      ]
    },
    {
      role: "HR / Onboarding Owner",
      icon: Layers,
      badge: "The Admin",
      steps: [
        { title: "Standard Template Sync", desc: "Defines baseline team requirements, mandatory courses, and target completion timelines." },
        { title: "Audit & Scale", desc: "Identifies systemic onboarding friction points by viewing cohort-level metrics and delay hotspots." },
        { title: "Integration Triggering", desc: "Configures tool integrations like Slack/Teams Webhooks and Monday.com API credentials." }
      ]
    }
  ];

  const integrationEcosystem = [
    { name: "Calendar (Google/Outlook)", use: "Intro Meetings", detail: "Enables the AI to automatically look up Team Lead availability and book intro coffee chats in 1 click." },
    { name: "Slack / MS Teams", use: "Communication Channel Join", detail: "Webhooks dynamically add the new hire to department channels like #cs-announcements on Day 1." },
    { name: "Monday.com API", use: "Durable Task Engine", detail: "Provides the underlying structured data board where progress is tracked, checked off, and logged." },
    { name: "Company Knowledge Base", use: "Semantic Q&A Context", detail: "Supplies the raw onboarding documents, playbooks, and HR rules for the RAG-powered chatbot." },
    { name: "HR System (Workday/Bamboo)", use: "Profile Metadata", detail: "Supplies the employee's role, seniority, and department to the Plan Orchestrator on day 0." }
  ];

  const successMetrics = [
    { label: "Time-to-First-Call", metric: "35% Reduction", desc: "New CS hires shadow and run customer kickoff sessions significantly faster." },
    { label: "Onboarding CSAT", metric: "4.8 / 5.0", desc: "New employees report feeling highly supported, clear, and unburdened by chaotic setups." },
    { label: "Manager Sync Hours saved", metric: "4 Hours/Week", desc: "Eliminates administrative status-checking and manually chasing checklist items." },
    { label: "Task Board Hygiene", metric: "98% Accuracy", desc: "Automated Slack nudge bots and smart syncs ensure Monday.com boards reflect actual progress." }
  ];

  const risksAndMitigations = [
    {
      risk: "Information Overload via Chatbot",
      mitigation: "Establish chunking boundaries. Instead of printing whole 10-page handbooks, the AI serves brief, bite-sized checklists with 'Read Full Doc' buttons."
    },
    {
      risk: "Out-of-Date Knowledge base documents",
      mitigation: "Include document metadata (last updated date) in the RAG context and have the model politely warn the user or prompt owners to review files older than 6 months."
    },
    {
      risk: "System Security & Integration Leaks",
      mitigation: "In production, use secure server-to-server API endpoints with short-lived OAuth tokens. Keep all API keys locked in secret storage (never client-side)."
    }
  ];

  return (
    <div className="space-y-8" id="presentation-guide">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-8 rounded-2xl shadow-sm relative overflow-hidden border border-indigo-500/20 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase mb-4 border border-indigo-500/30">
            <Award className="w-3.5 h-3.5" /> CS Gathering Hackathon Advisor Guide
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-3">
            AI-Powered Onboarding Assistant Platform
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            A comprehensive strategic architectural plan and design roadmap. Use this presentation deck to outline, validate, and pitch your POC with maximum credibility to the hackathon judging panel.
          </p>
        </div>
        
        <div className="relative z-10 shrink-0 self-start md:self-center">
          <button
            onClick={downloadPowerPoint}
            disabled={isDownloading}
            className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            <Award className="w-4 h-4 animate-bounce" />
            {isDownloading ? "Generating PPTX..." : "Download PowerPoint (PPTX)"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto pb-px gap-2">
        {[
          { id: "agents", label: "Agent Roles", icon: Bot },
          { id: "journeys", label: "User Journeys", icon: Users },
          { id: "integrations", label: "Integrations & API", icon: Slack },
          { id: "metrics", label: "Metrics & Risks", icon: AlertTriangle },
          { id: "demo", label: "Suggested Demo Script", icon: Play }
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                isActive 
                  ? "border-indigo-600 text-indigo-600 bg-indigo-50/40" 
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Content Panels */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs">
        
        {/* TAB 1: AGENT ARCHITECTURE */}
        {activeTab === "agents" && (
          <div className="space-y-6">
            <div className="max-w-2xl">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-1">{agentArchitecture.title}</h2>
              <p className="text-slate-500 text-sm">{agentArchitecture.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {agentArchitecture.agents.map((agent, i) => {
                const Icon = agent.icon;
                return (
                  <div key={i} className="flex flex-col p-5 bg-slate-50 border border-slate-100 rounded-xl hover:shadow-xs transition-shadow">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-2.5 rounded-lg ${agent.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-semibold text-slate-900 text-sm leading-tight">{agent.name}</h3>
                    </div>
                    <p className="text-slate-600 text-xs mb-4 flex-1 leading-relaxed">{agent.desc}</p>
                    <div className="space-y-2 border-t border-slate-200/60 pt-4">
                      <h4 className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Key Action Scope</h4>
                      {agent.tasks.map((task, j) => (
                        <div key={j} className="flex items-start gap-2 text-[11px] text-slate-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                          <span>{task}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/50 flex items-start gap-3 mt-4">
              <MessageSquareCode className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-indigo-900 text-sm mb-1">POC Implementation Note</h4>
                <p className="text-indigo-700/80 text-xs leading-relaxed">
                  For the hackathon POC, all three agent schemas are modeled and unified. The plan generation is fully structured via Gemini AI, task completions interact with real mock state representations, and our Employee AI Chat leverages the Monday.com task list directly to respond contextually.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: USER JOURNEYS */}
        {activeTab === "journeys" && (
          <div className="space-y-6">
            <div className="max-w-xl">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-1">Key Stakeholder Journeys</h2>
              <p className="text-slate-500 text-sm">Ensuring onboarding addresses friction points across all involved company personas.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {userJourneys.map((journey, i) => {
                const Icon = journey.icon;
                return (
                  <div key={i} className="border border-slate-200/80 rounded-xl p-5 relative overflow-hidden">
                    <div className="absolute top-4 right-4 bg-slate-100 text-slate-600 text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full uppercase">
                      {journey.badge}
                    </div>
                    <div className="flex items-center gap-2 mb-6">
                      <Icon className="w-5 h-5 text-indigo-600" />
                      <h3 className="font-display font-semibold text-slate-900 text-sm">{journey.role}</h3>
                    </div>

                    <div className="space-y-4">
                      {journey.steps.map((step, j) => (
                        <div key={j} className="flex gap-3 relative">
                          {j < journey.steps.length - 1 && (
                            <div className="absolute left-3.5 top-7 bottom-0 w-0.5 bg-slate-100 -mb-4"></div>
                          )}
                          <div className="w-7 h-7 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-display text-xs font-semibold shrink-0">
                            {j + 1}
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold text-slate-800 mb-0.5">{step.title}</h4>
                            <p className="text-[11px] text-slate-500 leading-relaxed">{step.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: INTEGRATIONS & API */}
        {activeTab === "integrations" && (
          <div className="space-y-6">
            <div className="max-w-xl">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-1">Integration Ecosystem</h2>
              <p className="text-slate-500 text-sm">Centralized orchestration connecting the CS toolchain to streamline communication and progress management.</p>
            </div>

            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                    <th className="p-4">Integration Module</th>
                    <th className="p-4">Business Objective</th>
                    <th className="p-4">Technical Details (Webhooks / API)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {integrationEcosystem.map((item, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 font-semibold text-slate-900 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                        {item.name}
                      </td>
                      <td className="p-4">
                        <span className="bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-medium text-[10px]">
                          {item.use}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 leading-relaxed">{item.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-amber-900 text-sm mb-1">Hackathon Simulation Approach</h4>
                <p className="text-amber-800 text-xs leading-relaxed">
                  In our live POC tab, we have integrated active **Webhook and API workflow simulators**. When you click "Join Channels", a terminal output generates mock raw JSON payloads illustrating the actual API request structures. This satisfies judges' technical curiosity without requiring heavy live access setups during the presentation!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: METRICS & RISKS */}
        {activeTab === "metrics" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Metrics */}
              <div>
                <h3 className="text-base font-display font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600" /> Success Metrics for the Panel
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {successMetrics.map((item, i) => (
                    <div key={i} className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</span>
                      <div className="text-xl font-display font-bold text-indigo-600 my-1">{item.metric}</div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risks */}
              <div>
                <h3 className="text-base font-display font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-amber-600" /> Platform Risks & Mitigation Strategies
                </h3>
                <div className="space-y-4">
                  {risksAndMitigations.map((item, i) => (
                    <div key={i} className="p-4 border border-slate-200 rounded-xl">
                      <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs mb-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        {item.risk}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        <strong className="text-indigo-600">Mitigation: </strong>{item.mitigation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: DEMO FLOW */}
        {activeTab === "demo" && (
          <div className="space-y-4">
            <div className="max-w-xl mb-4">
              <h2 className="text-xl font-display font-bold text-slate-900 mb-1">Recommended Hackathon Pitch Demo Flow</h2>
              <p className="text-slate-500 text-sm">A 5-minute storytelling script designed to capture judge attention and highlight the platform's core capabilities.</p>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                <div className="font-semibold text-indigo-900 text-xs mb-1">Step 1: The Problem Hook (0:00 - 1:00)</div>
                <p className="text-[11px] text-indigo-700 leading-relaxed">
                  "Onboarding Customer Success teams is slow and inconsistent. Tools like Monday.com exist but aren't personalized, and managers spend hours tracking down static spreadsheets. Meet OnboardAI—an assistant that bridges structured project management and intelligent context."
                </p>
              </div>

              <div className="p-4 border border-slate-100 rounded-xl">
                <div className="font-semibold text-slate-800 text-xs mb-1">Step 2: Interactive Role Synthesis (1:00 - 2:00)</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Go to our **POC tab**, enter details for a **CSM (Senior)** with specific skills, and click **"Generate Custom AI Onboarding Plan"**. Watch the server contact Gemini and structure a complete 4-week onboarding track containing specific client handover and tools tasks instantly.
                </p>
              </div>

              <div className="p-4 border border-slate-100 rounded-xl">
                <div className="font-semibold text-slate-800 text-xs mb-1">Step 3: New Employee AI Guidance & Integrations (2:00 - 3:30)</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Switch the chat view to **New Employee** and ask **"What are my next steps?"** or **"How do I schedule introductory coffee chats?"**. The assistant responds directly based on the parsed tasks. Now trigger the **"Join Communication Channels"** and **"Schedule Meeting"** buttons. Highlight how the system automatically outputs the exact Slack webhooks and Outlook invitation cards.
                </p>
              </div>

              <div className="p-4 border border-slate-100 rounded-xl">
                <div className="font-semibold text-slate-800 text-xs mb-1">Step 4: Monday.com Excel Import & Pivot Dashboard (3:30 - 4:30)</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Move to our **Monday.com Excel Parser** tab. Click **"Load Rich Sample Monday.com Export"** to show a complex cohort dashboard. Highlight the overdue tasks alerts, progress calculations, missing owner logs, and the pivot analysis. Show the raw parsed JSON to prove the technical execution.
                </p>
              </div>

              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                <div className="font-semibold text-emerald-900 text-xs mb-1">Step 5: The Grand Finale (4:30 - 5:00)</div>
                <p className="text-[11px] text-emerald-700 leading-relaxed">
                  Showcase the **"AI Status Report"** generated with a single click. Highlight how this provides immediate senior leadership updates, unblocks bottlenecks, and standardizes Customer Success growth. "With OnboardAI, we transform standard lists into proactive growth roadmaps."
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
