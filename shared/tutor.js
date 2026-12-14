import { MORE_MISTAKES, MORE_NAMES, MORE_TOPICS } from "./tutor-more.js";
// Lia's tutor guide. Original teaching material written for SpeakSmart: the
// mistakes Indian learners of English make most often in speech, and a
// speaking syllabus by level. The coach uses the mistakes to check every
// sentence and the syllabus to give each call a focus. To teach Lia something
// new, add it here; nothing else needs to change.

// Each entry: a short id, a typical wrong sentence, the right one, and the rule
// in plain words. The examples are patterns, not a complete list.
export const COMMON_MISTAKES = [
  // Tenses
  { id: "past-finished-time", area: "Tenses", wrong: "I have gone there yesterday.", right: "I went there yesterday.", rule: "With a finished time (yesterday, last week, in 2020) use the simple past, not have + past participle." },
  { id: "since-for-perfect", area: "Tenses", wrong: "I am working here since 2022.", right: "I have been working here since 2022.", rule: "For something that started in the past and continues, use have/has been + -ing (or have/has + past participle) with since or for." },
  { id: "did-base-verb", area: "Tenses", wrong: "I didn't went to office.", right: "I didn't go to the office.", rule: "After did, didn't, does, doesn't, do and don't use the base verb." },
  { id: "stative-continuous", area: "Tenses", wrong: "I am knowing the answer.", right: "I know the answer.", rule: "Verbs of knowing, liking, wanting, having (owning) and understanding are not used in the -ing form." },
  { id: "habit-continuous", area: "Tenses", wrong: "I am going to office daily by bus.", right: "I go to the office by bus every day.", rule: "For habits and routines use the simple present, not am/is/are + -ing." },
  { id: "future-after-when-if", area: "Tenses", wrong: "When I will reach, I will call you.", right: "When I reach, I will call you.", rule: "After when, if, before, after and until, use the present tense for future meaning." },
  { id: "would-for-will", area: "Tenses", wrong: "I would send the report tomorrow.", right: "I will send the report tomorrow.", rule: "For a definite future plan say will; would is for imagined or polite situations." },
  { id: "past-perfect-overuse", area: "Tenses", wrong: "I had gone to Chennai last month.", right: "I went to Chennai last month.", rule: "Use had + past participle only for something that happened before another past event." },
  { id: "irregular-past", area: "Tenses", wrong: "He teached me well.", right: "He taught me well.", rule: "Some verbs have irregular past forms (teach/taught, buy/bought, catch/caught)." },

  // Agreement and verb forms
  { id: "third-person-s", area: "Verb forms", wrong: "She go to college every day.", right: "She goes to college every day.", rule: "With he, she, it or one person or thing, add -s or -es to the present verb." },
  { id: "people-are", area: "Verb forms", wrong: "People is very friendly there.", right: "People are very friendly there.", rule: "People, police and children are plural and take are, were, have." },
  { id: "everyone-singular", area: "Verb forms", wrong: "Everyone have their own opinion.", right: "Everyone has their own opinion.", rule: "Everyone, everybody, someone and each take a singular verb." },
  { id: "modal-base-verb", area: "Verb forms", wrong: "I can able to do it.", right: "I can do it.", rule: "After can, could, should, must, will and may use the base verb; do not add able to after can." },
  { id: "to-base-verb", area: "Verb forms", wrong: "I want to went there.", right: "I want to go there.", rule: "After to use the base verb." },
  { id: "look-forward-ing", area: "Verb forms", wrong: "I look forward to meet you.", right: "I look forward to meeting you.", rule: "After look forward to, enjoy, avoid, finish and suggest use the -ing form." },
  { id: "make-let-base", area: "Verb forms", wrong: "My manager made me to stay late.", right: "My manager made me stay late.", rule: "After make and let someone, use the base verb without to." },

  // Articles and nouns
  { id: "missing-article", area: "Articles and nouns", wrong: "I am engineer in software company.", right: "I am an engineer in a software company.", rule: "A singular countable noun needs a, an or the." },
  { id: "extra-article", area: "Articles and nouns", wrong: "I love the music and the nature.", right: "I love music and nature.", rule: "Do not use the when you speak about something in general." },
  { id: "uncountable-plural", area: "Articles and nouns", wrong: "He gave me many informations and advices.", right: "He gave me a lot of information and advice.", rule: "Information, advice, furniture, luggage, equipment, feedback, work and news have no plural and take much or a lot of." },
  { id: "one-of-plural", area: "Articles and nouns", wrong: "He is one of my best friend.", right: "He is one of my best friends.", rule: "After one of use a plural noun." },
  { id: "staff-plural", area: "Articles and nouns", wrong: "All the staffs are in a meeting.", right: "All the staff are in a meeting.", rule: "Staff is not made plural with -s; say staff or staff members." },

  // Prepositions
  { id: "discuss-about", area: "Prepositions", wrong: "We discussed about the project.", right: "We discussed the project.", rule: "Discuss, mention, describe, enter, reach, request and order take the object directly, without about, to or for." },
  { id: "married-with", area: "Prepositions", wrong: "She is married with a doctor.", right: "She is married to a doctor.", rule: "Married to, good at, interested in, afraid of, depends on, different from." },
  { id: "time-prepositions", area: "Prepositions", wrong: "The meeting is in Monday on 3 pm.", right: "The meeting is on Monday at 3 pm.", rule: "At a clock time, on a day or date, in a month, year or part of the day." },
  { id: "tell-say", area: "Prepositions", wrong: "He told to me that he is busy.", right: "He told me that he was busy.", rule: "Tell takes the person directly (tell me); say takes to (say to me)." },
  { id: "explain-me", area: "Prepositions", wrong: "Please explain me this.", right: "Please explain this to me.", rule: "Explain, suggest and describe something to someone." },
  { id: "return-back", area: "Prepositions", wrong: "I will return back the laptop tomorrow.", right: "I will return the laptop tomorrow.", rule: "Return, repeat, revert and reply already carry the meaning of back or again." },

  // Questions and word order
  { id: "question-word-order", area: "Questions and word order", wrong: "Why you are late?", right: "Why are you late?", rule: "In a question the helping verb comes before the subject." },
  { id: "indirect-question", area: "Questions and word order", wrong: "Can you tell me where is the station?", right: "Can you tell me where the station is?", rule: "Inside a longer sentence, a question keeps normal word order." },
  { id: "tag-isnt-it", area: "Questions and word order", wrong: "You are coming tomorrow, isn't it?", right: "You are coming tomorrow, aren't you?", rule: "The tag repeats the helping verb and subject of the sentence." },
  { id: "adverb-position", area: "Questions and word order", wrong: "I like very much this job.", right: "I like this job very much.", rule: "Do not put very much, a lot or well between the verb and its object." },
  { id: "only-position", area: "Questions and word order", wrong: "I am working here only.", right: "I work only here.", rule: "Put only just before the word it limits; do not use it at the end for emphasis." },

  // Word choice in Indian English
  { id: "myself-intro", area: "Word choice", wrong: "Myself Ravi from Chennai.", right: "I am Ravi from Chennai.", rule: "Introduce yourself with I am or My name is, not Myself." },
  { id: "doubt-question", area: "Word choice", wrong: "I have a doubt in this topic.", right: "I have a question about this topic.", rule: "A doubt means you are not sure something is true; for something you want to ask, say question." },
  { id: "passed-out", area: "Word choice", wrong: "I passed out from college in 2020.", right: "I graduated from college in 2020.", rule: "Pass out means to faint; say graduated or finished college." },
  { id: "do-the-needful", area: "Word choice", wrong: "Kindly do the needful and revert.", right: "Please take the necessary action and reply.", rule: "Do the needful and revert (for reply) sound dated; say what you need plainly." },
  { id: "prepone", area: "Word choice", wrong: "Can we prepone the meeting?", right: "Can we move the meeting earlier?", rule: "Prepone is understood in India but not elsewhere; say move earlier or bring forward." },
  { id: "cousin-brother", area: "Word choice", wrong: "My cousin brother lives in Dubai.", right: "My cousin lives in Dubai.", rule: "Say cousin; add male or female only if it matters." },
  { id: "out-of-station", area: "Word choice", wrong: "I am out of station this week.", right: "I am out of town this week.", rule: "Say out of town or away." },
  { id: "good-name", area: "Word choice", wrong: "What is your good name?", right: "What is your name?", rule: "Good name is a direct translation; say name." },
  { id: "too-very", area: "Word choice", wrong: "The food was too good.", right: "The food was very good.", rule: "Too means more than is wanted; for a strong positive say very or really." },
  { id: "double-comparative", area: "Word choice", wrong: "This is more better than that.", right: "This is better than that.", rule: "Use more or -er, not both." },
  { id: "no-instead-of-not", area: "Word choice", wrong: "I no like spicy food.", right: "I don't like spicy food.", rule: "Make a negative with don't, doesn't or didn't before the verb." },
  { id: "bring-take", area: "Word choice", wrong: "I will bring you to the airport.", right: "I will take you to the airport.", rule: "Take away from here, bring towards here." },
];

