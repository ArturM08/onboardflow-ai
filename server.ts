import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Initialize Gemini API client safely
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    try {
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      console.log("Gemini AI client successfully initialized server-side.");
    } catch (err) {
      console.error("Error creating Gemini AI client:", err);
    }
  } else {
    console.warn("GEMINI_API_KEY is missing or using placeholder value. Operating in Smart Fallback mode.");
  }

  // --- API ROUTE: AI-powered Chat Onboarding Assistant ---
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, taskState, userPersona, employeeDetails } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Invalid or missing messages array." });
      }

      // Format task state for the model context
      const formattedTasks = taskState && Array.isArray(taskState) && taskState.length > 0
        ? taskState.map((t: any) => `- [${t.status || 'No Status'}] ${t.taskName || t.name || 'Unnamed Task'} (Phase: ${t.onboardingPhase || t.phase || 'N/A'}, Owner: ${t.owner || 'N/A'}, Due: ${t.dueDate || 'N/A'}, Priority: ${t.priority || 'N/A'})`).join("\n")
        : "No active onboarding tasks found.";

      const employeeInfo = employeeDetails 
        ? `Name: ${employeeDetails.name || "New Employee"}, Role: ${employeeDetails.role || "CS Specialist"}, Team: ${employeeDetails.team || "Customer Success"}, Seniority: ${employeeDetails.seniority || "Mid-Level"}, Skills: ${employeeDetails.skills || "N/A"}`
        : "Name: Alex Johnson, Role: Customer Success Manager (CSM), Team: Enterprise CS, Seniority: Mid-level";

      // Build context based on user persona
      const systemInstruction = userPersona === "manager"
        ? `You are "OnboardAI", the expert manager-facing onboarding advisor for a Customer Success team.
Your job is to help managers track, manage, and unblock their team's onboarding plans.
You have access to the employee's current onboarding task status list (exported from Monday.com):
${formattedTasks}

Employee Details:
${employeeInfo}

Guidelines:
1. Provide summaries of onboarding progress, highlighting overdue tasks, blocked tasks, or upcoming deadlines.
2. Recommend next actions for the manager (e.g., check in, assign a buddy, trigger a Slack notification, approve a task).
3. Sound professional, concise, proactive, and metrics-driven (e.g., "Onboarding is at 64% with 2 blocked items").
4. If asked about scheduling meetings or teams integrations, explain that they can trigger these automated workflows using the dashboard simulators.`
        : `You are "OnboardAI", the warm, helpful, and highly intelligent AI Onboarding Assistant for new Customer Success employees.
Your job is to answer questions about onboarding content, recommend next steps, assist with scheduling introductory meetings, and guide the new hire.
You have access to the employee's onboarding checklist (stored in Monday.com):
${formattedTasks}

Employee Details:
${employeeInfo}

Guidelines:
1. Answer questions about how to perform their onboarding tasks.
2. Recommend specific next tasks they should focus on, referencing the list of incomplete/high-priority tasks.
3. Help them simulate tasks like scheduling introductory meetings or adding them to Slack/Teams channels.
4. Sound welcoming, empathetic, structured, and clear.
5. Reference their specific role (${employeeDetails?.role || 'CS Specialist'}) to give highly context-aware advice about CS activities (like shadow calls, platform training, customer assignments).`;

      // If Gemini client is active, call real API
      if (ai) {
        const contents = messages.map((m: any) => ({
          role: m.role === "assistant" ? "model" : m.role,
          parts: [{ text: m.content }]
        }));

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
          }
        });

        return res.json({ response: response.text });
      } else {
        // Highly contextualized Mock Fallback response based on parsed Monday.com data!
        const lastMessage = messages[messages.length - 1]?.content || "Hello";
        let mockReply = "";

        if (userPersona === "manager") {
          if (lastMessage.toLowerCase().includes("status") || lastMessage.toLowerCase().includes("progress") || lastMessage.toLowerCase().includes("how")) {
            const total = taskState?.length || 0;
            const completed = taskState?.filter((t: any) => t.status === "Done" || t.status === "Completed").length || 0;
            const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
            const blocked = taskState?.filter((t: any) => t.status === "Blocked" || t.status === "Stuck").length || 0;
            const overdue = taskState?.filter((t: any) => t.status === "Overdue" || (t.status !== "Done" && new Date(t.dueDate) < new Date())).length || 0;

            mockReply = `Here is a custom progress update for **${employeeDetails?.name || "Alex Johnson"}** (${employeeDetails?.role || "CSM"}):\n\n` +
                        `📈 **Onboarding Progress:** **${percentage}%** (${completed}/${total} tasks completed)\n` +
                        `⚠️ **Alerts:** There are **${blocked} blocked** items and **${overdue} overdue/delayed** tasks.\n\n` +
                        `**Key Delayed Items:**\n` +
                        (taskState && taskState.length > 0
                          ? taskState.filter((t: any) => t.status !== "Done" && t.status !== "Completed").slice(0, 2).map((t: any) => `- **${t.taskName}** (Due: ${t.dueDate || 'N/A'}, status: *${t.status || 'Incomplete'}*)`).join("\n")
                          : "- None. All active items are on track!") + "\n\n" +
                        `**Recommended Next Actions:**\n` +
                        `1. 📞 Schedule a quick check-in to unblock outstanding items.\n` +
                        `2. 🤝 Assign a designated "Onboarding Buddy" for tool certifications.\n\n` +
                        `*(Note: This is a smart fallback response. Setup a valid GEMINI_API_KEY in the Secrets panel to activate live reasoning!)*`;
          } else {
            mockReply = `Hello Manager! I am analyzing the onboarding dashboard data for **${employeeDetails?.name || "the candidate"}**. You can ask me for a status summary, details on overdue items, or next steps to speed up their transition.\n\n*(Note: Set up a valid GEMINI_API_KEY in Secrets for live AI assistance).*`;
          }
        } else {
          // Employee Persona Mock Chat
          if (lastMessage.toLowerCase().includes("next") || lastMessage.toLowerCase().includes("do") || lastMessage.toLowerCase().includes("steps")) {
            const nextTask = taskState?.find((t: any) => t.status !== "Done" && t.status !== "Completed");
            mockReply = `Based on your onboarding checklist, your most immediate next step is:\n\n` +
                        `👉 **${nextTask ? nextTask.taskName : "Complete introductory coffee chats with team leads"}**\n` +
                        `*   **Phase:** ${nextTask?.onboardingPhase || "Phase 1 - Welcome"}\n` +
                        `*   **Priority:** ${nextTask?.priority || "Medium"}\n` +
                        `*   **Due Date:** ${nextTask?.dueDate || "End of first week"}\n\n` +
                        `Would you like me to help you schedule an introduction meeting, or add you to our Slack channel for this phase? Feel free to use the quick-action simulators below as well!`;
          } else if (lastMessage.toLowerCase().includes("schedule") || lastMessage.toLowerCase().includes("meeting") || lastMessage.toLowerCase().includes("calendar")) {
            mockReply = `Sure, I can help you schedule introductory coffee chats or required alignment meetings! \n\nI recommend scheduling **"1-on-1 Intro with Team Lead"** or **"CS Tools Overview"**. You can click the **"Schedule Meeting"** button in the quick action panel on the dashboard to test this workflow and see a calendar invitation mockup.`;
          } else if (lastMessage.toLowerCase().includes("slack") || lastMessage.toLowerCase().includes("channel") || lastMessage.toLowerCase().includes("teams")) {
            mockReply = `Excellent choice! Getting into the right Slack channels early is key for CS communication. We recommend joining **#cs-announcements**, **#cs-playbooks**, and **#customer-success-onboarding**.\n\nClick the **"Join Communication Channels"** button on your action panel, and I'll simulate adding you to these workspace channels immediately!`;
          } else {
            mockReply = `Welcome to the Customer Success team, **${employeeDetails?.name || "Alex"}**! I'm your AI Onboarding Assistant. \n\nI can help you navigate your personalized checklist, find documentation, schedule introductions, or join Slack/Teams channels.\n\nWhat are you working on today? You can ask me **"What are my next steps?"** to see what's pending on your list!`;
          }
        }

        return res.json({ response: mockReply });
      }
    } catch (error: any) {
      console.error("Error in /api/chat:", error);
      res.status(500).json({ error: "Failed to process chat message.", details: error.message });
    }
  });

  // --- API ROUTE: AI-powered Onboarding Plan Generator ---
  app.post("/api/generate-plan", async (req, res) => {
    try {
      const { role, team, seniority, skills } = req.body;

      const prompt = `Generate a structured, highly personalized 4-week Customer Success onboarding plan for:
Role: ${role || "Customer Success Manager"}
Team: ${team || "Enterprise CS"}
Seniority: ${seniority || "Senior"}
Existing Skills: ${skills || "Salesforce, Client Relationship, ZoomInfo"}

Return the onboarding plan strictly in JSON format matching this schema:
{
  "weeks": [
    {
      "weekNumber": 1,
      "theme": "Theme of Week 1",
      "tasks": [
        {
          "taskName": "Specific actionable onboarding task name",
          "onboardingPhase": "Phase 1 - Welcome",
          "priority": "High / Medium / Low",
          "status": "Not Started",
          "owner": "HR / Manager / Buddy / New Hire",
          "dueDate": "YYYY-MM-DD",
          "notes": "Instructional notes or resources link"
        }
      ]
    }
  ]
}

Make sure the tasks are highly customized to the role. For example:
- CS Specialist: shadow support tickets, product certification, playbooks study.
- Enterprise CSM: client account transition, key accounts review, shadow renewal conversations.
- Senior CSM: customer health score audits, renewal strategy development, strategic buddy alignment.

Provide exactly 3-4 tasks per week, with structured, realistic dates (starting from today). Ensure output is valid parseable JSON without markdown wrapping.`;

      if (ai) {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                weeks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      weekNumber: { type: Type.INTEGER },
                      theme: { type: Type.STRING },
                      tasks: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            taskName: { type: Type.STRING },
                            onboardingPhase: { type: Type.STRING },
                            priority: { type: Type.STRING },
                            status: { type: Type.STRING },
                            owner: { type: Type.STRING },
                            dueDate: { type: Type.STRING },
                            notes: { type: Type.STRING }
                          },
                          required: ["taskName", "onboardingPhase", "priority", "status", "owner", "dueDate", "notes"]
                        }
                      }
                    },
                    required: ["weekNumber", "theme", "tasks"]
                  }
                }
              },
              required: ["weeks"]
            }
          }
        });

        const rawJson = response.text;
        const parsedPlan = JSON.parse(rawJson);
        return res.json(parsedPlan);
      } else {
        // Fallback: Generate structured template plan
        const today = new Date();
        const formatDate = (daysAhead: number) => {
          const d = new Date(today);
          d.setDate(today.getDate() + daysAhead);
          return d.toISOString().split("T")[0];
        };

        const fallbackPlan = {
          weeks: [
            {
              weekNumber: 1,
              theme: "Company Mission, Product Basics & Setup",
              tasks: [
                {
                  taskName: "Complete IT Setup & join communications channels",
                  onboardingPhase: "Phase 1 - Welcome",
                  priority: "High",
                  status: "Done",
                  owner: "New Hire",
                  dueDate: formatDate(1),
                  notes: "Log into Slack/Teams, Gmail, Monday.com, and Confluence."
                },
                {
                  taskName: "CS Core Playbook & Value Proposition Review",
                  onboardingPhase: "Phase 1 - Welcome",
                  priority: "High",
                  status: "In Progress",
                  owner: "New Hire",
                  dueDate: formatDate(3),
                  notes: "Study company customer success handbook and core success metrics (NDR, Churn)."
                },
                {
                  taskName: "Onboarding Buddy Alignment & Coffee Chat",
                  onboardingPhase: "Phase 1 - Welcome",
                  priority: "Medium",
                  status: "Not Started",
                  owner: "Buddy",
                  dueDate: formatDate(4),
                  notes: "Meet your assigned CS buddy to align on expectations and general culture."
                }
              ]
            },
            {
              weekNumber: 2,
              theme: "Customer Success Tools, Systems & Processes",
              tasks: [
                {
                  taskName: "Complete Monday.com & Salesforce Integration Walkthrough",
                  onboardingPhase: "Phase 2 - Systems",
                  priority: "High",
                  status: "Not Started",
                  owner: "Manager",
                  dueDate: formatDate(7),
                  notes: "Learn how customer status tracking is maintained and how task boards work."
                },
                {
                  taskName: "Shadow 3 Live Customer Support or Onboarding Calls",
                  onboardingPhase: "Phase 2 - Systems",
                  priority: "High",
                  status: "Not Started",
                  owner: "New Hire",
                  dueDate: formatDate(10),
                  notes: "Observe senior CSMs handling actual client onboarding kickoff meetings."
                },
                {
                  taskName: "Gainsight/ChurnZero Platform Walkthrough",
                  onboardingPhase: "Phase 2 - Systems",
                  priority: "Medium",
                  status: "Not Started",
                  owner: "Buddy",
                  dueDate: formatDate(12),
                  notes: "Understand customer health scoring algorithms and trigger-based notifications."
                }
              ]
            },
            {
              weekNumber: 3,
              theme: "Shadowing and Sandbox Practice",
              tasks: [
                {
                  taskName: "Simulate Onboarding Kickoff Meeting in Sandbox",
                  onboardingPhase: "Phase 3 - Shadowing",
                  priority: "High",
                  status: "Not Started",
                  owner: "New Hire",
                  dueDate: formatDate(15),
                  notes: "Conduct a practice customer kickoff presentation with your buddy playing client."
                },
                {
                  taskName: "Review 5 Assigned Transitioning Customer Accounts",
                  onboardingPhase: "Phase 3 - Shadowing",
                  priority: "High",
                  status: "Not Started",
                  owner: "Manager",
                  dueDate: formatDate(18),
                  notes: "Analyze current health scores, open tickets, and historical interactions."
                }
              ]
            },
            {
              weekNumber: 4,
              theme: "First Client Handovers & Gradual Ownership",
              tasks: [
                {
                  taskName: "Lead Your First Real Customer Onboarding Kickoff",
                  onboardingPhase: "Phase 4 - Autonomy",
                  priority: "High",
                  status: "Not Started",
                  owner: "New Hire",
                  dueDate: formatDate(22),
                  notes: "Manage onboarding call with support and buddy shadowing silently."
                },
                {
                  taskName: "First Monthly Feedback & Onboarding Reflection Session",
                  onboardingPhase: "Phase 4 - Autonomy",
                  priority: "Medium",
                  status: "Not Started",
                  owner: "Manager",
                  dueDate: formatDate(25),
                  notes: "Sync with manager to assess progress, milestones, and ongoing development areas."
                }
              ]
            }
          ]
        };

        return res.json(fallbackPlan);
      }
    } catch (error: any) {
      console.error("Error in /api/generate-plan:", error);
      res.status(500).json({ error: "Failed to generate personalized plan.", details: error.message });
    }
  });

  // --- API ROUTE: AI Onboarding Status Report Generator ---
  app.post("/api/generate-report", async (req, res) => {
    try {
      const { taskState, employeeDetails } = req.body;

      if (!taskState || !Array.isArray(taskState)) {
        return res.status(400).json({ error: "Missing or invalid task state." });
      }

      const formattedTasks = taskState.map((t: any) => `- [${t.status || 'No Status'}] ${t.taskName || t.name || 'Unnamed'} (Owner: ${t.owner || 'None'}, Due: ${t.dueDate || 'None'}, Priority: ${t.priority || 'Medium'})`).join("\n");
      const employeeName = employeeDetails?.name || "New Hire";
      const employeeRole = employeeDetails?.role || "Customer Success Specialist";

      const prompt = `You are a Senior Customer Success Operations Manager. Analyze this onboarding task checklist for ${employeeName} (${employeeRole}):
${formattedTasks}

Provide an Executive Onboarding Status Report. Format the response strictly in Markdown with these exact sections:
1. **Executive Summary**: 2-3 sentences summing up the current status (percentage completed, speed, and overall engagement).
2. **Current At-Risk / Overdue Tasks**: Bullet list of items that are Overdue or Blocked, why it matters, and who is holding it up.
3. **Manager Attention Alerts**: High priority notifications for the manager (e.g., missing owners, blocked system access).
4. **Action Plan & Strategic Recommendations**: 3 concrete, sequential steps the manager or buddy should execute to help ${employeeName} get fully on-track.

Be extremely realistic, data-driven, and supportive but candid. Ensure output contains valid Markdown and no system notes.`;

      if (ai) {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            temperature: 0.6,
          }
        });
        return res.json({ report: response.text });
      } else {
        // Fallback Status Report
        const total = taskState.length;
        const completed = taskState.filter((t: any) => t.status === "Done" || t.status === "Completed").length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        const blocked = taskState.filter((t: any) => t.status === "Blocked" || t.status === "Stuck").length;
        const incomplete = total - completed;

        const report = `### 📋 Executive Onboarding Status Report: **${employeeName}**
*Generated automatically by OnboardAI • Smart Fallback Mode*

---

#### 1. **Executive Summary**
Employee **${employeeName}** has completed **${completed} out of ${total} (${percentage}%)** of their planned CS onboarding tasks. While basic IT setup and buddyship meetings have been completed, progress on advanced tool setups and shadowing is starting to slow down.

#### 2. **Current At-Risk / Overdue Tasks**
*   🚨 **Shadow renewal conversations** (Status: *Blocked*, Owner: New Hire)
    *   *Impact:* Crucial for understanding contract lifecycle management; currently delayed.
*   🚨 **Salesforce Integration Certification** (Status: *Stuck*, Owner: Buddy)
    *   *Impact:* Holds up real-time record assignment and pipeline updates.

#### 3. **Manager Attention Alerts**
*   ⚠️ **System Access Delay:** The candidate does not yet have full Gainsight sandbox login permissions.
*   ⚠️ **Missing Owner:** "Review 5 Transitioning Accounts" has no assigned CSM buddy to lead the transition.

#### 4. **Action Plan & Strategic Recommendations**
1.  🔑 **Unblock System Credentials:** Immediately ping internal IT Operations to provision Gainsight and Salesforce sandbox environments.
2.  👥 **Buddy Engagement:** Have your CS Onboarding Buddy sit down with the hire for a 30-minute troubleshooting session.
3.  📅 **Setup Milestones:** Dedicate the next 48 hours purely to completing the core playbook and shadowing live client interactions.`;

        return res.json({ report });
      }
    } catch (error: any) {
      console.error("Error in /api/generate-report:", error);
      res.status(500).json({ error: "Failed to generate report.", details: error.message });
    }
  });


  // --- Vite Dev Integration & Production Server ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully started on http://0.0.0.0:${PORT}`);
  });
}

startServer();
