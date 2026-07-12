import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, CheckCircle2, Circle, AlertCircle, 
  Send, Bot, Users, Calendar, Slack, 
  Play, RefreshCw, Layers, ArrowRight, 
  Terminal, ShieldCheck, Mail, Check, 
  FileText, Activity, ClipboardList, ShieldAlert,
  Award, Briefcase, Compass, Shield,
  ChevronDown, ChevronRight, ExternalLink, Folder,
  Trash2, Plus, Edit
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "motion/react";
import { OnboardingTask, EmployeeInfo, Message, TaskStatus } from "../types";

export const DEPARTMENTS = {
  ES: ["Enterprise Security Specialist", "CS Security Consultant"],
  CS: ["Cyber Security Consulting Manager", "Senior CS Consultant"],
  IR: ["Incident Response Analyst", "Incident Response Specialist"],
  AT: ["Adversarial Tactics Consultant", "Adversarial Cyber Operator"],
  TI: ["Threat Intelligence Analyst", "Threat Intelligence Specialist"],
  MDR: ["MDR / Velocity Engineers", "SOC Detection Analyst"],
  FCS: ["Future Cyber Services Consultant", "Future Cyber Services Architect"]
};

export interface OnboardingMeeting {
  id: string;
  title: string;
  host: string;
  time: string;
  status: string;
  requiredForRole: string;
  requiredForSeniority: string;
}

interface OnboardingPOCViewProps {
  currentTasks: OnboardingTask[];
  onTasksUpdate: (tasks: OnboardingTask[]) => void;
  selectedEmployeeName: string;
  viewerMode: "employee" | "manager";
  currentTab?: "poc" | "personalizer" | "parser" | "deck";
}

