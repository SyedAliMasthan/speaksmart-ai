// The second part of the guide: wider grammar, the kind taught in school from
// about class 6 upward, and more habits of Indian English. Kept apart from the
// first 44 patterns because the checker treats the two differently: the first
// 44 always go to it with an example, these only when they fit the learner's
// topic and level (see patternsForCheck in tutor.js).
// Every example is about everyday life, so it suits a school student too.
const m = (id, area, name, wrong, right, rule) => ({ id, area, name, wrong, right, rule, set: "more" });

export const MORE_MISTAKES = [
  // Getting started
  m("missing-be", "Verb forms", "Am, is, are in the sentence", "She very happy today.", "She is very happy today.", "Every sentence needs a verb: use am, is or are before an adjective or an -ing verb."),
  m("am-agree", "Verb forms", "Agree without am", "I am agree with you.", "I agree with you.", "Agree is a verb by itself: say I agree, not I am agree."),
  m("much-many", "Articles and nouns", "Much and many", "How much friends do you have?", "How many friends do you have?", "Use many with things you can count and much with things you cannot."),
  m("some-any", "Articles and nouns", "Some and any", "I don't have some money.", "I don't have any money.", "Use any in negative sentences and most questions; use some in positive sentences."),
  m("there-is-are", "Verb forms", "There is and there are", "There is many students in my class.", "There are many students in my class.", "Use there is with one thing and there are with more than one."),
  m("irregular-plural", "Articles and nouns", "Children, people, feet", "The childrens are playing outside.", "The children are playing outside.", "Some plurals are irregular: children, people, men, women, feet, teeth. Do not add -s."),
  m("hair-homework", "Articles and nouns", "Homework, hair and news", "I have many homeworks today.", "I have a lot of homework today.", "Homework, hair, luggage and news are not counted: no -s and no many."),
  m("possessive-s", "Articles and nouns", "Belonging with 's", "This is my friend house.", "This is my friend's house.", "To show that something belongs to a person, add 's: my friend's house."),
  m("this-these", "Articles and nouns", "This, that, these, those", "This shoes are new.", "These shoes are new.", "This and that go with one thing; these and those go with more than one."),
  m("at-home", "Prepositions", "At home, at school", "I am in home now.", "I am at home now.", "Say at home and at school; use in for inside a room, a city or a country."),
  m("on-foot", "Prepositions", "On foot, by bus", "I go to school by walk.", "I go to school on foot.", "Say on foot, or I walk to school; use by only with vehicles: by bus, by car."),
  m("lets-base", "Verb forms", "Let's with the base verb", "Let's to go to the park.", "Let's go to the park.", "After let's use the base verb with no to."),
  m("this-morning", "Word choice", "This morning, this evening", "Today morning I had dosa.", "This morning I had dosa.", "Say this morning, this afternoon and this evening, not today morning."),
  m("last-night", "Word choice", "Last night", "Yesterday night we watched a film.", "Last night we watched a film.", "Say last night, not yesterday night."),
  m("ago-before", "Tenses", "Ago, not before", "I came here two years before.", "I came here two years ago.", "Counting back from now, use ago: two days ago, a year ago."),
  m("say-age", "Verb forms", "Saying your age", "I have thirteen years.", "I am thirteen years old.", "Use am, is or are for age: I am thirteen years old."),
  m("like-ing", "Verb forms", "Like and love with -ing", "I like play football.", "I like playing football.", "After like, love and hate use the -ing form, or to + verb."),
  m("bored-boring", "Word choice", "Bored and boring", "I am boring in this class.", "I am bored in this class.", "-ed says how you feel (bored, tired, excited); -ing says what causes it (boring, tiring, exciting)."),
  // Building confidence
  m("superlative-double", "Word choice", "The tallest, the most beautiful", "He is the most tallest boy in my class.", "He is the tallest boy in my class.", "Use -est or most, never both: the tallest, the most beautiful."),
  m("as-as", "Word choice", "As tall as", "She is tall as her brother.", "She is as tall as her brother.", "To say two things are equal, use as + adjective + as."),
  m("so-such", "Word choice", "So and such", "It was a so good film.", "It was such a good film.", "Use so + adjective (so good) and such + a + adjective + noun (such a good film)."),
  m("although-but", "Questions and word order", "Although without but", "Although it was raining, but we went out.", "Although it was raining, we went out.", "Use although or but, not both in the same sentence."),
  m("because-so", "Questions and word order", "Because without so", "Because I was tired, so I slept early.", "Because I was tired, I slept early.", "Use because or so, not both in the same sentence."),
  m("despite-of", "Prepositions", "Despite, in spite of", "Despite of the rain, we played.", "Despite the rain, we played.", "Say despite the rain or in spite of the rain; never despite of."),
  m("reach-to", "Prepositions", "Reach and enter without to", "We reached to the station late.", "We reached the station late.", "Reach, enter and attend take no preposition: reach the station, enter the room, attend the class."),
  m("request-for", "Prepositions", "Request and order without for", "I requested for more time.", "I requested more time.", "As verbs, request, order and demand take no for: request more time, order a pizza."),
  m("listen-to", "Prepositions", "Listen to", "I like to listen music.", "I like to listen to music.", "Listen needs to before the thing you hear: listen to music, listen to me."),
  m("good-at", "Prepositions", "Good at, interested in", "She is good in maths.", "She is good at maths.", "Say good at, bad at, interested in, afraid of and proud of."),
  m("enjoy-ing", "Verb forms", "Enjoy and finish with -ing", "I enjoy to read storybooks.", "I enjoy reading storybooks.", "After enjoy, finish, avoid and mind use the -ing form."),
  m("make-do", "Word choice", "Make and do", "I did a mistake in the test.", "I made a mistake in the test.", "We make a mistake, a decision, a noise and friends; we do homework, an exercise and our best."),
  m("used-to", "Tenses", "Used to", "I use to play in this park.", "I used to play in this park.", "For a past habit that has stopped, say used to + base verb."),
  m("was-doing-when", "Tenses", "Was doing when", "When my mother came, I am doing my homework.", "When my mother came, I was doing my homework.", "For an action in progress at a past moment use was or were + -ing."),
  m("enough-position", "Questions and word order", "Enough after the adjective", "I am not enough tall to reach it.", "I am not tall enough to reach it.", "Enough comes after the adjective: tall enough, old enough."),
  m("yet-already", "Tenses", "Yet, already and just", "I didn't finish my homework yet.", "I haven't finished my homework yet.", "With yet, already and just, use have or has + past participle."),
  m("have-you-ever", "Tenses", "Have you ever", "Did you ever see a tiger?", "Have you ever seen a tiger?", "To ask about life experience, use have you ever + past participle."),
  m("been-gone", "Tenses", "Been to and gone to", "I have gone to Goa twice.", "I have been to Goa twice.", "Have been to means you went and came back; have gone to means the person is still there."),
  m("take-exam", "Word choice", "Take an exam", "I am giving my maths exam tomorrow.", "I am taking my maths exam tomorrow.", "Students take or sit an exam; teachers give or set it."),
  m("by-heart", "Word choice", "Learn by heart", "I by-hearted the whole poem.", "I learned the whole poem by heart.", "Say learn something by heart, or memorise it; by-heart is not a verb."),
  m("mug-up", "Word choice", "Memorise, not mug up", "I have to mug up this chapter.", "I have to memorise this chapter.", "Mug up is school slang in India; say memorise or learn."),
  m("suggest-that", "Verb forms", "Suggest that", "He suggested me to read this book.", "He suggested that I read this book.", "After suggest and recommend do not use a person + to: say suggest that I read, or suggest reading."),
  m("each-every", "Verb forms", "Each and every with one", "Every students have a book.", "Every student has a book.", "After each and every use a singular noun and a singular verb."),
  m("put-up", "Word choice", "Where do you live", "Where do you put up?", "Where do you live?", "To ask about someone's home, say where do you live or where are you staying."),
  // Comfortable speaking
  m("reported-would", "Tenses", "Reporting with would and could", "He said he will call me, but he didn't.", "He said he would call me, but he didn't.", "When you report what someone said in the past, will becomes would and can becomes could."),
  m("reported-question", "Questions and word order", "Reporting a question", "She asked me where do I live.", "She asked me where I lived.", "In a reported question use statement order and no do, does or did: she asked where I lived."),
  m("extra-pronoun", "Questions and word order", "No extra it after that", "This is the book that I bought it yesterday.", "This is the book that I bought yesterday.", "After who, which or that, do not repeat the noun as it, him or her."),
  m("passive-built", "Verb forms", "Passive: was built", "This school was build in 1990.", "This school was built in 1990.", "In the passive use be + past participle: was built, is made, were given."),
  m("passive-been", "Verb forms", "Passive: has been stolen", "My bag has stolen.", "My bag has been stolen.", "When something is done to the subject, use the passive: has been stolen, was broken."),
  m("who-which", "Word choice", "Who and which", "The boy which sits next to me is my friend.", "The boy who sits next to me is my friend.", "Use who for people and which or that for things."),
  m("second-conditional", "Tenses", "If I were, I would", "If I was a bird, I will fly to the hills.", "If I were a bird, I would fly to the hills.", "For an imagined situation use if + past, and would + base verb."),
  m("wish-past", "Tenses", "I wish I had", "I wish I have a dog.", "I wish I had a dog.", "After wish use the past form for something you want now: I wish I had, I wish I could."),
  m("third-conditional", "Tenses", "If I had, I would have", "If I studied more, I would have passed.", "If I had studied more, I would have passed.", "For an imagined past use if + had + past participle, and would have + past participle."),
  m("had-better", "Verb forms", "Had better, would rather", "You had better to start now.", "You had better start now.", "After had better and would rather use the base verb with no to."),
  m("should-have", "Verb forms", "Should have gone", "I should have went earlier.", "I should have gone earlier.", "After should have, could have and would have use the past participle."),
  m("hardly-not", "Questions and word order", "Hardly without not", "I can't hardly hear you.", "I can hardly hear you.", "Hardly is already negative; do not use it with not or can't."),
  m("revert-back", "Word choice", "Reply, not revert back", "Please revert back to me soon.", "Please reply to me soon.", "Revert means return to an earlier state; to answer a message say reply, and never add back."),
  m("repeat-again", "Word choice", "Repeat without again", "Can you repeat that again?", "Can you repeat that?", "Repeat already means say again, so do not add again."),
  m("cope-up", "Prepositions", "Cope with", "I cannot cope up with the pressure.", "I cannot cope with the pressure.", "Say cope with, not cope up with."),
  m("comprise-of", "Prepositions", "Consists of", "Our team comprises of five players.", "Our team consists of five players.", "Say consists of, or comprises with no of."),
  m("emphasize-on", "Prepositions", "Emphasize without on", "The teacher emphasized on reading.", "The teacher emphasized reading.", "As verbs, emphasize and stress take no on: emphasize reading."),
  m("prefer-than", "Prepositions", "Prefer one thing to another", "I prefer tea than coffee.", "I prefer tea to coffee.", "Say prefer one thing to another, not than."),
  m("according-to-me", "Word choice", "In my opinion", "According to me, this film is boring.", "In my opinion, this film is boring.", "Use according to for other people or sources; for yourself say in my opinion or I think."),
  m("unless-not", "Questions and word order", "Unless without not", "Unless you don't study, you will fail.", "Unless you study, you will fail.", "Unless already means if not, so do not add another not."),
];