// What a learner should be able to do at each level, in the order worth
// teaching it. A call's focus is one of these: Lia steers her questions so the
// learner has to use it.
export const SYLLABUS = [
  // Getting started
  { id: "gs-introduce", level: "Getting started", title: "Introducing yourself", aim: "Say who you are, where you are from and what you do in full sentences with I am and I work.", ask: ["Tell me your name and where you are from.", "What do you do, and where?"], watch: ["myself-intro", "missing-article"] },
  { id: "gs-routine", level: "Getting started", title: "Your daily routine", aim: "Describe habits with the simple present and time words such as every day, usually and at 7 o'clock.", ask: ["What do you do every morning?", "How do you travel to work or college?"], watch: ["habit-continuous", "third-person-s", "time-prepositions"] },
  { id: "gs-family", level: "Getting started", title: "People in your life", aim: "Describe family and friends using he, she and they with the right verb form.", ask: ["Tell me about one person in your family.", "What does your best friend do?"], watch: ["third-person-s", "cousin-brother", "one-of-plural"] },
  { id: "gs-likes", level: "Getting started", title: "Likes and dislikes", aim: "Say what you like, love and don't like, and give one reason.", ask: ["What food do you like, and why?", "Is there anything you don't like doing?"], watch: ["no-instead-of-not", "extra-article", "adverb-position"] },
  { id: "gs-past-day", level: "Getting started", title: "What you did yesterday", aim: "Tell a short story about a finished day using simple past verbs.", ask: ["What did you do yesterday evening?", "Where did you go last weekend?"], watch: ["past-finished-time", "did-base-verb", "irregular-past"] },
  { id: "gs-questions", level: "Getting started", title: "Asking simple questions", aim: "Ask where, when, what and why questions with the helping verb in the right place.", ask: ["Ask me three questions about my day.", "What would you ask a new classmate?"], watch: ["question-word-order", "good-name"] },
  { id: "gs-plans", level: "Getting started", title: "Plans for tomorrow", aim: "Talk about plans with going to and will.", ask: ["What are you going to do tomorrow?", "What will you do this weekend?"], watch: ["would-for-will", "to-base-verb"] },
  { id: "gs-ability", level: "Getting started", title: "What you can do", aim: "Talk about skills with can and can't.", ask: ["What can you do well?", "What can't you do yet, but want to learn?"], watch: ["modal-base-verb"] },

  // Building confidence
  { id: "bc-experience", level: "Building confidence", title: "Your experience so far", aim: "Talk about how long you have done something with have been and since or for.", ask: ["How long have you been in your current job or course?", "What have you learned this year?"], watch: ["since-for-perfect", "past-finished-time"] },
  { id: "bc-story", level: "Building confidence", title: "Telling a story in order", aim: "Tell what happened step by step with first, then, after that and finally.", ask: ["Tell me about a problem you solved, step by step.", "What happened on your last trip?"], watch: ["past-perfect-overuse", "irregular-past", "tell-say"] },
  { id: "bc-opinions", level: "Building confidence", title: "Giving an opinion with a reason", aim: "Say I think, in my opinion and because, and give an example.", ask: ["Is working from home better than the office? Why?", "What makes a good manager?"], watch: ["double-comparative", "too-very", "everyone-singular"] },
  { id: "bc-compare", level: "Building confidence", title: "Comparing two things", aim: "Compare with -er than, more than and as as.", ask: ["Compare your hometown with the city you live in now.", "Which is harder, speaking or writing English?"], watch: ["double-comparative", "people-are"] },
  { id: "bc-polite", level: "Building confidence", title: "Polite requests", aim: "Ask for things with Could you, Would you mind and May I.", ask: ["Ask your manager for a day off.", "Ask a stranger for directions politely."], watch: ["indirect-question", "explain-me", "do-the-needful"] },
  { id: "bc-interview-basic", level: "Building confidence", title: "Interview basics", aim: "Answer Tell me about yourself and Why this job in four or five clear sentences.", ask: ["Tell me about yourself.", "Why do you want this job?"], watch: ["myself-intro", "passed-out", "missing-article", "since-for-perfect"] },
  { id: "bc-future-conditions", level: "Building confidence", title: "If and when", aim: "Talk about future conditions: If it rains, I will stay home.", ask: ["What will you do if you get a job abroad?", "What will you do when you finish this course?"], watch: ["future-after-when-if", "would-for-will"] },
  { id: "bc-describe-work", level: "Building confidence", title: "Describing your work", aim: "Explain what you are responsible for and what your team does.", ask: ["What are you responsible for at work?", "Describe a normal working day."], watch: ["discuss-about", "uncountable-plural", "staff-plural", "habit-continuous"] },

  // Comfortable speaking
  { id: "cs-star", level: "Comfortable speaking", title: "Interview stories", aim: "Answer behavioural questions with situation, task, action and result.", ask: ["Tell me about a time you handled a difficult customer or colleague.", "Describe a mistake you made and what you learned."], watch: ["past-perfect-overuse", "tell-say", "make-let-base"] },
  { id: "cs-meeting", level: "Comfortable speaking", title: "Speaking up in meetings", aim: "Agree, disagree politely and suggest: I see your point, but; What if we.", ask: ["Disagree politely with a plan to cut testing time.", "Suggest a better way to run a weekly meeting."], watch: ["look-forward-ing", "discuss-about", "prepone"] },
  { id: "cs-explain", level: "Comfortable speaking", title: "Explaining something complex", aim: "Explain a process or a technical problem to someone outside your field.", ask: ["Explain what your team does to a new joiner.", "Explain a recent problem and how it was fixed."], watch: ["explain-me", "return-back", "uncountable-plural"] },
  { id: "cs-hypothetical", level: "Comfortable speaking", title: "Imagined situations", aim: "Use would and could for unreal situations: If I had more time, I would.", ask: ["What would you change about your city if you could?", "If you started a company, what would it do?"], watch: ["would-for-will", "future-after-when-if"] },
  { id: "cs-negotiate", level: "Comfortable speaking", title: "Negotiating and persuading", aim: "Make a case, offer a trade and confirm what was agreed.", ask: ["Persuade me to give your project two more weeks.", "Negotiate a salary offer that is lower than you expected."], watch: ["indirect-question", "tag-isnt-it", "do-the-needful"] },
  { id: "cs-small-talk", level: "Comfortable speaking", title: "Natural small talk", aim: "Open, keep going and close a casual conversation with follow-up questions.", ask: ["Start a conversation with a colleague you have just met.", "Talk about your weekend and ask about mine."], watch: ["tag-isnt-it", "out-of-station", "only-position", "bring-take"] },
  { id: "cs-feedback", level: "Comfortable speaking", title: "Giving and taking feedback", aim: "Give balanced feedback and respond to criticism calmly.", ask: ["Give feedback to a teammate whose report was late.", "Respond to a manager who says your presentation was too long."], watch: ["uncountable-plural", "too-very", "everyone-singular"] },
  { id: "cs-summarise", level: "Comfortable speaking", title: "Summarising clearly", aim: "Sum up a discussion in three points and state the next step.", ask: ["Summarise the last meeting you attended.", "Sum up a film or article in three sentences."], watch: ["discuss-about", "adverb-position", "past-finished-time"] },
];