export default function OnboardingPOCView({ currentTasks, onTasksUpdate, selectedEmployeeName, viewerMode, currentTab }: OnboardingPOCViewProps) {
  // Personalization form state
  const [employee, setEmployee] = useState<EmployeeInfo>({
    name: selectedEmployeeName || "Benny",
    role: "Incident Response Analyst",
    team: "IR", // defaults to IR department
    seniority: "Senior",
    skills: "Forensics, Threat Hunting, Live Response, Network Analysis"
  });

  // Unified Meetings State
  const [meetings, setMeetings] = useState<OnboardingMeeting[]>([]);
  const [editingMeetingId, setEditingMeetingId] = useState<string | null>(null);
  const [meetingForm, setMeetingForm] = useState<Partial<OnboardingMeeting>>({
    title: "",
    host: "",
    time: "",
    requiredForRole: "All",
    requiredForSeniority: "All"
  });

  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(false);
  const [activeWeek, setActiveWeek] = useState<number>(1);
  const [chatbotPersona, setChatbotPersona] = useState<"employee" | "manager">("employee");

  // Sync persona to viewerMode
  useEffect(() => {
    setChatbotPersona(viewerMode);
  }, [viewerMode]);

  // Live communication activation states
  const [activationProgress, setActivationProgress] = useState<number>(0);
  const [activationStatus, setActivationStatus] = useState<string>("");
  const [isActivating, setIsActivating] = useState<boolean>(false);

  // Custom Saved Templates State
  const [customTemplates, setCustomTemplates] = useState<{name: string; tasks: OnboardingTask[]}[]>([]);
  const [collapsedParents, setCollapsedParents] = useState<Record<string, boolean>>({});

  // Template Editing and Creation states
  const [editingTemplateIndex, setEditingTemplateIndex] = useState<number | null>(null);
  const [editingTemplateTasks, setEditingTemplateTasks] = useState<OnboardingTask[]>([]);
  const [editingTemplateName, setEditingTemplateName] = useState<string>("");

  useEffect(() => {
    const saved = localStorage.getItem("sygnia_custom_templates");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          setCustomTemplates(parsed);
          return;
        }
      } catch (e) {
        console.error("Failed to parse custom templates", e);
      }
    }

    // Default initial templates if localStorage is empty
    const defaultCSTasks: OnboardingTask[] = [
      {
        id: "t1",
        taskName: "Complete IT configuration and login to CS tech stack (Gainsight, Salesforce, Monday.com)",
        onboardingPhase: "Phase 1 - Welcome",
        priority: "High",
        status: "Done",
        owner: "Benny",
        dueDate: "2026-07-08",
        notes: "Contact IT Operations if slack invitations are delayed.",
        team: "CS",
        employeeName: "Benny"
      },
      {
        id: "t2",
        taskName: "Onboarding buddy intro alignment and strategic expectation sync",
        onboardingPhase: "Phase 1 - Welcome",
        priority: "High",
        status: "In Progress",
        owner: "Mark Fletcher",
        dueDate: "2026-07-10",
        notes: "Understand standard communication playbooks and typical customer cycles.",
        team: "CS",
        employeeName: "Benny"
      },
      {
        id: "t3",
        taskName: "Customer Success playbook and value matrix review",
        onboardingPhase: "Phase 1 - Welcome",
        priority: "Medium",
        status: "Not Started",
        owner: "Benny",
        dueDate: "2026-07-12",
        notes: "Review our value framework document located in Confluence wiki page 345.",
        team: "CS",
        employeeName: "Benny"
      }
    ];

    const defaultIRTasks: OnboardingTask[] = [
      {
        id: "ir-1",
        taskName: "Deploy Forensics Endpoint Agent and test connection",
        onboardingPhase: "Phase 1 - Incident Response",
        priority: "High",
        status: "Not Started",
        owner: "Benny",
        dueDate: "2026-07-08",
        notes: "Connect to the central telemetry collector.",
        team: "IR",
        employeeName: "Benny"
      },
      {
        id: "ir-2",
        taskName: "Review SANS Hunt Methodology & Memory Forensics Guide",
        onboardingPhase: "Phase 2 - Hunt",
        priority: "Medium",
        status: "Not Started",
        owner: "Benny",
        dueDate: "2026-07-12",
        notes: "Prepare for live memory dump challenge.",
        team: "IR",
        employeeName: "Benny"
      }
    ];

    const initial = [
      { name: "Default CS Template", tasks: defaultCSTasks },
      { name: "Incident Response (IR) Elite Template", tasks: defaultIRTasks }
    ];
    localStorage.setItem("sygnia_custom_templates", JSON.stringify(initial));
    setCustomTemplates(initial);
  }, []);

  const handleSelectTemplateForEditing = (index: number) => {
    setEditingTemplateIndex(index);
    setEditingTemplateName(customTemplates[index].name);
    setEditingTemplateTasks(JSON.parse(JSON.stringify(customTemplates[index].tasks)));
  };

  const handleTemplateTaskChange = (taskId: string, field: keyof OnboardingTask, value: any) => {
    setEditingTemplateTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, [field]: value };
      }
      return t;
    }));
  };

  const handleAddTemplateTask = () => {
    const newTask: OnboardingTask = {
      id: `template-task-${Date.now()}`,
      taskName: "New Onboarding Milestone",
      onboardingPhase: "Phase 1 - Orientation",
      priority: "Medium",
      status: "Not Started",
      owner: employee.name,
      dueDate: new Date().toISOString().split("T")[0],
      notes: "Edit notes/details here...",
      team: employee.team,
      employeeName: employee.name
    };
    setEditingTemplateTasks(prev => [...prev, newTask]);
  };

  const handleDeleteTemplateTask = (taskId: string) => {
    setEditingTemplateTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleSaveTemplateChanges = () => {
    if (editingTemplateIndex === null) return;
    
    const updated = [...customTemplates];
    updated[editingTemplateIndex] = {
      name: editingTemplateName,
      tasks: editingTemplateTasks
    };
    
    setCustomTemplates(updated);
    localStorage.setItem("sygnia_custom_templates", JSON.stringify(updated));
    addLog(`[MANAGER] Saved changes to template "${editingTemplateName}"`);
    setEditingTemplateIndex(null);
  };

  const handleCreateNewTemplate = () => {
    const newTplName = `Custom Template #${customTemplates.length + 1}`;
    const newTplTask: OnboardingTask = {
      id: `template-task-${Date.now()}`,
      taskName: "First Onboarding Activity",
      onboardingPhase: "Phase 1 - Orientation",
      priority: "High",
      status: "Not Started",
      owner: employee.name,
      dueDate: new Date().toISOString().split("T")[0],
      notes: "Add notes/details...",
      team: employee.team,
      employeeName: employee.name
    };
    const newTpl = {
      name: newTplName,
      tasks: [newTplTask]
    };
    const updated = [...customTemplates, newTpl];
    setCustomTemplates(updated);
    localStorage.setItem("sygnia_custom_templates", JSON.stringify(updated));
    setEditingTemplateIndex(updated.length - 1);
    setEditingTemplateName(newTplName);
    setEditingTemplateTasks(newTpl.tasks);
    addLog(`[MANAGER] Created new onboarding template: "${newTplName}"`);
  };

  const handleDeleteTemplate = (index: number) => {
    const updated = customTemplates.filter((_, idx) => idx !== index);
    setCustomTemplates(updated);
    localStorage.setItem("sygnia_custom_templates", JSON.stringify(updated));
    addLog(`[MANAGER] Deleted onboarding template.`);
    if (editingTemplateIndex === index) {
      setEditingTemplateIndex(null);
    } else if (editingTemplateIndex !== null && editingTemplateIndex > index) {
      setEditingTemplateIndex(editingTemplateIndex - 1);
    }
  };

  const handleLoadCustomTemplate = (tpl: {name: string; tasks: OnboardingTask[]}) => {
    addLog(`Loading custom onboarding template "${tpl.name}" with ${tpl.tasks.length} milestones...`);
    
    // Normalize properties for active employee
    const loadedTasks = tpl.tasks.map((t, idx) => ({
      ...t,
      id: `custom-tpl-${idx}-${Date.now()}`,
      owner: t.owner || employee.name,
      employeeName: employee.name,
      team: employee.team
    }));

    onTasksUpdate(loadedTasks);
    setActiveWeek(1);
    
    setMessages([
      { 
        role: "assistant", 
        content: `I have loaded your saved template **"${tpl.name}"**! \n\nFound **${loadedTasks.length}** onboarding tasks synced into your Monday.com active board. How can I assist you with your checklist today?` 
      }
    ]);
  };

  // Manager Selected Employee Tracking State
  const [selectedManagerEmployee, setSelectedManagerEmployee] = useState<string>("Benny");

  // Sample data for employee tracker list
  const managerEmployees = [
    { name: "Benny", department: "Enterprise CS", role: "Enterprise CS Consultant", progress: 60, status: "Active", seniority: "Senior", skills: "Client Relations, Cyber Defense Strategy" },
    { name: "Alex Rivera", department: "AT", role: "Adversarial Tactics Consultant", progress: 85, status: "Active", seniority: "Senior", skills: "Offensive Security, Cobalt Strike" },
    { name: "John Connor", department: "CS", role: "Cyber Security Consulting Manager", progress: 30, status: "Behind", seniority: "Junior", skills: "Strategy, Risk Assessment" },
    { name: "David Kim", department: "MDR", role: "MDR / Velocity Engineers", progress: 50, status: "Active", seniority: "Senior", skills: "Splunk, SIEM Alerting" }
  ];

  const handleSelectEmployeeForTracking = (emp: typeof managerEmployees[0]) => {
    setSelectedManagerEmployee(emp.name);
    setEmployee({
      name: emp.name,
      team: emp.department,
      role: emp.role,
      seniority: emp.seniority as any,
      skills: emp.skills
    });
    // Trigger notification
    addLog(`[MANAGER] Inspected Board: Switched focus to employee ${emp.name} (${emp.role})`);
  };

  // Meetings useEffect loader
  useEffect(() => {
    const saved = localStorage.getItem("sygnia_custom_meetings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          setMeetings(parsed);
          return;
        }
      } catch (e) {
        console.error("Failed to parse custom meetings", e);
      }
    }

    const defaultMeetings: OnboardingMeeting[] = [
      {
        id: "m-1",
        title: "1-on-1 CS Tools & Gainsight Onboarding Buddy Sync",
        host: "Mark Fletcher (Lead CSM)",
        time: "Week 1, Tuesday at 10:00 AM",
        status: "Pending",
        requiredForRole: "CS Security Consultant",
        requiredForSeniority: "Junior"
      },
      {
        id: "m-2",
        title: "Incident Response Playbooks & Threat Hunting Deep Dive",
        host: "Sarah Connor (IR Lead)",
        time: "Week 1, Thursday at 2:00 PM",
        status: "Pending",
        requiredForRole: "Incident Response Analyst",
        requiredForSeniority: "Senior"
      },
      {
        id: "m-3",
        title: "Cyber Security Consulting Best Practices & Deliverables Sync",
        host: "VP Cyber Security CS",
        time: "Week 2, Wednesday at 3:00 PM",
        status: "Pending",
        requiredForRole: "Cyber Security Consulting Manager",
        requiredForSeniority: "Senior"
      },
      {
        id: "m-4",
        title: "Threat Intelligence Feed Integration & Analysis Workshop",
        host: "Dave (Threat Intel Specialist)",
        time: "Week 1, Friday at 1:00 PM",
        status: "Pending",
        requiredForRole: "Threat Intelligence Specialist",
        requiredForSeniority: "All"
      },
      {
        id: "m-5",
        title: "Interactive Adversarial Tactics Attack Simulation Prep Meeting",
        host: "Adversarial Tactics Lead Operator",
        time: "Week 2, Monday at 11:00 AM",
        status: "Pending",
        requiredForRole: "Adversarial Cyber Operator",
        requiredForSeniority: "Senior"
      },
      {
        id: "m-6",
        title: "SOC Threat Monitoring & Playbook Alerting Session",
        host: "SOC Detection Analyst Lead",
        time: "Week 1, Wednesday at 2:30 PM",
        status: "Pending",
        requiredForRole: "SOC Detection Analyst",
        requiredForSeniority: "Junior"
      },
      {
        id: "m-7",
        title: "General Strategic Alignments & Leadership Sync",
        host: "Executive Sponsor",
        time: "Week 3, Thursday at 4:30 PM",
        requiredForRole: "All",
        requiredForSeniority: "Senior",
        status: "Pending"
      }
    ];
    setMeetings(defaultMeetings);
    localStorage.setItem("sygnia_custom_meetings", JSON.stringify(defaultMeetings));
  }, []);

  const handleSaveMeetings = (updated: OnboardingMeeting[]) => {
    setMeetings(updated);
    localStorage.setItem("sygnia_custom_meetings", JSON.stringify(updated));
  };

  const handleAcceptMeeting = (meetingId: string) => {
    const updated = meetings.map(m => {
      if (m.id === meetingId) {
        addLog(`[CALENDAR] Accepted invitation to "${m.title}" with host "${m.host}"! Synchronizing alignment event...`);
        return { ...m, status: "Scheduled & Confirmed (Synced)" };
      }
      return m;
    });
    handleSaveMeetings(updated);
  };

  const handleAddMeeting = () => {
    if (!meetingForm.title || !meetingForm.host) {
      addLog("[WARNING] Title and Host are required to add a meeting.");
      return;
    }
    const newMeeting: OnboardingMeeting = {
      id: `meeting-${Date.now()}`,
      title: meetingForm.title!,
      host: meetingForm.host!,
      time: meetingForm.time || "Week 1, TBD",
      requiredForRole: meetingForm.requiredForRole || "All",
      requiredForSeniority: meetingForm.requiredForSeniority || "All",
      status: "Pending"
    };
    const updated = [...meetings, newMeeting];
    handleSaveMeetings(updated);
    setMeetingForm({
      title: "",
      host: "",
      time: "",
      requiredForRole: "All",
      requiredForSeniority: "All"
    });
    addLog(`[MANAGER] Added meeting "${newMeeting.title}" for role "${newMeeting.requiredForRole}"`);
  };

  const handleDeleteMeeting = (meetingId: string) => {
    const meeting = meetings.find(m => m.id === meetingId);
    const updated = meetings.filter(m => m.id !== meetingId);
    handleSaveMeetings(updated);
    addLog(`[MANAGER] Deleted meeting "${meeting?.title}"`);
  };

  const handleStartEditMeeting = (m: OnboardingMeeting) => {
    setEditingMeetingId(m.id);
    setMeetingForm({ ...m });
  };

  const handleSaveEditedMeeting = () => {
    if (!meetingForm.title || !meetingForm.host) {
      addLog("[WARNING] Title and Host are required.");
      return;
    }
    const updated = meetings.map(m => {
      if (m.id === editingMeetingId) {
        return {
          ...m,
          title: meetingForm.title!,
          host: meetingForm.host!,
          time: meetingForm.time || "Week 1, TBD",
          requiredForRole: meetingForm.requiredForRole || "All",
          requiredForSeniority: meetingForm.requiredForSeniority || "All"
        };
      }
      return m;
    });
    handleSaveMeetings(updated);
    setEditingMeetingId(null);
    setMeetingForm({
      title: "",
      host: "",
      time: "",
      requiredForRole: "All",
      requiredForSeniority: "All"
    });
    addLog(`[MANAGER] Saved changes to meeting "${meetingForm.title}"`);
  };

  const handleAddActiveTask = () => {
    const newTask: OnboardingTask = {
      id: `active-task-${Date.now()}`,
      taskName: "New Onboarding Task",
      onboardingPhase: "Phase 1 - Orientation",
      priority: "Medium",
      status: "Not Started",
      owner: employee.name,
      dueDate: new Date().toISOString().split("T")[0],
      notes: "Edit task notes and details here...",
      team: employee.team,
      employeeName: employee.name
    };
    onTasksUpdate([...currentTasks, newTask]);
    addLog(`[SYSTEM] Added new active task "${newTask.taskName}" to Monday.com board.`);
  };
  
  // Chat state
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Welcome to Customer Success! I am OnboardAI, your dedicated onboarding assistant. You can ask me what to work on next, get guidance on playbooks, or schedule introductory meetings!" }
  ]);
  const [userInput, setUserInput] = useState<string>("");
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Simulators & Log state
  const [integrationLogs, setIntegrationLogs] = useState<string[]>([
    "[SYSTEM] System booted and ready.",
    "[SYSTEM] Awaiting plan generation or Monday.com Excel import..."
  ]);
  const [joinedSlack, setJoinedSlack] = useState<boolean>(false);
  const [scheduledMeeting, setScheduledMeeting] = useState<boolean>(false);
  const [showMeetingCard, setShowMeetingCard] = useState<boolean>(false);
  const [meetingDetails, setMeetingDetails] = useState<any>({
    title: "1-on-1 CS Tools & Gainsight Onboarding Buddy Sync",
    with: "Mark (Lead Enterprise CSM)",
    time: "Tomorrow at 10:00 AM (Duration: 30m)",
    status: "Pending"
  });

  const [managerReport, setManagerReport] = useState<string>("");
  const [isLoadingReport, setIsLoadingReport] = useState<boolean>(false);

  // Sync state if selected employee name changes
  useEffect(() => {
    if (selectedEmployeeName && selectedEmployeeName !== employee.name) {
      setEmployee(prev => ({ ...prev, name: selectedEmployeeName }));
    }
  }, [selectedEmployeeName]);

  const addLog = (log: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setIntegrationLogs(prev => [...prev, `[${timestamp}] ${log}`]);
  };

  const loadSamplePlan = () => {
    setIsLoadingPlan(true);
    addLog(`Loading premium Customer Success ${employee.seniority} plan template...`);
    
    setTimeout(() => {
      const today = new Date();
      const formatDate = (daysAhead: number) => {
        const d = new Date(today);
        d.setDate(today.getDate() + daysAhead);
        return d.toISOString().split("T")[0];
      };

      const templateTasks: OnboardingTask[] = [
        {
          id: "t1",
          taskName: "Complete IT configuration and login to CS tech stack (Gainsight, Salesforce, Monday.com)",
          onboardingPhase: "Phase 1 - Welcome",
          priority: "High",
          status: "Done",
          owner: employee.name,
          dueDate: formatDate(1),
          notes: "Contact IT Operations if slack invitations are delayed.",
          team: employee.team,
          employeeName: employee.name
        },
        {
          id: "t2",
          taskName: "Onboarding buddy intro alignment and strategic expectation sync",
          onboardingPhase: "Phase 1 - Welcome",
          priority: "High",
          status: "In Progress",
          owner: "Mark Fletcher",
          dueDate: formatDate(3),
          notes: "Understand standard communication playbooks and typical customer cycles.",
          team: employee.team,
          employeeName: employee.name
        },
        {
          id: "t3",
          taskName: "Customer Success playbook and value matrix review",
          onboardingPhase: "Phase 1 - Welcome",
          priority: "Medium",
          status: "Not Started",
          owner: employee.name,
          dueDate: formatDate(5),
          notes: "Review our value framework document located in Confluence wiki page 345.",
          team: employee.team,
          employeeName: employee.name
        },
        {
          id: "t4",
          taskName: "Shadow 3 customer renewal calls and kickoff presentations",
          onboardingPhase: "Phase 2 - Systems",
          priority: "High",
          status: "Not Started",
          owner: employee.name,
          dueDate: formatDate(8),
          notes: "Take detailed notes regarding customer health complaints and escalation routes.",
          team: employee.team,
          employeeName: employee.name
        },
        {
          id: "t5",
          taskName: "Complete Gainsight Customer Health Scoring Platform certification",
          onboardingPhase: "Phase 2 - Systems",
          priority: "High",
          status: "Not Started",
          owner: "Mark Fletcher",
          dueDate: formatDate(12),
          notes: "Required certification before real-time account allocation.",
          team: employee.team,
          employeeName: employee.name
        },
        {
          id: "t6",
          taskName: "Perform customer sandbox mock presentation and account transition drill",
          onboardingPhase: "Phase 3 - Portfolio",
          priority: "Medium",
          status: "Not Started",
          owner: employee.name,
          dueDate: formatDate(17),
          notes: "Conduct with your assigned buddy acting as the disgruntled client.",
          team: employee.team,
          employeeName: employee.name
        },
        {
          id: "t7",
          taskName: "Take full ownership of first 3 transitioning customer portfolios",
          onboardingPhase: "Phase 4 - Autonomy",
          priority: "High",
          status: "Not Started",
          owner: employee.name,
          dueDate: formatDate(24),
          notes: "Initiate introductory reach-outs and schedule kickoff status calls.",
          team: employee.team,
          employeeName: employee.name
        }
      ];

      onTasksUpdate(templateTasks);
      setIsLoadingPlan(false);
      setActiveWeek(1);
      addLog(`Personalized plan loaded for ${employee.name}. ${templateTasks.length} tasks synced to local Monday.com engine.`);
      
      // Update chat with welcome message personalized to role
      setMessages([
        { role: "assistant", content: `Hello **${employee.name}**! I've loaded your onboarding roadmap as a **${employee.role}**. \n\nI recommend we start focusing on **"IT setup & Gainsight logins"** (Phase 1) which is high priority. How can I assist you with your checklist today?` }
      ]);
    }, 500);
  };

  const generateAIPlan = async () => {
    setIsLoadingPlan(true);
    addLog(`Calling server-side Gemini API (/api/generate-plan) to synthesize customized roadmap for ${employee.role}...`);
    
    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(employee)
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const planData = await response.json();
      
      if (planData && planData.weeks) {
        addLog(`Plan received successfully from Gemini! Processing weekly task buckets...`);
        const flattenedTasks: OnboardingTask[] = [];
        
        planData.weeks.forEach((w: any) => {
          if (w.tasks && Array.isArray(w.tasks)) {
            w.tasks.forEach((t: any, idx: number) => {
              flattenedTasks.push({
                id: `ai-task-${w.weekNumber}-${idx}`,
                taskName: t.taskName || "Onboarding Task",
                onboardingPhase: t.onboardingPhase || `Week ${w.weekNumber} Focus`,
                priority: (t.priority === "High" || t.priority === "Low") ? t.priority : "Medium",
                status: "Not Started",
                owner: t.owner || employee.name,
                dueDate: t.dueDate || new Date().toISOString().split("T")[0],
                notes: t.notes || "",
                team: employee.team,
                employeeName: employee.name
              });
            });
          }
        });

        onTasksUpdate(flattenedTasks);
        setActiveWeek(1);
        addLog(`Parsed and initialized ${flattenedTasks.length} custom AI-generated tasks in Monday.com.`);
        
        setMessages([
          { role: "assistant", content: `I have dynamically generated a fully personalized onboarding plan tailored to your profile as a **${employee.role}**!\n\nYour 4-week theme focuses on **${planData.weeks[0]?.theme || "Basics Setup"}** for the first week. You can see the full schedule in the checklist below. What would you like to discuss?` }
        ]);
      } else {
        throw new Error("Invalid response format received from AI.");
      }
    } catch (err: any) {
      console.error("AI plan generation failure:", err);
      addLog(`[ERROR] AI synthesis failed: ${err.message || "Endpoint error"}. Falling back to standard template plan.`);
      loadSamplePlan();
    } finally {
      setIsLoadingPlan(false);
    }
  };

  const handleToggleTask = (taskId: string) => {
    const updated = currentTasks.map(t => {
      if (t.id === taskId) {
        const nextStatus = t.status === "Done" ? "Not Started" : "Done";
        addLog(`Task completed. Simulating automatic Monday.com REST API update: PATCH /v2/items/${t.id} { status: "${nextStatus}" }`);
        
        // Simulating immediate Monday.com webhook log
        setTimeout(() => {
          addLog(`[WEBHOOK TRIGGERED] Monday.com -> OnboardAI: Item "${t.taskName}" updated to ${nextStatus}. STATUS: 200 OK.`);
        }, 300);

        return { ...t, status: nextStatus as any };
      }
      return t;
    });
    onTasksUpdate(updated);
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    const updated = currentTasks.map(t => {
      if (t.id === taskId) {
        addLog(`Task status changed. Simulating automatic Monday.com REST API update: PATCH /v2/items/${t.id} { status: "${newStatus}" }`);
        
        setTimeout(() => {
          addLog(`[WEBHOOK TRIGGERED] Monday.com -> OnboardAI: Item "${t.taskName}" status updated to ${newStatus}. STATUS: 200 OK.`);
        }, 300);

        return { ...t, status: newStatus };
      }
      return t;
    });
    onTasksUpdate(updated);
  };

  const handleDeleteTask = (taskId: string) => {
    const taskToDelete = currentTasks.find(t => t.id === taskId);
    if (!taskToDelete) return;
    addLog(`Manually deleting task: "${taskToDelete.taskName}". Simulating Monday.com DELETE item webhook...`);
    const updated = currentTasks.filter(t => t.id !== taskId && t.parentId !== taskId);
    onTasksUpdate(updated);
  };

  const toggleParentCollapse = (parentId: string) => {
    setCollapsedParents(prev => ({
      ...prev,
      [parentId]: !prev[parentId]
    }));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isSendingMessage) return;

    const userMsg = userInput.trim();
    setUserInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setIsSendingMessage(true);

    addLog(`Sending prompt context to OnboardAI Chatbot (/api/chat) as ${chatbotPersona}...`);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, { role: "user", content: userMsg }],
          taskState: currentTasks,
          userPersona: chatbotPersona,
          employeeDetails: employee
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.response }]);
      addLog(`Chatbot responded successfully.`);
    } catch (err: any) {
      console.error("Chatbot API failure:", err);
      addLog(`[ERROR] Chatbot endpoint error. Running smart offline fallback parser.`);
      // Offline fallback
      setTimeout(() => {
        let reply = "I am processing your request. Please configure your GEMINI_API_KEY for deep intelligent replies.";
        if (userMsg.toLowerCase().includes("next") || userMsg.toLowerCase().includes("steps")) {
          const pending = currentTasks.find(t => t.status !== "Done");
          reply = pending 
            ? `Your most immediate incomplete task on Monday.com is "**${pending.taskName}**" (Due: ${pending.dueDate}). Would you like me to help you map out notes for it?`
            : "All your active onboarding tasks are completed! Splendid job. Reach out to your manager to transition additional account portfolios.";
        }
        setMessages(prev => [...prev, { role: "assistant", content: reply }]);
      }, 350);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Autocomplete chat helpers
  const handleQuickQuestion = (question: string) => {
    setUserInput(question);
  };

  // Simulators & Unified Activation Flow
  const triggerActivationSequence = () => {
    if (isActivating) return;
    setIsActivating(true);
    setActivationProgress(10);
    setActivationStatus("Scanning organizational directory & validating credentials...");
    addLog("[PROVISIONER] Initiating workspace alignment sequence...");

    // Stage 2: Slack invite
    setTimeout(() => {
      setActivationProgress(45);
      setActivationStatus("Creating Slack channels and issuing enterprise invitations...");
      setJoinedSlack(true);
      addLog("[SLACK API] Invite dispatched to employee and buddy Mark Fletcher.");
      addLog(`[SLACK WEBHOOK] Post to #cs-announcements: "Welcome ${employee.name} to Sygnia! Team buddy assigned: @Mark."`);
    }, 1200);

    // Stage 3: Calendar Invite
    setTimeout(() => {
      setActivationProgress(75);
      setActivationStatus("Interrogating calendar availability and dispatching Outlook sync...");
      setScheduledMeeting(true);
      addLog("[CALENDAR API] POST /events { attendees: ['Sarah', 'Mark'], summary: 'Introductory Sync' }");
    }, 2600);

    // Stage 4: Completed
    setTimeout(() => {
      setActivationProgress(100);
      setActivationStatus("All channels activated and calendar invites synced!");
      setShowMeetingCard(true);
      setIsActivating(false);
      addLog("[INTEGRATION COMPLETE] Communication workspace and buddy schedule fully activated.");
    }, 4000);
  };

  const triggerSlackJoin = triggerActivationSequence;
  const triggerMeetingSchedule = triggerActivationSequence;

  const handleAcceptActivationSync = () => {
    setMeetingDetails(prev => ({ ...prev, status: "Scheduled & Confirmed (Synced)" }));
    addLog("[CALENDAR] Meeting invitation accepted by recipient! Automatically logging activity into Salesforce CRM...");
    
    // Auto complete meeting task if exists
    const meetingTask = currentTasks.find(t => t.taskName.toLowerCase().includes("buddy") || t.taskName.toLowerCase().includes("sync"));
    if (meetingTask) {
      setTimeout(() => {
        handleToggleTask(meetingTask.id);
      }, 500);
    }
  };

  // Generate Manager AI Status Report
  const generateManagerReport = async () => {
    if (currentTasks.length === 0) {
      addLog("[WARNING] No tasks found. Please generate or load a plan first.");
      return;
    }
    setIsLoadingReport(true);
    setManagerReport("");
    addLog("Requesting AI Executive Status Report from Gemini API (/api/generate-report)...");

    try {
      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskState: currentTasks,
          employeeDetails: employee
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data = await response.json();
      setManagerReport(data.report);
      addLog("Executive report successfully synthesized.");
    } catch (err: any) {
      console.error("Report generator failure:", err);
      addLog(`[ERROR] AI compilation failed. Running rules-based fallback engine.`);
      
      // Fallback
      setTimeout(() => {
        const total = currentTasks.length;
        const done = currentTasks.filter(t => t.status === "Done").length;
        const pct = Math.round((done / total) * 100);
        const report = `### Onboarding Report: ${employee.name}\n\n` +
          `**Executive Summary:** ${employee.name} has finished **${pct}%** (${done}/${total}) of the onboarding tasks. Systems are partially configured.\n\n` +
          `**At-Risk Items:**\n` +
          currentTasks.filter(t => t.status !== "Done").map(t => `- **${t.taskName}** (Due: ${t.dueDate})`).join("\n") +
          `\n\n**Manager Action Items:**\n` +
          `1. Meet for a quick alignment to check progress on systems integrations.\n` +
          `2. Finalize GainSight platform licenses access with operations.`;
        setManagerReport(report);
      }, 400);
    } finally {
      setIsLoadingReport(false);
    }
  };

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Calculations for current active view progress
  const totalT = currentTasks.length;
  const completedT = currentTasks.filter(t => t.status === "Done").length;
  const activeProgress = totalT > 0 ? Math.round((completedT / totalT) * 100) : 0;

  if (currentTab === "personalizer") {
    return (
      <div className="space-y-6 animate-fade-in" id="onboarding-personalizer-view">
        {/* Sygnia Operations Hero Banner */}
        <div className="relative bg-gradient-to-br from-[#2f3d36] via-[#41534b] to-[#25302a] border border-[#4d5f56] rounded-2xl overflow-hidden p-6 md:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 group">
          <div className="space-y-4 max-w-xl z-10 text-left">
            <div className="inline-flex items-center gap-1.5 bg-sygnia-gold/20 text-sygnia-gold border border-sygnia-gold-glow-strong px-2.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-widest uppercase">
              Plan Orchestrator Engine
            </div>
            <h2 className="text-2xl md:text-3xl font-display font-black text-white leading-tight tracking-tight uppercase">
              We Cyber Harder!
            </h2>
            <p className="text-zinc-200 text-xs md:text-sm font-sans leading-relaxed">
              Welcome to the team, <span className="text-sygnia-gold font-bold">{employee.name || selectedEmployeeName}</span>! Let's tailor your specialized curriculum, optimize your defense milestones, and gear up to defend our global partners. We are thrilled to have your expertise on board as we redefine cyber defense excellence.
            </p>
            <div className="text-sygnia-gold text-xs font-bold uppercase font-mono tracking-wider">
              "When the pressure is on, we don't blink."
            </div>
          </div>
          <div className="relative h-44 md:h-52 w-full md:w-auto flex items-center justify-center shrink-0 z-10">
            <img 
              src="https://cdn.sygnia.co/wp-content/uploads/2026/05/wolf.png"
              alt="Sygnia Wolf Mascot"
              referrerPolicy="no-referrer"
              className="h-full w-auto object-contain transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        {/* Personalization Console */}
        <div className="bg-sygnia-panel border border-sygnia-border shadow-xl p-5 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-sygnia-gold animate-pulse" />
            <h2 className="font-display font-bold text-white text-sm uppercase tracking-wide">
              {viewerMode === "manager" 
                ? `Customizer: Managing Onboarding Plan for ${employee.name}` 
                : "Onboarding Plan Personalizer Console"}
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-sygnia-muted uppercase tracking-wider font-mono">New Employee Name</label>
              <input
                type="text"
                value={employee.name}
                onChange={(e) => setEmployee(prev => ({ ...prev, name: e.target.value }))}
                className="w-full border border-sygnia-border rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold bg-sygnia-panel-light text-white outline-none"
                placeholder="e.g. Alex Johnson"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-sygnia-muted uppercase tracking-wider font-mono">Department</label>
              <select
                value={employee.team}
                onChange={(e) => {
                  const dept = e.target.value;
                  const deptRoles = DEPARTMENTS[dept as keyof typeof DEPARTMENTS] || [];
                  setEmployee(prev => ({
                    ...prev,
                    team: dept,
                    role: deptRoles[0] || ""
                  }));
                }}
                className="w-full border border-sygnia-border rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold bg-sygnia-panel-light text-white outline-none"
              >
                {Object.keys(DEPARTMENTS).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-sygnia-muted uppercase tracking-wider font-mono">Adv Role</label>
              <select
                value={employee.role}
                onChange={(e) => setEmployee(prev => ({ ...prev, role: e.target.value }))}
                className="w-full border border-sygnia-border rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold bg-sygnia-panel-light text-white outline-none"
              >
                {(DEPARTMENTS[employee.team as keyof typeof DEPARTMENTS] || []).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-sygnia-muted uppercase tracking-wider font-mono">Experience Level</label>
              <div className="flex gap-2">
                {["Junior", "Senior", "Expert"].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setEmployee(prev => ({ ...prev, seniority: lvl as any }))}
                    className={`flex-1 py-2 rounded-lg border text-xs font-bold cursor-pointer transition-all ${
                      employee.seniority === lvl 
                        ? "bg-sygnia-gold border-sygnia-gold text-sygnia-black shadow-md shadow-sygnia-gold/20" 
                        : "bg-sygnia-panel-light border-sygnia-border text-zinc-400 hover:text-white hover:bg-sygnia-panel"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-bold text-sygnia-muted uppercase tracking-wider font-mono">Write where skills you want to get stronger</label>
              <input
                type="text"
                value={employee.skills}
                onChange={(e) => setEmployee(prev => ({ ...prev, skills: e.target.value }))}
                className="w-full border border-sygnia-border rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold bg-sygnia-panel-light text-white outline-none"
                placeholder="Comma separated skills you wish to reinforce..."
              />
            </div>

            {/* Custom Saved Templates Selection */}
            {customTemplates.length > 0 && (
              <div className="md:col-span-2 space-y-2 pt-3 border-t border-sygnia-border/30">
                <label className="text-[10px] font-bold text-sygnia-gold uppercase tracking-wider font-mono flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 animate-pulse" /> Or Load Saved Custom Templates ({customTemplates.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {customTemplates.map((tpl) => (
                    <button
                      key={tpl.name}
                      onClick={() => handleLoadCustomTemplate(tpl)}
                      className="px-3 py-1.5 bg-sygnia-panel-light hover:bg-sygnia-panel border border-sygnia-border hover:border-sygnia-gold text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-sygnia-gold" /> {tpl.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-sygnia-border">
            <button
              onClick={loadSamplePlan}
              disabled={isLoadingPlan}
              className="flex-1 px-4 py-3 bg-sygnia-panel-light hover:bg-sygnia-panel text-white border border-sygnia-border rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Load Default Template Plan
            </button>
            <button
              onClick={generateAIPlan}
              disabled={isLoadingPlan}
              className="flex-1 px-4 py-3 bg-sygnia-gold hover:bg-amber-600 text-sygnia-black rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all shadow-lg shadow-sygnia-gold/15 border border-sygnia-gold/20"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> {isLoadingPlan ? "Synthesizing AI Roadmaps..." : "Generate Custom Onboarding Plan"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="onboarding-poc-view">
      
      {/* LEFT COLUMN: Hero Banner, Personalizer, Monday.com Checklist, Sandbox Simulators */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Sygnia Operations Hero Banner */}
        <div className="relative bg-gradient-to-br from-[#2f3d36] via-[#41534b] to-[#25302a] border border-[#4d5f56] rounded-2xl overflow-hidden p-6 md:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 group">
          <div className="space-y-4 max-w-xl z-10 text-left">
            <div className="inline-flex items-center gap-1.5 bg-sygnia-gold/20 text-sygnia-gold border border-sygnia-gold-glow-strong px-2.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-widest uppercase">
              Tactical Cyber Response Unit
            </div>
            <h2 className="text-2xl md:text-3xl font-display font-black text-white leading-tight tracking-tight uppercase">
              We Cyber Harder!
            </h2>
            <p className="text-zinc-200 text-xs md:text-sm font-sans leading-relaxed">
              Welcome to the team, <span className="text-sygnia-gold font-bold">{selectedEmployeeName || employee.name}</span>! We're thrilled to have you join our elite team of cyber defenders. Prepare your workspace, map out your certification roadmap, and let's secure the digital frontier together. We're glad to have you in the trenches with us.
            </p>
            <div className="text-sygnia-gold text-xs font-bold uppercase font-mono tracking-wider">
              "When the pressure is on, we don't blink."
            </div>
          </div>
          <div className="relative h-44 md:h-52 w-full md:w-auto flex items-center justify-center shrink-0 z-10">
            <img 
              src="https://cdn.sygnia.co/wp-content/uploads/2026/05/wolf.png"
              alt="Sygnia Wolf Mascot"
              referrerPolicy="no-referrer"
              className="h-full w-auto object-contain transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>



        {/* Manager Onboarding Tracking Dashboard */}
        {viewerMode === "manager" && (
          <div className="bg-sygnia-panel border border-sygnia-border shadow-xl p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-sygnia-gold" />
                <h2 className="font-display font-bold text-white text-sm uppercase tracking-wide">Manager Employee Tracking Dashboard</h2>
              </div>
              <span className="bg-sygnia-gold-glow text-sygnia-gold border border-sygnia-gold-glow-strong text-[9px] font-mono font-bold uppercase px-2.5 py-1 rounded">
                CS Cohort Registry
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Below are the active onboarding employees. Select any card to load their active workspace, custom tasks list, and query the OnboardAI guide or generate executive summaries on their behalf.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {managerEmployees.map((emp) => {
                const isSelected = selectedManagerEmployee === emp.name;
                return (
                  <div
                    key={emp.name}
                    onClick={() => handleSelectEmployeeForTracking(emp)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected 
                        ? "bg-sygnia-gold-glow border-sygnia-gold" 
                        : "bg-sygnia-panel-light border-sygnia-border hover:border-zinc-500"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-white text-xs">{emp.name}</h3>
                          <span className="text-[9px] bg-sygnia-panel text-zinc-300 font-mono px-1.5 py-0.5 rounded border border-sygnia-border font-bold">
                            {emp.department}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-400 font-sans leading-tight mt-0.5">{emp.role}</p>
                      </div>
                      <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                        emp.status === "Behind" 
                          ? "bg-red-950/40 text-red-400 border border-red-900/40" 
                          : "bg-emerald-950/40 text-emerald-400 border border-emerald-900/40"
                      }`}>
                        {emp.status}
                      </span>
                    </div>

                    <div className="mt-3.5 space-y-1">
                      <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                        <span>Checklist Completion</span>
                        <span className="font-bold text-white">{emp.progress}%</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                        <div 
                          className="bg-sygnia-gold h-full transition-all duration-300" 
                          style={{ width: `${emp.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Monday.com Active Checklist OR Onboarding Templates Management */}
        {viewerMode !== "manager" ? (
          <div className="bg-sygnia-panel border border-sygnia-border shadow-xl p-5 rounded-2xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
              <div className="space-y-0.5">
                <h2 className="font-display font-bold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide">
                  <Layers className="w-4.5 h-4.5 text-sygnia-gold" /> Active Onboarding Task Checklist
                </h2>
                <p className="text-[11px] text-sygnia-muted">Interactive spreadsheet syncing directly to custom databases and templates.</p>
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <button
                  onClick={handleAddActiveTask}
                  className="px-3 py-1.5 bg-sygnia-gold hover:bg-amber-600 text-sygnia-black rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-sygnia-gold/15"
                >
                  + Add Task
                </button>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-sygnia-muted uppercase tracking-wider font-mono">Progress:</span>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-black text-sygnia-gold">{activeProgress}%</span>
                    <div className="w-28 bg-sygnia-panel-light h-2 rounded-full overflow-hidden border border-sygnia-border">
                      <div className="bg-sygnia-gold h-full rounded-full transition-all duration-300" style={{ width: `${activeProgress}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {currentTasks.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-sygnia-border/80 bg-sygnia-black/30">
                <table className="w-full text-left border-collapse min-w-[850px] text-xs">
                  <thead>
                    <tr className="bg-sygnia-panel text-[10px] font-mono font-bold text-zinc-400 uppercase border-b border-sygnia-border tracking-wider">
                      <th className="py-3 px-4 border-r border-sygnia-border/30 w-[32%]">Task Name</th>
                      <th className="py-3 px-4 border-r border-sygnia-border/30 w-[20%]">Details</th>
                      <th className="py-3 px-4 border-r border-sygnia-border/30 w-[15%]">URL</th>
                      <th className="py-3 px-4 border-r border-sygnia-border/30 w-[12%] text-center">Status</th>
                      <th className="py-3 px-4 border-r border-sygnia-border/30 w-[11%] text-center">PoC</th>
                      <th className="py-3 px-4 border-r border-sygnia-border/30 w-[12%] text-center">Schedule by TL</th>
                      <th className="py-3 px-2 w-[5%] text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sygnia-border/30">
                    {(() => {
                      const parentIds = new Set(currentTasks.map(t => t.parentId).filter(Boolean));
                      
                      return currentTasks.map((task) => {
                        // Skip rendering child if parent is collapsed
                        if (task.parentId && collapsedParents[task.parentId]) {
                          return null;
                        }

                        const isCompleted = task.status === "Done";
                        const isParent = parentIds.has(task.id);
                        const isCollapsed = collapsedParents[task.id];
                        
                        // Assign colors to status
                        let statusBadgeClass = "";
                        switch (task.status) {
                          case "Done":
                            statusBadgeClass = "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold font-mono text-[10px]";
                            break;
                          case "In Progress":
                            statusBadgeClass = "bg-sky-500/15 text-sky-400 border border-sky-500/30 font-bold font-mono text-[10px]";
                            break;
                          case "Stuck":
                            statusBadgeClass = "bg-red-500/15 text-red-400 border border-red-500/30 font-bold font-mono text-[10px]";
                            break;
                          case "Overdue":
                            statusBadgeClass = "bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold font-mono text-[10px]";
                            break;
                          default:
                            statusBadgeClass = "bg-zinc-855 text-zinc-400 border border-zinc-700/60 font-bold font-mono text-[10px]";
                        }

                        const pocText = task.poc || "";
                        const scheduleText = task.schedule || task.dueDate || "—";
                        const displayDetails = task.details || task.notes || "—";

                        return (
                          <tr 
                            key={task.id} 
                            className={`hover:bg-sygnia-panel-light/20 transition-all duration-150 border-b border-sygnia-border/20 last:border-0 ${
                              isCompleted ? "opacity-60" : ""
                            } ${isParent ? "bg-sygnia-panel-light/5 font-bold" : ""}`}
                          >
                            {/* Task Name Column with indentation */}
                            <td className="py-2.5 px-4 border-r border-sygnia-border/20 align-middle">
                              <div 
                                className="flex items-center gap-2"
                                style={{ paddingLeft: task.isSubTask ? `${(task.indentLevel || 1) * 20}px` : "0px" }}
                              >
                                {/* Parent expand/collapse toggle */}
                                {isParent ? (
                                  <button
                                    onClick={() => toggleParentCollapse(task.id)}
                                    className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0"
                                  >
                                    {isCollapsed ? (
                                      <ChevronRight className="w-3.5 h-3.5" />
                                    ) : (
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                ) : task.isSubTask ? (
                                  <div className="w-5 shrink-0" />
                                ) : null}

                                {/* File/Folder Icon */}
                                {isParent ? (
                                  <Folder className="w-4 h-4 text-sygnia-gold shrink-0" />
                                ) : (
                                  <FileText className="w-4 h-4 text-zinc-400 shrink-0" />
                                )}

                                <span className={`text-xs ${isCompleted ? "line-through text-zinc-500" : "text-white"}`}>
                                  {task.taskName}
                                </span>
                              </div>
                            </td>

                            {/* Details Column */}
                            <td className="py-2.5 px-4 border-r border-sygnia-border/20 align-middle text-zinc-400 max-w-[200px] truncate" title={displayDetails}>
                              {displayDetails}
                            </td>

                            {/* URL Column */}
                            <td className="py-2.5 px-4 border-r border-sygnia-border/20 align-middle">
                              {task.url ? (
                                <a 
                                  href={task.url.startsWith("http") ? task.url : `https://${task.url}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-sygnia-gold hover:underline flex items-center gap-1 max-w-[150px] truncate text-[11px]"
                                >
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                  {task.url.replace(/^https?:\/\/(www\.)?/, "")}
                                </a>
                              ) : (
                                <span className="text-zinc-600">—</span>
                              )}
                            </td>

                            {/* Status Column */}
                            <td className="py-2.5 px-4 border-r border-sygnia-border/20 align-middle text-center">
                              <select
                                value={task.status}
                                onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                                className={`px-2 py-1 rounded text-[10px] font-mono font-bold uppercase cursor-pointer outline-none transition-all ${statusBadgeClass}`}
                              >
                                <option value="Not Started" className="bg-sygnia-panel text-zinc-400 font-bold uppercase">Not Started</option>
                                <option value="In Progress" className="bg-sygnia-panel text-sky-400 font-bold uppercase">In Progress</option>
                                <option value="Done" className="bg-sygnia-panel text-emerald-400 font-bold uppercase">Done</option>
                                <option value="Stuck" className="bg-sygnia-panel text-red-400 font-bold uppercase">Stuck</option>
                                <option value="Overdue" className="bg-sygnia-panel text-amber-400 font-bold uppercase">Overdue</option>
                              </select>
                            </td>

                            {/* PoC Column */}
                            <td className="py-2.5 px-4 border-r border-sygnia-border/20 align-middle text-center">
                              {pocText ? (
                                <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/50 text-[10px] font-mono font-bold">
                                  {pocText}
                                </span>
                              ) : (
                                <span className="text-zinc-600">—</span>
                              )}
                            </td>

                            {/* Schedule Column */}
                            <td className="py-2.5 px-4 border-r border-sygnia-border/20 align-middle text-center">
                              <span className={`text-[10px] font-mono font-bold ${scheduleText === "N/A" ? "text-zinc-500" : "text-zinc-300 bg-zinc-800/60 px-2 py-0.5 rounded border border-zinc-700/30"}`}>
                                {scheduleText}
                              </span>
                            </td>

                            {/* Actions Column */}
                            <td className="py-2.5 px-2 align-middle text-center">
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition-all cursor-pointer border border-red-500/20 hover:border-red-500/40"
                                title="Delete Task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="border border-dashed border-sygnia-border rounded-xl p-8 text-center text-xs text-zinc-400 space-y-2 bg-sygnia-panel-light/40">
                <ClipboardList className="w-10 h-10 text-sygnia-gold/30 mx-auto" />
                <p className="font-semibold text-white">No active plan checklist is loaded.</p>
                <p className="text-zinc-500">Generate an AI onboarding plan or load the template above to start tracking milestones!</p>
              </div>
            )}
          </div>
        ) : (
          /* Corporate Onboarding Templates list & editor for manager view */
          <div className="bg-sygnia-panel border border-sygnia-border shadow-xl p-5 rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-sygnia-border/30 pb-3">
              <div className="space-y-0.5">
                <h2 className="font-display font-bold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide text-left">
                  <Layers className="w-4.5 h-4.5 text-sygnia-gold animate-pulse" /> Corporate Onboarding Templates & Blueprints
                </h2>
                <p className="text-[11px] text-sygnia-muted text-left">Review, customize, or synthesize organizational onboarding blueprints dynamically.</p>
              </div>
              <button
                onClick={handleCreateNewTemplate}
                className="px-3 py-1.5 bg-sygnia-gold hover:bg-amber-600 text-sygnia-black rounded-lg text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-sygnia-gold/15 shrink-0"
              >
                + Create Template
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customTemplates.map((tpl, idx) => {
                const isEditing = editingTemplateIndex === idx;
                return (
                  <div 
                    key={tpl.name + idx} 
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-all text-left ${
                      isEditing 
                        ? "bg-sygnia-gold-glow border-sygnia-gold" 
                        : "bg-sygnia-panel-light border-sygnia-border hover:border-zinc-500"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-white text-xs truncate max-w-[70%]" title={tpl.name}>
                          {tpl.name}
                        </h3>
                        <span className="text-[9px] bg-sygnia-black text-sygnia-gold font-mono px-2 py-0.5 rounded border border-sygnia-border font-bold shrink-0">
                          {tpl.tasks.length} Milestones
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1.5 truncate">
                        First step: {tpl.tasks[0]?.taskName || "No milestones configured"}
                      </p>
                    </div>

                    <div className="flex gap-2 justify-end pt-2 border-t border-sygnia-border/20">
                      <button
                        onClick={() => handleSelectTemplateForEditing(idx)}
                        className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase cursor-pointer border transition-all ${
                          isEditing
                            ? "bg-sygnia-gold text-sygnia-black border-sygnia-gold font-bold"
                            : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700"
                        }`}
                      >
                        {isEditing ? "Editing..." : "Edit Template"}
                      </button>
                      <button
                        onClick={() => handleDeleteTemplate(idx)}
                        className="p-1 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded border border-transparent hover:border-red-500/20 cursor-pointer"
                        title="Delete Template"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Template Editor Drawer / Container */}
            {editingTemplateIndex !== null && (
              <div className="mt-4 p-4 bg-sygnia-black/30 border border-sygnia-border rounded-xl space-y-4 animate-fade-in">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 border-b border-sygnia-border/30 pb-3">
                  <div className="space-y-1 w-full lg:max-w-md text-left">
                    <label className="text-[9px] font-bold text-sygnia-gold uppercase tracking-wider font-mono">Blueprint Template Name</label>
                    <input
                      type="text"
                      value={editingTemplateName}
                      onChange={(e) => setEditingTemplateName(e.target.value)}
                      className="w-full bg-sygnia-panel-light border border-sygnia-border text-white rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold outline-none font-bold"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 w-full lg:w-auto lg:justify-end">
                    <button
                      onClick={handleAddTemplateTask}
                      className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                    >
                      Add Task
                    </button>
                    <button
                      onClick={handleSaveTemplateChanges}
                      className="px-4 py-1.5 bg-sygnia-gold hover:bg-amber-600 text-sygnia-black rounded-lg text-xs font-bold shadow-md shadow-sygnia-gold/15 cursor-pointer transition-all border border-sygnia-gold/20"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setEditingTemplateIndex(null)}
                      className="px-3 py-1.5 bg-transparent hover:bg-zinc-900 text-zinc-400 rounded-lg text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto max-h-96 overflow-y-auto border border-sygnia-border/50 rounded-lg bg-sygnia-panel-light/30">
                  <table className="w-full text-left border-collapse min-w-[750px] text-xs">
                    <thead>
                      <tr className="bg-sygnia-panel text-[9px] font-mono font-bold text-zinc-400 uppercase border-b border-sygnia-border tracking-wider">
                        <th className="py-2 px-3 w-[45%]">Milestone Activity Name</th>
                        <th className="py-2 px-3 w-[20%] font-mono">Phase Category</th>
                        <th className="py-2 px-3 w-[15%] text-center font-mono">Priority</th>
                        <th className="py-2 px-3 w-[15%]">Details/Notes</th>
                        <th className="py-2 px-2 w-[5%] text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sygnia-border/10">
                      {editingTemplateTasks.map((task) => (
                        <tr key={task.id} className="hover:bg-sygnia-panel-light/10">
                          <td className="py-1.5 px-3">
                            <input
                              type="text"
                              value={task.taskName}
                              onChange={(e) => handleTemplateTaskChange(task.id, "taskName", e.target.value)}
                              className="w-full bg-sygnia-panel/40 border border-sygnia-border/50 rounded p-1 text-xs text-white focus:border-sygnia-gold outline-none"
                            />
                          </td>
                          <td className="py-1.5 px-3">
                            <select
                              value={task.onboardingPhase}
                              onChange={(e) => handleTemplateTaskChange(task.id, "onboardingPhase", e.target.value)}
                              className="w-full bg-sygnia-panel/40 border border-sygnia-border/50 rounded p-1 text-xs text-zinc-300 focus:border-sygnia-gold outline-none"
                            >
                              <option value="Phase 1 - Orientation">Phase 1 - Orientation</option>
                              <option value="Phase 2 - Systems">Phase 2 - Systems</option>
                              <option value="Phase 3 - Portfolio">Phase 3 - Portfolio</option>
                              <option value="Phase 4 - Autonomy">Phase 4 - Autonomy</option>
                            </select>
                          </td>
                          <td className="py-1.5 px-3 text-center">
                            <select
                              value={task.priority}
                              onChange={(e) => handleTemplateTaskChange(task.id, "priority", e.target.value)}
                              className="w-full bg-sygnia-panel/40 border border-[#2e3e35] rounded p-1 text-xs text-zinc-300 focus:border-sygnia-gold outline-none font-mono font-bold"
                            >
                              <option value="High" className="text-red-400 font-bold bg-[#1e2e25]">High</option>
                              <option value="Medium" className="text-sky-400 font-bold bg-[#1e2e25]">Medium</option>
                              <option value="Low" className="text-zinc-400 font-bold bg-[#1e2e25]">Low</option>
                            </select>
                          </td>
                          <td className="py-1.5 px-3">
                            <input
                              type="text"
                              value={task.notes || ""}
                              onChange={(e) => handleTemplateTaskChange(task.id, "notes", e.target.value)}
                              className="w-full bg-sygnia-panel/40 border border-sygnia-border/50 rounded p-1 text-xs text-zinc-350 focus:border-sygnia-gold outline-none"
                              placeholder="Notes or resources..."
                            />
                          </td>
                          <td className="py-1.5 px-2 text-center">
                            <button
                              onClick={() => handleDeleteTemplateTask(task.id)}
                              className="p-1 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Meetings Section: Mode-driven Layout */}
        {viewerMode === "manager" ? (
          <div className="bg-sygnia-panel border border-sygnia-border shadow-xl p-5 rounded-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sygnia-border/30 pb-4">
              <div className="space-y-0.5">
                <h2 className="font-display font-bold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide">
                  <Calendar className="w-4.5 h-4.5 text-sygnia-gold" /> Strategic Syncs & Meetings Management
                </h2>
                <p className="text-[11px] text-sygnia-muted text-left">Manage required onboarding syncs dynamically based on employee role and seniority level.</p>
              </div>
              <div className="text-right">
                <span className="text-[9px] bg-sygnia-black text-sygnia-gold font-mono px-2 py-1 rounded border border-sygnia-border font-bold uppercase tracking-widest">
                  Total Managed Syncs: {meetings.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Meeting Form Container */}
              <div className="lg:col-span-5 bg-sygnia-panel-light p-4 rounded-xl border border-sygnia-border space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5 text-sygnia-gold">
                  {editingMeetingId ? <Edit className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  {editingMeetingId ? "Edit Sync Meeting" : "Add New Sync Meeting"}
                </h3>

                <div className="space-y-3.5 text-left">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Meeting Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Incident Response Playbook Sync"
                      value={meetingForm.title || ""}
                      onChange={(e) => setMeetingForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-sygnia-panel border border-sygnia-border text-white rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Host / Buddy</label>
                    <input
                      type="text"
                      placeholder="e.g. Sarah Connor (IR Lead)"
                      value={meetingForm.host || ""}
                      onChange={(e) => setMeetingForm(prev => ({ ...prev, host: e.target.value }))}
                      className="w-full bg-sygnia-panel border border-sygnia-border text-white rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Suggested Timing</label>
                    <input
                      type="text"
                      placeholder="e.g. Week 1, Thursday at 2:00 PM"
                      value={meetingForm.time || ""}
                      onChange={(e) => setMeetingForm(prev => ({ ...prev, time: e.target.value }))}
                      className="w-full bg-sygnia-panel border border-sygnia-border text-white rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Required For Role</label>
                      <select
                        value={meetingForm.requiredForRole || "All"}
                        onChange={(e) => setMeetingForm(prev => ({ ...prev, requiredForRole: e.target.value }))}
                        className="w-full bg-sygnia-panel border border-sygnia-border text-white rounded-lg p-1.5 text-xs focus:border-sygnia-gold outline-none"
                      >
                        <option value="All">All Roles</option>
                        {Object.values(DEPARTMENTS).flat().map(role => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Seniority Filter</label>
                      <select
                        value={meetingForm.requiredForSeniority || "All"}
                        onChange={(e) => setMeetingForm(prev => ({ ...prev, requiredForSeniority: e.target.value }))}
                        className="w-full bg-sygnia-panel border border-sygnia-border text-white rounded-lg p-1.5 text-xs focus:border-sygnia-gold outline-none"
                      >
                        <option value="All">All Levels</option>
                        <option value="Junior">Junior Only</option>
                        <option value="Senior">Senior Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={editingMeetingId ? handleSaveEditedMeeting : handleAddMeeting}
                      className="flex-1 py-2 bg-sygnia-gold hover:bg-amber-600 text-sygnia-black rounded-lg text-xs font-bold uppercase cursor-pointer transition-all shadow-md shadow-sygnia-gold/15"
                    >
                      {editingMeetingId ? "Save Changes" : "Create Meeting"}
                    </button>
                    {editingMeetingId && (
                      <button
                        onClick={() => {
                          setEditingMeetingId(null);
                          setMeetingForm({ title: "", host: "", time: "", requiredForRole: "All", requiredForSeniority: "All" });
                        }}
                        className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Managed Meetings List Table */}
              <div className="lg:col-span-7 bg-sygnia-panel/20 border border-sygnia-border/40 rounded-xl overflow-hidden flex flex-col">
                <div className="p-3 bg-sygnia-black/40 border-b border-sygnia-border/50">
                  <h4 className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest text-left">Active Sync Configurations</h4>
                </div>
                <div className="p-2 overflow-y-auto max-h-[340px] space-y-2">
                  {meetings.length === 0 ? (
                    <div className="text-center py-8 text-zinc-500 font-mono text-xs">
                      No strategic syncs configured.
                    </div>
                  ) : (
                    meetings.map(m => (
                      <div key={m.id} className="p-3 bg-sygnia-panel-light rounded-lg border border-sygnia-border/50 flex flex-col md:flex-row justify-between gap-3 items-start md:items-center">
                        <div className="space-y-1 text-left">
                          <h5 className="font-bold text-white text-xs leading-snug">{m.title}</h5>
                          <p className="text-[10px] text-zinc-400">
                            Host: <strong className="text-white">{m.host}</strong> • Timing: <strong className="text-white">{m.time}</strong>
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <span className="text-[8px] font-mono bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded border border-zinc-700 font-bold uppercase">
                              Role: {m.requiredForRole}
                            </span>
                            <span className="text-[8px] font-mono bg-sygnia-black text-sygnia-gold px-1.5 py-0.5 rounded border border-sygnia-border font-bold uppercase">
                              Lvl: {m.requiredForSeniority}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 md:self-center">
                          <button
                            onClick={() => handleStartEditMeeting(m)}
                            className="p-1.5 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 hover:text-white rounded border border-zinc-700 cursor-pointer transition-colors"
                            title="Edit Meeting Info"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMeeting(m.id)}
                            className="p-1.5 bg-red-950/20 hover:bg-red-900/20 text-red-400 hover:text-red-300 rounded border border-red-900/30 cursor-pointer transition-colors"
                            title="Delete Meeting Configuration"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-sygnia-panel border border-sygnia-border shadow-xl p-5 rounded-2xl space-y-4">
            <div className="space-y-0.5">
              <h2 className="font-display font-bold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide">
                <Terminal className="w-4.5 h-4.5 text-sygnia-gold" /> Introductions Meetings & Communication Channels
              </h2>
              <p className="text-[11px] text-sygnia-muted text-left">Activate workspace accounts, join channels, and schedule introductory meetings with buddies automatically.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Live Activation Trigger */}
              <div className="space-y-4">
                <div className="p-4 bg-sygnia-panel-light rounded-xl border border-sygnia-border space-y-3.5">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5 font-mono uppercase tracking-wider">
                    <Slack className="w-4 h-4 text-sygnia-gold" /> Workspace Activation Sequence
                  </h3>
                  <p className="text-[10px] text-zinc-400 leading-relaxed font-sans text-left">
                    Prepares the workspace directory, triggers a secure invite to appropriate communication channels (Slack/Teams), and queries availability to lock in a buddy sync meeting.
                  </p>

                  {activationProgress > 0 && (
                    <div className="space-y-1.5 bg-sygnia-panel p-3 rounded-lg border border-sygnia-border">
                      <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                        <span className="truncate text-sygnia-gold font-bold">{activationStatus}</span>
                        <span>{activationProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="bg-sygnia-gold h-full transition-all duration-300" 
                          style={{ width: `${activationProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={triggerActivationSequence}
                    disabled={isActivating || activationProgress === 100}
                    className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      activationProgress === 100
                        ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 cursor-default" 
                        : isActivating
                          ? "bg-sygnia-panel text-zinc-500 border border-sygnia-border cursor-not-allowed animate-pulse"
                          : "bg-sygnia-gold hover:bg-amber-600 text-sygnia-black shadow-md shadow-sygnia-gold/15 border border-sygnia-gold/20"
                    }`}
                  >
                    {activationProgress === 100 ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Workspace Channels Activated
                      </>
                    ) : isActivating ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Performing Alignment...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Show Progress & Activate Workspace
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Live Terminal Output Logs */}
              <div className="bg-slate-950 text-sygnia-gold p-4 rounded-xl border border-sygnia-border font-mono text-[9px] h-52 flex flex-col justify-between overflow-hidden relative">
                <div className="absolute top-2.5 right-2.5 bg-sygnia-gold/10 border border-sygnia-gold/30 px-2 py-0.5 rounded text-[8px] font-bold text-sygnia-gold uppercase tracking-widest animate-pulse">
                  TACTICAL SECURE CONSOLE LIVE
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-1.5 pr-2 pt-3 scrollbar-none text-left">
                  {integrationLogs.map((log, i) => (
                    <div key={i} className={`leading-relaxed break-all ${log.includes("[ERROR]") ? "text-sygnia-red font-bold" : log.includes("[SYSTEM]") ? "text-zinc-500" : "text-zinc-300"}`}>{log}</div>
                  ))}
                </div>
                
                <div className="border-t border-zinc-900 pt-2 text-[8px] text-zinc-500 flex justify-between uppercase tracking-wider">
                  <span>NodeJS FullStack Environment</span>
                  <span>Port 3000 Secured</span>
                </div>
              </div>
            </div>

            {/* Render Adaptive Personalized Calendar Invitations */}
            <div className="pt-4 border-t border-sygnia-border/20 space-y-3">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider font-mono flex items-center gap-1.5 text-left">
                <Calendar className="w-4 h-4 text-sygnia-gold" /> Personalized Sync Invitations ({
                  meetings.filter(m => 
                    (m.requiredForRole === "All" || m.requiredForRole === employee.role) &&
                    (m.requiredForSeniority === "All" || m.requiredForSeniority === employee.seniority)
                  ).length
                })
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {meetings
                  .filter(m => 
                    (m.requiredForRole === "All" || m.requiredForRole === employee.role) &&
                    (m.requiredForSeniority === "All" || m.requiredForSeniority === employee.seniority)
                  )
                  .map(m => {
                    const isSynced = m.status.includes("Synced");
                    return (
                      <div key={m.id} className="p-4 bg-sygnia-panel-light rounded-xl border border-sygnia-border flex items-start gap-4 relative overflow-hidden text-left">
                        <div className={`absolute top-0 left-0 w-1 h-full ${isSynced ? "bg-emerald-500" : "bg-sygnia-gold animate-pulse"}`}></div>
                        <div className={`p-2.5 rounded-lg border shrink-0 text-xs ${
                          isSynced 
                            ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-400" 
                            : "bg-sygnia-panel border-sygnia-border text-sygnia-gold"
                        }`}>
                          <Mail className="w-5 h-5" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[8px] font-mono font-bold text-sygnia-gold uppercase tracking-wider">
                              Strategic Buddy Invitation
                            </span>
                            {isSynced && (
                              <span className="text-[8px] font-mono font-bold bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-900 uppercase">
                                Synced
                              </span>
                            )}
                          </div>
                          <h4 className="font-semibold text-white text-xs leading-snug">{m.title}</h4>
                          <p className="text-[10px] text-zinc-350">
                            Host: <strong className="text-white">{m.host}</strong> • Timing: <strong className="text-white">{m.time}</strong>
                          </p>
                          <div className="flex flex-wrap gap-1 pt-1.5">
                            <span className="text-[7.5px] font-mono font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-1 py-0.2 rounded uppercase">
                              Role: {m.requiredForRole}
                            </span>
                            <span className="text-[7.5px] font-mono font-bold text-sygnia-gold bg-sygnia-panel border border-sygnia-border px-1 py-0.2 rounded uppercase">
                              Level: {m.requiredForSeniority}
                            </span>
                          </div>
                          
                          {!isSynced && (
                            <button
                              onClick={() => handleAcceptMeeting(m.id)}
                              className="mt-2.5 w-full py-1.5 bg-sygnia-gold hover:bg-amber-600 text-sygnia-black rounded-lg text-[9px] font-bold uppercase tracking-wider cursor-pointer transition-all shadow-md shadow-sygnia-gold/15 border border-sygnia-gold/20 flex items-center justify-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Sync Event to Calendar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* RIGHT COLUMN: AI Companion Chatbot & Proactive Manager Report */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* OnboardAI Chatbot Container */}
        <div className="bg-sygnia-panel border border-sygnia-border shadow-xl rounded-2xl overflow-hidden flex flex-col h-[520px]">
          
          {/* Chatbot Header */}
          <div className="bg-sygnia-black text-white p-4 flex items-center justify-between border-b border-sygnia-border">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-sygnia-gold rounded-lg shadow-md shadow-sygnia-gold/20">
                <Bot className="w-4 h-4 text-sygnia-black animate-pulse" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xs uppercase tracking-wider">Tactical Guide Agent</h3>
                <span className="text-[9px] text-sygnia-gold flex items-center gap-1 font-mono font-bold uppercase tracking-widest leading-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-sygnia-gold animate-ping"></span> Live Ops Grounded
                </span>
              </div>
            </div>

            {/* Persona Selector */}
            <div className="flex bg-sygnia-panel-light p-0.5 rounded-lg border border-sygnia-border shrink-0">
              <button
                onClick={() => {
                  setChatbotPersona("employee");
                  addLog("Chatbot context switched to: New Hire Employee.");
                }}
                className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  chatbotPersona === "employee" 
                    ? "bg-sygnia-gold text-sygnia-black font-bold" 
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                New Hire
              </button>
              <button
                onClick={() => {
                  setChatbotPersona("manager");
                  addLog("Chatbot context switched to: CS Manager.");
                }}
                className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  chatbotPersona === "manager" 
                    ? "bg-sygnia-gold text-sygnia-black font-bold" 
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Manager
              </button>
            </div>
          </div>

          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-sygnia-black/30">
            {messages.map((m, i) => {
              const isAi = m.role === "assistant";
              return (
                <div key={i} className={`flex gap-2.5 max-w-[88%] ${isAi ? "mr-auto" : "ml-auto flex-row-reverse"}`}>
                  <div className={`p-1.5 rounded-lg shrink-0 h-7 w-7 flex items-center justify-center ${
                    isAi ? "bg-sygnia-panel-light text-sygnia-gold border border-sygnia-border" : "bg-sygnia-gold text-sygnia-black"
                  }`}>
                    {isAi ? <Bot className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`p-3 rounded-xl text-xs leading-relaxed ${
                    isAi ? "bg-sygnia-panel-light border border-sygnia-border text-zinc-100 shadow-sm" : "bg-sygnia-gold text-sygnia-black shadow-md shadow-sygnia-gold/10"
                  }`}>
                    {isAi ? (
                      <div className="markdown-body font-sans text-zinc-100">
                        <ReactMarkdown>{m.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <span>{m.content}</span>
                    )}
                  </div>
                </div>
              );
            })}
            
            {isSendingMessage && (
              <div className="flex gap-2.5 mr-auto max-w-[80%]">
                <div className="p-1.5 rounded-lg bg-sygnia-panel-light text-sygnia-gold shrink-0 h-7 w-7 flex items-center justify-center border border-sygnia-border">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="p-3 rounded-xl bg-sygnia-panel-light border border-sygnia-border text-zinc-400 text-xs shadow-sm flex items-center gap-1.5 font-mono italic">
                  <span className="w-1.5 h-1.5 bg-sygnia-gold rounded-full animate-bounce delay-100"></span>
                  <span className="w-1.5 h-1.5 bg-sygnia-gold rounded-full animate-bounce delay-200"></span>
                  <span className="w-1.5 h-1.5 bg-sygnia-gold rounded-full animate-bounce delay-300"></span>
                  Analyzing security grids...
                </div>
              </div>
            )}
            
            <div ref={chatEndRef}></div>
          </div>

          {/* Quick-Prompt Suggestions */}
          <div className="p-2 border-t border-sygnia-border bg-sygnia-panel flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
            {chatbotPersona === "employee" ? (
              <>
                <button
                  onClick={() => handleQuickQuestion("What are my next steps?")}
                  className="px-3 py-1 bg-sygnia-panel-light hover:bg-sygnia-border text-zinc-300 border border-sygnia-border rounded-full text-[10px] font-bold cursor-pointer transition-colors shrink-0"
                >
                  What are my next steps?
                </button>
                <button
                  onClick={() => handleQuickQuestion("How do I setup Gainsight?")}
                  className="px-3 py-1 bg-sygnia-panel-light hover:bg-sygnia-border text-zinc-300 border border-sygnia-border rounded-full text-[10px] font-bold cursor-pointer transition-colors shrink-0"
                >
                  How do I setup Gainsight?
                </button>
                <button
                  onClick={() => handleQuickQuestion("Can you help me schedule a sync?")}
                  className="px-3 py-1 bg-sygnia-panel-light hover:bg-sygnia-border text-zinc-300 border border-sygnia-border rounded-full text-[10px] font-bold cursor-pointer transition-colors shrink-0"
                >
                  Calendar Scheduling help
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleQuickQuestion("How is Alex's onboarding progress going?")}
                  className="px-3 py-1 bg-sygnia-panel-light hover:bg-sygnia-border text-zinc-300 border border-sygnia-border rounded-full text-[10px] font-bold cursor-pointer transition-colors shrink-0"
                >
                  Onboarding status summary
                </button>
                <button
                  onClick={() => handleQuickQuestion("Are there any overdue or blocked items?")}
                  className="px-3 py-1 bg-sygnia-panel-light hover:bg-sygnia-border text-zinc-300 border border-sygnia-border rounded-full text-[10px] font-bold cursor-pointer transition-colors shrink-0"
                >
                  Flag delays & overdue
                </button>
              </>
            )}
          </div>

          {/* Chat Inputs */}
          <form onSubmit={handleSendMessage} className="p-3.5 border-t border-sygnia-border bg-sygnia-panel flex gap-2">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={isSendingMessage}
              placeholder={chatbotPersona === "employee" ? "Ask about tactical tasks or security playbooks..." : "Request employee status alerts..."}
              className="flex-1 bg-sygnia-panel-light border border-sygnia-border text-white rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-sygnia-gold focus:border-sygnia-gold outline-none"
            />
            <button
              type="submit"
              disabled={!userInput.trim() || isSendingMessage}
              className="p-2 bg-sygnia-gold hover:bg-amber-600 disabled:opacity-40 text-sygnia-black rounded-lg flex items-center justify-center cursor-pointer transition-all duration-150 shadow-md shadow-sygnia-gold/10 shrink-0 border border-sygnia-gold/20"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Proactive Manager-Facing Status Reports */}
        <div className="bg-sygnia-panel text-white p-5 rounded-2xl space-y-4 shadow-xl border border-sygnia-border">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <Activity className="w-4 h-4 text-sygnia-gold" /> Manager Action Updates Generator
            </h3>
            <p className="text-[11px] text-sygnia-muted leading-relaxed">
              Synthesize a professional, data-driven onboarding status report for leadership review based on current Monday.com metrics.
            </p>
          </div>

          <button
            onClick={generateManagerReport}
            disabled={isLoadingReport || currentTasks.length === 0}
            className="w-full py-2.5 bg-sygnia-gold hover:bg-amber-600 disabled:opacity-50 text-sygnia-black rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md shadow-sygnia-gold/15 border border-sygnia-gold/20"
          >
            <Sparkles className="w-3.5 h-3.5" /> {isLoadingReport ? "Analyzing Board Status..." : "Compile Tactical Status Report"}
          </button>

          {managerReport && (
            <div className="p-4 bg-sygnia-black rounded-xl border border-sygnia-border max-h-80 overflow-y-auto space-y-1 text-zinc-200 font-mono text-[11px]">
              <div className="markdown-body font-sans text-zinc-200 leading-relaxed space-y-1">
                <ReactMarkdown>{managerReport}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