const t = (id, level, title, aim, ask, watch) => ({ id, level, title, aim, ask, watch });
const GS = "Getting started", BC = "Building confidence", CS = "Comfortable speaking";
export const MORE_TOPICS = [
  t("gs2-describing", GS, "Describing people and things", "Describe someone or something in full sentences with is and are, and say how you feel.", ["Describe your best friend.", "How do you feel in your favourite class, and why?"], ["missing-be", "bored-boring", "this-these"]),
  t("gs2-counting", GS, "How much and how many", "Ask and answer about amounts with much, many, some, any, there is and there are.", ["How many people are there in your family?", "What is there in your bag today?"], ["much-many", "some-any", "there-is-are"]),
  t("gs2-things", GS, "Talking about your things", "Talk about what belongs to whom, and use plurals correctly.", ["Tell me about the things in your room. Whose are they?", "How much homework or reading do you have this week?"], ["irregular-plural", "hair-homework", "possessive-s"]),
  t("gs2-when", GS, "Saying when", "Say when something happened with this morning, last night and ago.", ["What did you do this morning?", "When did you last visit a relative?"], ["this-morning", "last-night", "ago-before"]),
  t("gs2-places", GS, "Where you are and how you go", "Say where you are, how you travel, and suggest going somewhere.", ["Where are you now, and how did you get there?", "Suggest something we could do this weekend."], ["at-home", "on-foot", "lets-base"]),
  t("gs2-about-you", GS, "More about you", "Say your age, what you like doing, and whether you agree with something.", ["How old are you, and what do you like doing?", "Do you agree that games are important? Why?"], ["say-age", "like-ing", "am-agree"]),
  t("bc2-best", BC, "The best and the same", "Compare with the tallest, the most interesting, as good as and such a.", ["Who is the tallest person you know?", "What was the best day of this year, and why?"], ["superlative-double", "as-as", "so-such"]),
  t("bc2-linking", BC, "Joining your ideas", "Join two ideas with although, because and despite without doubling the linking word.", ["Tell me about something you did although it was hard.", "Why do you like your favourite hobby?"], ["although-but", "because-so", "despite-of"]),
  t("bc2-verbs", BC, "Verbs that need no extra word", "Use reach, request and listen with the right word after them, or none.", ["What time do you reach school or college, and how?", "What music do you listen to?"], ["reach-to", "request-for", "listen-to"]),
  t("bc2-skills", BC, "What you are good at", "Talk about skills and hobbies with good at, enjoy + -ing, and make or do.", ["What are you good at?", "What do you enjoy doing on holidays?"], ["good-at", "enjoy-ing", "make-do"]),
  t("bc2-used-to", BC, "How things used to be", "Describe past habits and what was happening at a moment in the past.", ["What did you use to do when you were younger?", "What were you doing when something surprising happened?"], ["used-to", "was-doing-when", "enough-position"]),
  t("bc2-experiences", BC, "Things you have done", "Talk about life experience with have you ever, have been to, already and yet.", ["Which places have you been to?", "What have you not done yet this week?"], ["yet-already", "have-you-ever", "been-gone"]),
  t("bc2-study", BC, "School and study words", "Talk about exams and learning with the words used everywhere, not only in India.", ["How do you prepare for an exam?", "Tell me about a poem or a speech you learned."], ["take-exam", "by-heart", "mug-up"]),
  t("bc2-suggest", BC, "Suggestions and rules", "Make a suggestion, and say what each person or every person does.", ["What would you suggest to a new student in your class?", "Where do you live, and what does every house on your street have?"], ["suggest-that", "each-every", "put-up"]),
  t("cs2-reporting", CS, "Telling what someone said", "Report what people said and asked, changing the tense and the word order.", ["Tell me what a friend or a teacher said to you recently.", "What did someone ask you this week?"], ["reported-would", "reported-question", "extra-pronoun"]),
  t("cs2-passive", CS, "When something is done", "Use the passive to say what was built, made, lost or broken, and describe people and things with who and which.", ["Tell me about a famous building: when was it built, and by whom?", "Has anything of yours ever been lost or broken?"], ["passive-built", "passive-been", "who-which"]),
  t("cs2-imagine", CS, "Imagining", "Talk about imagined situations, wishes and a different past.", ["If you were the leader of your city, what would you change?", "What do you wish you had, or wish you could do?"], ["second-conditional", "wish-past", "third-conditional"]),
  t("cs2-advice", CS, "Advice and regrets", "Give advice with had better and talk about what should have happened.", ["What should you have done differently last month?", "What advice would you give a friend before an exam?"], ["had-better", "should-have", "hardly-not"]),
  t("cs2-extra-words", CS, "Cutting extra words", "Drop the extra word in phrases such as revert back, repeat again and cope up with.", ["How do you cope with a very busy week?", "What do you do when you did not hear what someone said?"], ["revert-back", "repeat-again", "cope-up"]),
  t("cs2-precise", CS, "Sounding precise", "Use consists of, emphasize and prefer with the right word after them.", ["What does your favourite team or group consist of?", "Which do you prefer, reading or watching films, and why?"], ["comprise-of", "emphasize-on", "prefer-than"]),
  t("cs2-opinion", CS, "Opinions with conditions", "Give your own opinion and say what will not happen unless something changes.", ["In your opinion, what makes a good friend?", "What will not happen unless people help each other?"], ["according-to-me", "unless-not"]),
];

export const MORE_NAMES = Object.fromEntries(MORE_MISTAKES.map((mistake) => [mistake.id, mistake.name]));
