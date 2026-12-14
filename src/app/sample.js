// SAMPLE DATA ONLY. Every value here is a placeholder that shows the layout.
// Each export is replaced by a real API call once the staging database exists.
// Nothing in this file is a real learner's result.

export const SETUP_OPTIONS = {
  language: ["Tamil", "Hindi", "Telugu", "English"],
  level: ["Beginner", "Getting there", "Comfortable"],
  goal: ["Everyday talk", "Interviews", "Work", "Travel"],
  stage: ["At school", "At college", "Working", "At home"],
};

export const DEFAULT_SETUP = { language: "Tamil", level: "Getting there", goal: "Interviews" };

export const TODAY = {
  streakDays: 4,
  scenario: "Your next interview",
  minutes: 8,
  warmupCount: 3,
  lastReport: "3 things to fix, 2 already improved",
  freeMinutesLeft: 10,
  freeMinutesPerDay: 15,
};

// Lia's side of the sample call, shown one line per answer.
export const SAMPLE_LINES = [
  "Welcome to your practice interview. Which role are you applying for?",
  "Good. Tell me about a time you solved a problem at work.",
  "What did you do first, and why?",
  "How did it turn out in the end?",
  "Thank you. Last question: why should we choose you for this role?",
  "That was a good practice. Tap End call to see a sample report.",
];

export const REPORT = {
  scenario: "Your next interview",
  minutes: 8,
  when: "today",
  wentWell: [
    "You answered every question in full sentences.",
    "You used “responsible for” and “deadline” correctly.",
  ],
  fixes: [
    { wrong: "I have fixed it last month.", right: "I fixed it last month.", rule: "A finished time such as “last month” takes the simple past." },
    { wrong: "I am working here since 2022.", right: "I have been working here since 2022.", rule: "With “since”, use “have been” and the -ing form." },
    { wrong: "He told to me the problem.", right: "He told me about the problem.", rule: "“Tell” takes the person directly, without “to”." },
  ],
  repeats: [
    { sentence: "I fixed it last month.", score: 9, words: [] },
    { sentence: "We resolved the server issue.", score: 6, words: ["resolved", "issue"] },
  ],
};

export const PRACTICE = {
  drills: ["I fixed it last month.", "I have been working here since 2022.", "He told me about the problem."],
  mistakes: [
    { title: "Simple past with a finished time", note: "Missed 4 times this week" },
    { title: "“Since” with have been", note: "Missed 2 times this week" },
    { title: "“Tell” without “to”", note: "Missed once this week" },
  ],
  words: ["resolved", "deadline", "colleague", "schedule"],
  scenarios: ["Job interview", "About your day", "Team meeting", "Travel"],
};

export const PROGRESS = {
  stats: [
    { value: 5, label: "Calls this week" },
    { value: 41, label: "Minutes spoken" },
    { value: 7, label: "Mistakes fixed" },
  ],
  week: [
    { day: "Monday", short: "M", minutes: 8 },
    { day: "Tuesday", short: "T", minutes: 6 },
    { day: "Wednesday", short: "W", minutes: 0 },
    { day: "Thursday", short: "T", minutes: 9 },
    { day: "Friday", short: "F", minutes: 10 },
    { day: "Saturday", short: "S", minutes: 8 },
    { day: "Sunday", short: "S", minutes: 0 },
  ],
  score: { now: "7.6", change: "up from 6.8 four weeks ago" },
  calls: [
    { title: "Your next interview", note: "Today · 8 minutes · 3 fixes" },
    { title: "About your day", note: "Yesterday · 10 minutes · 3 fixes" },
    { title: "Team meeting", note: "Thursday · 9 minutes · 2 fixes" },
  ],
  reminder: "8:00 pm",
  plan: { name: "Free plan", allowance: "15 minutes a day", upgrade: "See Pro, ₹149 a month" },
};

export const MEMORY = {
  about: ["Works as a support engineer", "Preparing for a job interview"],
  working_on: ["Simple past with a finished time", "“Since” with have been"],
  last_call: "Last time you told me about fixing a server problem at work.",
};
