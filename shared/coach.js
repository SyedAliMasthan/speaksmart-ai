export const LANGUAGES = [
  "English",
  "Tamil",
  "Hindi",
  "Telugu",
  "Malayalam",
  "Kannada",
  "Bengali",
];
export const LEVELS = [
  "Getting started",
  "Building confidence",
  "Comfortable speaking",
];
export const GOALS = [
  "Everyday conversations",
  "Career & interviews",
  "Workplace communication",
  "Travel & connection",
];
export const SCENARIOS = [
  {
    id: "daily",
    title: "A little about your day",
    category: "Everyday",
    level: "All levels",
    minutes: 5,
    icon: "sun",
    color: "peach",
    description: "Turn everyday moments into a natural conversation.",
    opening: "Hi, I’m Lia. What has been the best part of your day so far?",
    instruction:
      "Discuss the learner’s day. Ask specific, friendly follow-up questions.",
  },
  {
    id: "introductions",
    title: "Make a great introduction",
    category: "Everyday",
    level: "Getting started",
    minutes: 5,
    icon: "wave",
    color: "lavender",
    description: "Meet someone new and tell your story.",
    opening:
      "Hi, I’m Lia. Imagine we’ve just met. What would you like me to know about you?",
    instruction:
      "Role-play meeting someone for the first time. Help with introductions.",
  },
  {
    id: "interview",
    title: "Your next interview",
    category: "Career",
    level: "Building confidence",
    minutes: 10,
    icon: "case",
    color: "blue",
    description: "Explain your experience with clarity and confidence.",
    opening:
      "Welcome to your practice interview. Which role are you applying for?",
    instruction:
      "Be a supportive interviewer. Ask one interview question at a time and tailor it to the stated role. Do not invent the learner’s experience.",
  },
  {
    id: "meeting",
    title: "Speak up in a meeting",
    category: "Workplace",
    level: "Building confidence",
    minutes: 10,
    icon: "people",
    color: "mint",
    description: "Share an update, ask a question, make your point.",
    opening:
      "Let’s practise a team meeting. What project would you like to give an update on?",
    instruction:
      "Role-play a colleague in a team meeting. Practise concise updates and clarifying questions.",
  },
  {
    id: "travel",
    title: "Your next adventure",
    category: "Travel",
    level: "All levels",
    minutes: 5,
    icon: "globe",
    color: "peach",
    description: "Find your way, order a meal and meet new people.",
    opening:
      "Imagine you’ve arrived in a new city. Where are you travelling, and what would you like to do first?",
    instruction:
      "Role-play a travel situation chosen by the learner. Use practical vocabulary.",
  },
  {
    id: "incident",
    title: "Explain a technical incident",
    category: "Workplace",
    level: "Comfortable speaking",
    minutes: 10,
    icon: "bolt",
    color: "lavender",
    description: "Communicate impact, recovery and next steps.",
    opening:
      "Let’s practise an incident update. Using a fictional example, what happened and who was affected?",
    instruction:
      "Role-play a stakeholder receiving a fictional technical incident update. Help organise impact, actions and next steps. Do not ask for confidential customer data.",
  },
  {
    id: "shopping",
    title: "Shopping and bargaining",
    category: "Everyday",
    level: "All levels",
    minutes: 5,
    icon: "sun",
    color: "mint",
    description: "Ask for sizes, prices and a better deal.",
    opening: "Hi, I’m Lia. Let’s go shopping. I’m the shopkeeper: what are you looking for today?",
    instruction:
      "Role-play a friendly shopkeeper. Let the learner ask about price, size, colour and exchange, and bargain a little.",
  },
  {
    id: "doctor",
    title: "At the doctor",
    category: "Everyday",
    level: "All levels",
    minutes: 5,
    icon: "wave",
    color: "blue",
    description: "Describe how you feel and understand the advice.",
    opening: "Hello, I’m Lia, and today I’m your doctor. What seems to be the problem?",
    instruction:
      "Role-play a kind doctor with a made-up minor illness. Ask about symptoms, how long, and daily habits. Never give real medical advice; keep it clearly a role-play.",
  },
  {
    id: "restaurant",
    title: "Ordering at a restaurant",
    category: "Everyday",
    level: "Getting started",
    minutes: 5,
    icon: "sun",
    color: "peach",
    description: "Order food, ask questions and sort out a small problem.",
    opening: "Good evening, I’m Lia, your waiter today. Would you like to see the menu, or do you know what you want?",
    instruction:
      "Role-play a waiter. Take the order, suggest dishes, and later bring a small problem (wrong dish or late order) for the learner to handle politely.",
  },
  {
    id: "bank",
    title: "At the bank",
    category: "Everyday",
    level: "Building confidence",
    minutes: 5,
    icon: "case",
    color: "lavender",
    description: "Ask about an account, a card or a form.",
    opening: "Welcome to the bank, I’m Lia. How can I help you today?",
    instruction:
      "Role-play a bank officer in a made-up bank. Help with opening an account, a lost card or a form. Never ask for real account numbers, PINs or passwords; if the learner offers one, tell them not to share it.",
  },
  {
    id: "phone",
    title: "A customer care call",
    category: "Workplace",
    level: "Building confidence",
    minutes: 5,
    icon: "bolt",
    color: "blue",
    description: "Explain a problem on the phone and get it solved.",
    opening: "Thank you for calling customer care, this is Lia. What can I help you with today?",
    instruction:
      "Role-play a customer care agent for a made-up company. The learner explains a problem (wrong order, internet down, refund). Ask clarifying questions as a real agent would.",
  },
  {
    id: "school",
    title: "Meeting your child’s teacher",
    category: "Everyday",
    level: "Building confidence",
    minutes: 5,
    icon: "people",
    color: "mint",
    description: "Talk about progress, worries and next steps.",
    opening: "Hello, I’m Lia, the class teacher. Thank you for coming. What would you like to know about your child’s progress?",
    instruction:
      "Role-play a school teacher meeting a parent about a made-up child. Discuss progress, behaviour and how to help at home.",
  },
  {
    id: "smalltalk",
    title: "Small talk at work",
    category: "Workplace",
    level: "All levels",
    minutes: 5,
    icon: "wave",
    color: "peach",
    description: "Chat easily with colleagues before a meeting.",
    opening: "Hi, I’m Lia from the next team. We’re both early for the meeting. How has your week been?",
    instruction:
      "Role-play a friendly colleague making small talk: the weekend, food, traffic, films, plans. Keep it light and two-way.",
  },
  {
    id: "directions",
    title: "Asking for directions",
    category: "Travel",
    level: "Getting started",
    minutes: 5,
    icon: "globe",
    color: "lavender",
    description: "Ask the way, understand it and check you got it right.",
    opening: "Hi, I’m Lia. Imagine you are lost in a new city and you stop me on the street. Where do you want to go?",
    instruction:
      "Role-play a helpful stranger giving directions in a made-up city. Have the learner ask, repeat the directions back, and ask follow-up questions.",
  },
  {
    id: "story",
    title: "Tell me about a film or a show",
    category: "Everyday",
    level: "All levels",
    minutes: 5,
    icon: "sun",
    color: "blue",
    description: "Describe a story and say what you thought of it.",
    opening: "Hi, I’m Lia. Tell me about a film or a show you watched recently. What was it about?",
    instruction:
      "Have the learner describe the story of a film or show in order, then give their opinion and reasons.",
  },
  {
    id: "raise",
    title: "Asking for a raise or a new role",
    category: "Career",
    level: "Comfortable speaking",
    minutes: 10,
    icon: "case",
    color: "mint",
    description: "Make your case clearly and respond to pushback.",
    opening: "Thanks for setting up this meeting. I’m Lia, your manager today. What did you want to discuss?",
    instruction:
      "Role-play a fair but busy manager. The learner asks for a raise or a new role. Ask for evidence, push back once politely, and let them respond.",
  },
];
export function scenarioById(id) {
  return SCENARIOS.find((s) => s.id === id);
}
export function recommendedScenario(goal) {
  return (
    {
      "Career & interviews": "interview",
      "Workplace communication": "meeting",
      "Travel & connection": "travel",
    }[goal] || "daily"
  );
}
export const PROFILE_DEFAULTS = {
  native_language: "English",
  level: LEVELS[1],
  goal: GOALS[0],
  daily_minutes: 10,
};