const DAY = 86400000;

// One focus per day for a level, moving through the syllabus in order.
// Who is learning. A school student gets the same grammar through questions
// about school, friends and home, never about jobs, offices or interviews.
export const STAGES = ["school", "college", "working", "home"];
const STUDENT = {
  "gs-introduce": { ask: ["Tell me your name and where you are from.", "Which class are you in, and what is your school like?"] },
  "gs-routine": { ask: ["What do you do every morning before school?", "How do you travel to school?"] },
  "gs-family": { ask: ["Tell me about one person in your family.", "What does your best friend like to do?"] },
  "bc-experience": { title: "What you have done so far", ask: ["How long have you studied at your school?", "What have you learned this year?"] },
  "bc-story": { ask: ["Tell me about a problem you solved at school or at home, step by step.", "What happened on your last trip?"] },
  "bc-opinions": { ask: ["Is homework a good idea? Why?", "What makes a good teacher?"] },
  "bc-compare": { ask: ["Compare two subjects you study. Which do you prefer?", "Which is harder, speaking or writing English?"] },
  "bc-polite": { ask: ["Ask your teacher politely for more time to finish your homework.", "Ask a stranger for directions politely."] },
  "bc-interview-basic": { title: "Talking about yourself", aim: "Introduce yourself in four or five clear sentences and say what you like and why.", ask: ["Tell me about yourself.", "What would you like to be when you grow up, and why?"] },
  "bc-future-conditions": { ask: ["What will you do if it rains on sports day?", "What will you do when you finish your exams?"] },
  "bc-describe-work": { title: "Describing your school day", aim: "Describe what you do at school and what you are responsible for, using clear present-tense sentences.", ask: ["What do you do on a normal school day?", "What are you responsible for at home or at school?"] },
  "cs-star": { title: "Stories about yourself", aim: "Tell a short true story: the situation, what you did, and how it ended.", ask: ["Tell me about a time you had a disagreement with a friend and how you solved it.", "Describe a mistake you made and what you learned."] },
  "cs-meeting": { title: "Speaking up in class", aim: "Give your opinion in a group, agree or disagree politely, and suggest an idea.", ask: ["Disagree politely with a plan to cancel the school trip.", "Suggest a better way to run a group project."] },
  "cs-explain": { ask: ["Explain the rules of a game you like to someone who has never played it.", "Explain something you learned in science this year."] },
  "cs-hypothetical": { ask: ["What would you change about your school if you could?", "If you could invent something, what would it do?"] },
  "cs-negotiate": { title: "Persuading", aim: "Ask for something, give good reasons, and answer an objection politely.", ask: ["Persuade me to give your class one more week for a project.", "Persuade your parents to let you stay up one hour later at the weekend."] },
  "cs-small-talk": { ask: ["Start a conversation with a classmate you have just met.", "Talk about your weekend and ask about mine."] },
  "cs-feedback": { ask: ["Tell a friend kindly that their part of the group project was late.", "Respond to a teacher who says your presentation was too long."] },
  "cs-summarise": { ask: ["Summarise the last lesson you had at school.", "Sum up a film or a book in three sentences."] },
};
// A topic as this learner should see it.
export function topicFor(item, stage = "") {
  return stage === "school" && STUDENT[item.id] ? { ...item, ...STUDENT[item.id] } : item;
}
const asFocus = (item, stage) => {
  const topic = topicFor(item, stage);
  return { id: topic.id, title: topic.title, aim: topic.aim, ask: topic.ask, example: EXAMPLES[topic.id] || "" };
};
export function focusFor(level, now = Date.now(), stage = "") {
  const items = SYLLABUS.filter((item) => item.level === level);
  if (!items.length) return null;
  return asFocus(items[Math.floor(now / DAY) % items.length], stage);
}

