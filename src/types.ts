export type TaskStatus = 'Not Started' | 'In Progress' | 'Done' | 'Stuck' | 'Overdue';

export interface OnboardingTask {
  id: string;
  taskName: string;
  onboardingPhase: string;
  priority: 'High' | 'Medium' | 'Low';
  status: TaskStatus;
  owner: string;
  dueDate: string;
  notes: string;
  team?: string;
  employeeName?: string;
  details?: string;
  url?: string;
  poc?: string;
  schedule?: string;
  isSubTask?: boolean;
  indentLevel?: number;
  parentId?: string;
}

export interface EmployeeInfo {
  name: string;
  role: string;
  team: string; // This corresponds to Department (AT, EM, PM, ES, IR, AM, MDR)
  seniority: 'Junior' | 'Senior' | 'Expert';
  skills: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface DemoGuideItem {
  title: string;
  section: string;
  content: string;
}