// The same shape for a topic chosen by its id (the plan picks by need).
export function focusOf(id, stage = "") {
  const item = SYLLABUS.find((entry) => entry.id === id);
  return item ? asFocus(item, stage) : null;
}

// The mistakes the checker is shown: the ones tied to today's focus first, then
// the rest, so the most likely ones for this call are at the top.
export function mistakesFor(focusId) {
  const watch = SYLLABUS.find((item) => item.id === focusId)?.watch || [];
  const first = COMMON_MISTAKES.filter((mistake) => watch.includes(mistake.id));
  const rest = COMMON_MISTAKES.filter((mistake) => !watch.includes(mistake.id));
  return [...first, ...rest];
}

export const mistakeById = (id) => COMMON_MISTAKES.find((mistake) => mistake.id === id) || null;

// What the sentence checker is shown. The first 44 patterns always go with an
// example each: those are the Indian-English habits a general model lets pass
// unless it sees them. The wider grammar goes with an example only when it
// belongs to today's topic or the learner's level, and by id otherwise, so the
// guide can keep growing without every check getting longer and dearer.
export const CHECK_EXAMPLES = 70;
export function patternsForCheck(focusId, level) {
  const watch = SYLLABUS.find((item) => item.id === focusId)?.watch || [];
  const atLevel = new Set(SYLLABUS.filter((item) => item.level === level).flatMap((item) => item.watch));
  const rank = (mistake) => (watch.includes(mistake.id) ? 0 : mistake.set !== "more" ? 1 : atLevel.has(mistake.id) ? 2 : 3);
  const ordered = COMMON_MISTAKES.map((mistake, order) => ({ mistake, order, rank: rank(mistake) })).sort((a, b) => a.rank - b.rank || a.order - b.order);
  const shown = ordered.filter((entry) => entry.rank < 3).slice(0, CHECK_EXAMPLES).map((entry) => entry.mistake);
  const taken = new Set(shown.map((mistake) => mistake.id));
  return { examples: shown, others: COMMON_MISTAKES.filter((mistake) => !taken.has(mistake.id)).map((mistake) => mistake.id) };
}

// Short names for the patterns, as a learner sees them on the Progress screen.
export const PATTERN_NAMES = {
  "past-finished-time": "Simple past with a finished time",
  "since-for-perfect": "Since and for with have been",
  "did-base-verb": "Base verb after did and didn't",
  "stative-continuous": "Know, like, want without -ing",
  "habit-continuous": "Simple present for habits",
  "future-after-when-if": "Present tense after when and if",
  "would-for-will": "Will for definite plans",
  "past-perfect-overuse": "Had + verb only when needed",
  "irregular-past": "Irregular past forms",
  "third-person-s": "He, she, it + verb with -s",
  "people-are": "People are, not people is",
  "everyone-singular": "Everyone has, not everyone have",
  "modal-base-verb": "Can, should, must + base verb",
  "to-base-verb": "To + base verb",
  "look-forward-ing": "Look forward to + -ing",
  "make-let-base": "Make and let + base verb",
  "missing-article": "A, an and the where needed",
  "extra-article": "No the for general things",
  "uncountable-plural": "Advice, information: no plural",
  "one-of-plural": "One of + plural noun",
  "staff-plural": "Staff, not staffs",
  "discuss-about": "Discuss without about",
  "married-with": "Fixed prepositions (married to, good at)",
  "time-prepositions": "At, on and in for time",
  "tell-say": "Tell me, say to me",
  "explain-me": "Explain this to me",
  "return-back": "Return, repeat, reply without back or again",
  "question-word-order": "Word order in questions",
  "indirect-question": "Questions inside a sentence",
  "tag-isnt-it": "Question tags (aren't you, didn't he)",
  "adverb-position": "Where very much and a lot go",
  "only-position": "Where only goes",
  "myself-intro": "I am, not Myself",
  "doubt-question": "Question, not doubt",
  "passed-out": "Graduated, not passed out",
  "do-the-needful": "Plain requests, not do the needful",
  "prepone": "Move earlier, not prepone",
  "cousin-brother": "Cousin, not cousin brother",
  "out-of-station": "Out of town, not out of station",
  "good-name": "Name, not good name",
  "too-very": "Very good, not too good",
  "double-comparative": "Better, not more better",
  "no-instead-of-not": "Don't and doesn't for negatives",
  "bring-take": "Bring and take",
};
export const patternName = (id) => PATTERN_NAMES[id] || "Other mistakes";

// The second part of the guide joins the first here.
COMMON_MISTAKES.push(...MORE_MISTAKES);
SYLLABUS.push(...MORE_TOPICS);
Object.assign(PATTERN_NAMES, MORE_NAMES);

// One model sentence per syllabus point: what "getting it right" sounds like.
// Lia says it at the start of the call before asking the first question.
const EXAMPLES = {
  "gs-introduce": "I am Priya, I am from Madurai, and I work as a nurse.",
  "gs-routine": "I get up at six and I usually take the bus to work.",
  "gs-family": "My sister lives in Pune and she teaches maths.",
  "gs-likes": "I like cricket because it is exciting, but I don't like waiting.",
  "gs-past-day": "Yesterday I finished work early and went to the market.",
  "gs-questions": "Where do you work, and when did you start?",
  "gs-plans": "Tomorrow I am going to visit my uncle, and I will call you after that.",
  "gs-ability": "I can cook well, but I can't drive yet.",
  "bc-experience": "I have been working in this company for three years.",
  "bc-story": "First the system stopped, then I checked the logs, and finally I restarted it.",
  "bc-opinions": "I think working from home is better because I save two hours of travel.",
  "bc-compare": "My hometown is quieter than Chennai, but Chennai has more jobs.",
  "bc-polite": "Could you tell me where the meeting room is?",
  "bc-interview-basic": "I am a support engineer with four years of experience in banking software.",
  "bc-future-conditions": "If I get the job, I will move to Bangalore.",
  "bc-describe-work": "I am responsible for testing, and my team handles customer issues.",
  "cs-star": "The client was upset, so I listened first, fixed the report that day, and they renewed the contract.",
  "cs-meeting": "I see your point, but what if we test the main flows first?",
  "cs-explain": "In simple terms, our team makes sure payments reach the right account.",
  "cs-hypothetical": "If I had more time, I would learn another language.",
  "cs-negotiate": "I could accept that salary if the notice period were shorter.",
  "cs-small-talk": "How was your weekend? Did you manage to get out of the city?",
  "cs-feedback": "The analysis was strong; next time, sending it a day earlier would help the team.",
  "cs-summarise": "To sum up: we agreed the budget, moved the launch to March, and Ravi owns the next step.",
};
export const focusExample = (id) => EXAMPLES[id] || "";

// The level check: six fixed questions, easiest first. Lia asks them in order
// and does not teach or correct, so the answers show what the learner can do alone.
export const LEVEL_CHECK = [
  "Let's see where you are today. I'll ask six questions and I won't correct you until the end. First: tell me your name and where you are from.",
  "What do you do on a normal day?",
  "What did you do last weekend?",
  "How long have you been in your current job or studies, and what have you learned there?",
  "Tell me about a problem you faced and how you solved it, step by step.",
  "If you could change one thing about your work or your city, what would it be, and why?",
];
// The same six steps for a school student.
export const LEVEL_CHECK_STUDENT = LEVEL_CHECK.map((question, i) =>
  i === 3 ? "How long have you been at your school, and what have you learned there this year?"
  : i === 5 ? "If you could change one thing about your school or your city, what would it be, and why?"
  : question);
export const LEVEL_CHECK_DONE = "Thank you, those are all my questions. Tap End call to see your level.";
