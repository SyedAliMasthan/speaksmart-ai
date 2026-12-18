// Practice items for each pattern in the guide, used by the lessons.
// First drafted by evals/make-exercises.mjs (a model drafts, the app's own
// sentence checker screens). On 18 Dec 2026 every item was then read through:
// wrong, unclear and two-answer items were removed or rewritten by hand, and
// the patterns that had no items were written by hand. Running the generator
// with --all would throw that work away; use --thin, or edit items here.
export const EXERCISES = {
  "past-finished-time": {
    pairs: [{"wrong":"She has bought a new bike last month.","right":"She bought a new bike last month."},{"wrong":"We have watched a movie yesterday evening.","right":"We watched a movie yesterday evening."},{"wrong":"He has finished his homework two days ago.","right":"He finished his homework two days ago."},{"wrong":"I have visited my grandparents last weekend.","right":"I visited my grandparents last weekend."}],
    fills: [{"text":"We ___ a new board game last night.","answer":"played","options":["played","have played","play"]},{"text":"She ___ her favourite book two weeks ago.","answer":"finished","options":["finished","has finished","finishes"]},{"text":"He ___ his bike to school yesterday.","answer":"rode","options":["rode","has rode","rides"]}],
  },
  "since-for-perfect": {
    pairs: [{"wrong":"She has been studying English for two years ago.","right":"She has been studying English for two years."},{"wrong":"We have been living in Mumbai since five months.","right":"We have been living in Mumbai for five months."},{"wrong":"I have been reading this book for last week.","right":"I have been reading this book since last week."},{"wrong":"I am living here since 2020.","right":"I have been living here since 2020."}],
    fills: [{"text":"We have lived here ___ 2019.","answer":"since","options":["since","for","from"]},{"text":"She has been waiting ___ two hours.","answer":"for","options":["for","since","from"]},{"text":"I ___ here since Monday.","answer":"have been","options":["have been","am","was"]}],
  },
  "did-base-verb": {
    pairs: [{"wrong":"She didn't ate the cake yesterday.","right":"She didn't eat the cake yesterday."},{"wrong":"We didn't watched the new movie.","right":"We didn't watch the new movie."},{"wrong":"He didn't played football after school.","right":"He didn't play football after school."},{"wrong":"They didn't studied for the test.","right":"They didn't study for the test."}],
    fills: [{"text":"She didn't ___ the bus this morning.","answer":"catch","options":["catch","caught","catching"]},{"text":"I didn't ___ any sweets after dinner.","answer":"eat","options":["eat","ate","eating"]},{"text":"Did you ___ the film last night?","answer":"watch","options":["watch","watched","watching"]}],
  },
  "stative-continuous": {
    pairs: [{"wrong":"She is liking ice cream.","right":"She likes ice cream."},{"wrong":"We are wanting to go home.","right":"We want to go home."},{"wrong":"He is knowing the route.","right":"He knows the route."},{"wrong":"I am having a book.","right":"I have a book."}],
    fills: [{"text":"She ___ chocolate every day.","answer":"likes","options":["likes","is liking","was liking"]},{"text":"We ___ to visit the market tomorrow.","answer":"want","options":["want","are wanting","were wanting"]},{"text":"I ___ my brother's bike.","answer":"have","options":["have","am having","was having"]}],
  },
  "habit-continuous": {
    pairs: [{"wrong":"She is eating cereal every morning.","right":"She eats cereal every morning."},{"wrong":"They are playing cricket on Sundays.","right":"They play cricket on Sundays."},{"wrong":"He is walking to school each day.","right":"He walks to school each day."},{"wrong":"We are studying maths after dinner.","right":"We study maths after dinner."}],
    fills: [{"text":"I ___ to the market every Saturday.","answer":"go","options":["am going","go","is going"]},{"text":"We ___ pizza on Fridays.","answer":"order","options":["are ordering","order","is ordering"]},{"text":"They ___ movies on weekends.","answer":"watch","options":["are watching","watch","is watching"]}],
  },
  "future-after-when-if": {
    pairs: [{"wrong":"If she will study, she will pass the test.","right":"If she studies, she will pass the test."},{"wrong":"Before we will leave, we will finish dinner.","right":"Before we leave, we will finish dinner."},{"wrong":"When they will arrive, we will greet them.","right":"When they arrive, we will greet them."},{"wrong":"Until he will finish his homework, he cannot play.","right":"Until he finishes his homework, he cannot play."}],
    fills: [{"text":"If she ___ late, she misses the bus.","answer":"is","options":["will be","was","is"]},{"text":"When they ___ home, they start dinner.","answer":"arrive","options":["will arrive","arrived","arrive"]},{"text":"I will call you when I ___ home.","answer":"reach","options":["reach","will reach","reached"]}],
  },
  "would-for-will": {
    pairs: [{"wrong":"I would meet my friend after school tomorrow.","right":"I will meet my friend after school tomorrow."},{"wrong":"She would finish her homework tonight.","right":"She will finish her homework tonight."},{"wrong":"We would go to the market on Saturday.","right":"We will go to the market on Saturday."},{"wrong":"He would call you later this evening.","right":"He will call you later this evening."}],
    fills: [{"text":"We ___ visit Grandma next Sunday.","answer":"will","options":["will","would","willing"]},{"text":"I ___ send you the photos tonight.","answer":"will","options":["will","would","am"]}],
  },
  "past-perfect-overuse": {
    pairs: [{"wrong":"She had watched a movie yesterday evening.","right":"She watched a movie yesterday evening."},{"wrong":"They had visited their grandparents on Sunday.","right":"They visited their grandparents on Sunday."},{"wrong":"The family had cooked dinner together yesterday.","right":"The family cooked dinner together yesterday."},{"wrong":"We had gone to the zoo last Sunday.","right":"We went to the zoo last Sunday."}],
    fills: [{"text":"She ___ her friend at the park yesterday.","answer":"met","options":["met","had met","had meet"]},{"text":"We ___ a new game on Saturday.","answer":"played","options":["played","had played","had play"]},{"text":"He ___ his bike to school this morning.","answer":"rode","options":["rode","had rode","had ride"]}],
  },
  "irregular-past": {
    pairs: [{"wrong":"She buyed a new bike.","right":"She bought a new bike."},{"wrong":"They catched the bus.","right":"They caught the bus."},{"wrong":"I teached him maths.","right":"I taught him maths."},{"wrong":"He bringed the gifts.","right":"He brought the gifts."}],
    fills: [{"text":"He ___ the ball during the game.","answer":"caught","options":["caught","catched","cought"]},{"text":"They ___ the tickets last week.","answer":"bought","options":["bought","buyed","boughted"]},{"text":"My aunt ___ me how to swim.","answer":"taught","options":["taught","teached","teach"]}],
  },
  "third-person-s": {
    pairs: [{"wrong":"He play cricket after school.","right":"He plays cricket after school."},{"wrong":"She watch TV in the evening.","right":"She watches TV in the evening."},{"wrong":"He eat breakfast at seven.","right":"He eats breakfast at seven."},{"wrong":"She study maths for two hours.","right":"She studies maths for two hours."}],
    fills: [{"text":"She ___ to the market every day.","answer":"goes","options":["goes","go","gone"]},{"text":"He ___ his bike after school.","answer":"rides","options":["rides","ride","rided"]},{"text":"My father ___ tea every morning.","answer":"drinks","options":["drinks","drink","drinking"]}],
  },
  "people-are": {
    pairs: [{"wrong":"People is waiting for the bus.","right":"People are waiting for the bus."},{"wrong":"People is playing cricket in the park.","right":"People are playing cricket in the park."},{"wrong":"People is buying vegetables at the market.","right":"People are buying vegetables at the market."},{"wrong":"People is laughing at the funny video.","right":"People are laughing at the funny video."}],
    fills: [{"text":"People ___ enjoying the sunny weekend.","answer":"are","options":["are","is","was"]},{"text":"People ___ chatting on the bus ride home.","answer":"are","options":["are","is","has"]},{"text":"People ___ practising dance for the festival.","answer":"are","options":["are","is","had"]}],
  },
  "everyone-singular": {
    pairs: [{"wrong":"Everyone have a favourite colour.","right":"Everyone has a favourite colour."},{"wrong":"Everyone have to finish homework before dinner.","right":"Everyone has to finish homework before dinner."},{"wrong":"Everyone have their own bike for the weekend ride.","right":"Everyone has their own bike for the weekend ride."},{"wrong":"Everyone have something to bring to the picnic.","right":"Everyone has something to bring to the picnic."}],
    fills: [{"text":"Everyone ___ a favourite song.","answer":"has","options":["has","have","having"]},{"text":"Each student ___ a locker.","answer":"has","options":["has","have","are"]},{"text":"Everybody ___ tired after the trip.","answer":"is","options":["is","are","be"]}],
  },
  "modal-base-verb": {
    pairs: [{"wrong":"I can able to finish my homework.","right":"I can finish my homework."},{"wrong":"She should able to call her friend.","right":"She should call her friend."},{"wrong":"We must able to arrive early.","right":"We must arrive early."},{"wrong":"He could able to play the guitar.","right":"He could play the guitar."}],
    fills: [{"text":"She ___ call her mother tonight.","answer":"should","options":["should","should able","should to"]},{"text":"We ___ go to the park tomorrow.","answer":"might","options":["might","might able","might to"]},{"text":"He ___ finish the project today.","answer":"must","options":["must","must able","must to"]}],
  },
  "to-base-verb": {
    pairs: [{"wrong":"He hopes to bought a new bike.","right":"He hopes to buy a new bike."},{"wrong":"We plan to eating dinner early.","right":"We plan to eat dinner early."},{"wrong":"She needs to finished her homework.","right":"She needs to finish her homework."},{"wrong":"They decided to went home after school.","right":"They decided to go home after school."}],
    fills: [{"text":"She hopes ___ a good grade.","answer":"to get","options":["to get","to got","to getting"]},{"text":"We plan ___ the market on Saturday.","answer":"to visit","options":["to visit","to visited","to visiting"]},{"text":"I want ___ some fruit after lunch.","answer":"to eat","options":["to eat","to ate","to eating"]}],
  },
  "look-forward-ing": {
    pairs: [{"wrong":"I look forward to meet my cousin tomorrow.","right":"I look forward to meeting my cousin tomorrow."},{"wrong":"She enjoys read mystery novels on weekends.","right":"She enjoys reading mystery novels on weekends."},{"wrong":"We avoid eat fast food during exams.","right":"We avoid eating fast food during exams."},{"wrong":"He finished watch the documentary last night.","right":"He finished watching the documentary last night."}],
    fills: [{"text":"We look forward to ___ the new movie this weekend.","answer":"seeing","options":["seeing","see","saw"]},{"text":"He enjoys ___ his bike around the neighbourhood.","answer":"riding","options":["riding","ride","rode"]},{"text":"She avoids ___ sweets before dinner.","answer":"eating","options":["eating","eat","ate"]}],
  },
  "make-let-base": {
    pairs: [{"wrong":"The teacher made us to finish homework.","right":"The teacher made us finish homework."},{"wrong":"My brother let us to play cricket.","right":"My brother let us play cricket."},{"wrong":"She made him to apologise quickly.","right":"She made him apologise quickly."},{"wrong":"Dad let me to drive the car today.","right":"Dad let me drive the car today."}],
    fills: [{"text":"Mum made me ___ my room.","answer":"clean","options":["clean","to clean","cleaning"]},{"text":"Dad let us ___ up late.","answer":"stay","options":["stay","to stay","staying"]},{"text":"The teacher made us ___ the poem again.","answer":"read","options":["read","to read","reading"]}],
  },
  "missing-article": {
    pairs: [{"wrong":"She has cat that loves playing.","right":"She has a cat that loves playing."},{"wrong":"We bought apple from market.","right":"We bought an apple from the market."},{"wrong":"He wants to become doctor after school.","right":"He wants to become a doctor after school."},{"wrong":"My brother rides bike every morning.","right":"My brother rides a bike every morning."}],
    fills: [{"text":"___ moon looks bright tonight.","answer":"The","options":["A","The","An"]},{"text":"Can you pass me ___ salt, please?","answer":"the","options":["a","the","an"]}],
  },
  "extra-article": {
    pairs: [{"wrong":"She enjoys the reading in her free time.","right":"She enjoys reading in her free time."},{"wrong":"We need the water to stay healthy.","right":"We need water to stay healthy."},{"wrong":"She watches the movies every weekend.","right":"She watches movies every weekend."}],
    fills: [{"text":"She loves ___ and dancing.","answer":"music","options":["music","the music","a music"]},{"text":"___ is good for your health.","answer":"Fruit","options":["Fruit","The fruit","A fruit"]},{"text":"My brother likes ___ more than cricket.","answer":"football","options":["football","the football","a football"]}],
  },
  "uncountable-plural": {
    pairs: [{"wrong":"She gave me many advices about studying.","right":"She gave me a lot of advice about studying."},{"wrong":"The teacher showed us several informations today.","right":"The teacher showed us a lot of information today."},{"wrong":"My parents bought many furnitures for the new house.","right":"My parents bought a lot of furniture for the new house."},{"wrong":"We carried many luggages on the trip.","right":"We carried a lot of luggage on the trip."}],
    fills: [{"text":"I need ___ advice before the exam.","answer":"a lot of","options":["many","a lot of","several"]},{"text":"There is ___ information on the poster.","answer":"a lot of","options":["many","a lot of","several"]},{"text":"She bought ___ furniture for her room.","answer":"a lot of","options":["many","a lot of","several"]}],
  },
  "one-of-plural": {
    pairs: [{"wrong":"She is one of my favourite teacher.","right":"She is one of my favourite teachers."},{"wrong":"It is one of the best movie I have seen.","right":"It is one of the best movies I have seen."},{"wrong":"We ate one of the delicious cake.","right":"We ate one of the delicious cakes."},{"wrong":"They visited one of the beautiful park last weekend.","right":"They visited one of the beautiful parks last weekend."}],
    fills: [{"text":"He is one of my best ___.","answer":"friends","options":["friends","friend","friendly"]},{"text":"This is one of the oldest ___ in the city.","answer":"buildings","options":["buildings","building","build"]},{"text":"One of my ___ lives in Pune.","answer":"cousins","options":["cousins","cousin","cousin's"]}],
  },
  "staff-plural": {
    pairs: [{"wrong":"The school staffs arrived early.","right":"The school staff arrived early."},{"wrong":"The club staffs organised games.","right":"The club staff organised games."},{"wrong":"All the hotel staffs were very kind.","right":"All the hotel staff were very kind."},{"wrong":"The library staffs are friendly.","right":"The library staff are friendly."}],
    fills: [{"text":"The school ___ arrived early today.","answer":"staff","options":["staff","staffs","staffes"]},{"text":"The hospital ___ were very helpful.","answer":"staff","options":["staff","staffs","stuffs"]}],
  },
  "discuss-about": {
    pairs: [{"wrong":"She discussed about her weekend plans.","right":"She discussed her weekend plans."},{"wrong":"He mentioned about the movie yesterday.","right":"He mentioned the movie yesterday."},{"wrong":"They described about the festival activities.","right":"They described the festival activities."},{"wrong":"We discussed about the new game.","right":"We discussed the new game."}],
    fills: [{"text":"We ___ the new movie last night.","answer":"discussed","options":["discussed","discussed about","discuss about"]},{"text":"They ___ the school fair in detail.","answer":"described","options":["described","described about","describe about"]}],
  },
  "married-with": {
    pairs: [{"wrong":"He is good in mathematics.","right":"He is good at mathematics."},{"wrong":"She is interested about music.","right":"She is interested in music."},{"wrong":"They are afraid on spiders.","right":"They are afraid of spiders."},{"wrong":"The plan depends of the weather.","right":"The plan depends on the weather."},{"wrong":"My aunt is married with a teacher.","right":"My aunt is married to a teacher."}],
    fills: [{"text":"Ravi is afraid ___ snakes.","answer":"of","options":["of","on","in"]},{"text":"She is interested ___ photography.","answer":"in","options":["in","about","on"]},{"text":"My sister is good ___ drawing.","answer":"at","options":["at","in","for"]}],
  },
  "time-prepositions": {
    pairs: [{"wrong":"We have class on 9 am tomorrow.","right":"We have class at 9 am tomorrow."},{"wrong":"She will visit us in Sunday afternoon.","right":"She will visit us on Sunday afternoon."},{"wrong":"My birthday is at May 5th.","right":"My birthday is on May 5th."},{"wrong":"I study English on the night.","right":"I study English at night."}],
    fills: [{"text":"My holidays start ___ July.","answer":"in","options":["in","at","on"]},{"text":"We met ___ Tuesday night.","answer":"on","options":["on","at","in"]},{"text":"She finished the assignment ___ the morning.","answer":"in","options":["in","at","on"]}],
  },
  "tell-say": {
    pairs: [{"wrong":"You told to the teacher you finished homework.","right":"You told the teacher you finished homework."},{"wrong":"She told to me that the bus was late.","right":"She told me that the bus was late."},{"wrong":"I told to my brother to bring the kite.","right":"I told my brother to bring the kite."},{"wrong":"We told to our friends about the movie.","right":"We told our friends about the movie."}],
    fills: [{"text":"He ___ me that the train left early.","answer":"told","options":["told","said","say"]},{"text":"She ___ to me that she liked the cake.","answer":"said","options":["said","told","telling"]},{"text":"They ___ us to bring water for the picnic.","answer":"told","options":["told","said","say"]}],
  },
  "explain-me": {
    pairs: [{"wrong":"Explain me the recipe please.","right":"Explain the recipe to me please."},{"wrong":"Can you explain me the rules?","right":"Can you explain the rules to me?"},{"wrong":"She explained me the game steps.","right":"She explained the game steps to me."},{"wrong":"He explained them the schedule clearly.","right":"He explained the schedule to them clearly."}],
    fills: [{"text":"Can you explain ___ the game rules?","answer":"to us","options":["to us","us to","for us"]},{"text":"Please explain ___ the travel plan.","answer":"to them","options":["to them","them to","for them"]},{"text":"Could you explain ___ the homework details?","answer":"to me","options":["to me","me to","for me"]}],
  },
  "return-back": {
    pairs: [{"wrong":"She will repeat again the story tomorrow.","right":"She will repeat the story tomorrow."},{"wrong":"Can you reply back to my message?","right":"Can you reply to my message?"},{"wrong":"He returned back the borrowed book yesterday.","right":"He returned the borrowed book yesterday."},{"wrong":"They will reply back after the meeting.","right":"They will reply after the meeting."}],
    fills: [{"text":"He will ___ the book to the library tomorrow.","answer":"return","options":["return","return back","go back"]},{"text":"Can you ___ to my email soon?","answer":"reply","options":["reply","reply back","come back"]},{"text":"They ___ the assignment after the deadline.","answer":"returned","options":["returned","returned back","went back"]}],
  },
  "question-word-order": {
    pairs: [{"wrong":"When you are going to the market?","right":"When are you going to the market?"},{"wrong":"Where my friends are meeting tomorrow?","right":"Where are my friends meeting tomorrow?"},{"wrong":"Why she didn't finish her homework?","right":"Why didn't she finish her homework?"},{"wrong":"Who his brother is?","right":"Who is his brother?"}],
    fills: [{"text":"___ you like tea or coffee?","answer":"Do","options":["Do","Are","You"]},{"text":"___ she coming to the party tonight?","answer":"Is","options":["Is","Does","She"]},{"text":"___ they finished their project yet?","answer":"Have","options":["Have","Are","They"]}],
  },
  "indirect-question": {
    pairs: [{"wrong":"He wondered why did she leave early?","right":"He wondered why she left early."},{"wrong":"I don't know where is the nearest bus stop?","right":"I don't know where the nearest bus stop is."},{"wrong":"Do you remember what time does the train arrive?","right":"Do you remember what time the train arrives?"}],
    fills: [{"text":"Can you tell me ___ the library opens?","answer":"when","options":["when","when does","when is"]},{"text":"She wondered ___ the exam was difficult.","answer":"if","options":["if","if was","if is"]},{"text":"I don't know ___ we need to bring snacks.","answer":"whether","options":["whether","whether do","whether does"]}],
  },
  "tag-isnt-it": {
    pairs: [{"wrong":"We are meeting at the park, didn't we?","right":"We are meeting at the park, aren't we?"},{"wrong":"They went home early, aren't they?","right":"They went home early, didn't they?"},{"wrong":"The movie starts at nine, does it?","right":"The movie starts at nine, doesn't it?"}],
    fills: [{"text":"You will join us for dinner ___ ?","answer":"won't you","options":["won't you","doesn't you","didn't you"]},{"text":"They have finished their homework ___ ?","answer":"haven't they","options":["haven't they","did they","doesn't they"]},{"text":"He can ride a bike ___ ?","answer":"can't he","options":["can't he","doesn't he","didn't he"]}],
  },
  "adverb-position": {
    pairs: [{"wrong":"I love very much mangoes.","right":"I love mangoes very much."},{"wrong":"We enjoyed very much the movie yesterday.","right":"We enjoyed the movie very much yesterday."},{"wrong":"She speaks very well English.","right":"She speaks English very well."},{"wrong":"He likes very much his new school.","right":"He likes his new school very much."}],
    fills: [{"text":"We watch TV ___ in the evenings.","answer":"a lot","options":["a lot","lot a","lot"]},{"text":"She plays the guitar ___.","answer":"very well","options":["very well","very good","well very"]},{"text":"I like this song ___.","answer":"very much","options":["very much","much very","very"]}],
  },
  "only-position": {
    pairs: [{"wrong":"We will meet tomorrow only.","right":"We will only meet tomorrow."},{"wrong":"I have ten rupees only.","right":"I have only ten rupees."},{"wrong":"I am at home only.","right":"I am at home."},{"wrong":"She came today only.","right":"She came only today."}],
    fills: [{"text":"We have ___ one day left.","answer":"only","options":["only","only the","lonely"]}],
  },
  "myself-intro": {
    pairs: [{"wrong":"Myself Arjun from Delhi.","right":"I am Arjun from Delhi."},{"wrong":"Myself a fan of Indian movies.","right":"I am a fan of Indian movies."},{"wrong":"Myself Priya from Pune.","right":"I am Priya from Pune."},{"wrong":"Myself Ananya, and I love cricket.","right":"I am Ananya, and I love cricket."}],
    fills: [{"text":"___ a student in the science club.","answer":"I am","options":["I am","Myself","My name is"]},{"text":"___ from Hyderabad, visiting my grandparents.","answer":"I am","options":["I am","Myself","My name is"]},{"text":"___ a fan of board games on weekends.","answer":"I am","options":["I am","Myself","My name is"]}],
  },
  "doubt-question": {
    pairs: [{"wrong":"I asked him a doubt about the recipe.","right":"I asked him a question about the recipe."},{"wrong":"He sent a doubt to the teacher yesterday.","right":"He sent a question to the teacher yesterday."},{"wrong":"Do you have a doubt about the train timings?","right":"Do you have a question about the train timings?"},{"wrong":"Sir, I have one doubt in this chapter.","right":"Sir, I have one question about this chapter."}],
    fills: [{"text":"Sir, I have a ___ about this sum.","answer":"question","options":["question","doubt","doubts"]},{"text":"May I ask a ___?","answer":"question","options":["question","doubt","doubtful"]}],
  },
  "passed-out": {
    pairs: [{"wrong":"She passed out from school last year.","right":"She graduated from school last year."},{"wrong":"He passed out from university in June.","right":"He graduated from university in June."},{"wrong":"My sister passed out of college in 2022.","right":"My sister graduated from college in 2022."}],
    fills: [{"text":"After two years of study, she ___ from college.","answer":"graduated","options":["graduated","passed out","finished"]},{"text":"We ___ from school before the summer holidays.","answer":"graduated","options":["graduated","passed out","completed"]}],
  },
  "do-the-needful": {
    pairs: [{"wrong":"Please do the needful and send the file.","right":"Please send the file."},{"wrong":"Kindly do the needful and let me know.","right":"Kindly let me know."},{"wrong":"Can you do the needful and bring the books?","right":"Can you bring the books?"},{"wrong":"Do the needful and close the window, please.","right":"Please close the window."}],
    fills: [{"text":"Kindly ___ the fee by Friday.","answer":"pay","options":["pay","do the needful","do needful for"]}],
  },
  "prepone": {
    pairs: [{"wrong":"Can we prepone the class tomorrow?","right":"Can we move the class earlier tomorrow?"},{"wrong":"She asked to prepone the exam date.","right":"She asked to move the exam date earlier."},{"wrong":"Let's prepone dinner to six.","right":"Let's have dinner earlier, at six."},{"wrong":"We need to prepone the trip by a week.","right":"We need to bring the trip forward by a week."}],
    fills: [{"text":"Can we ___ the match to an earlier date?","answer":"move","options":["move","prepone","prepone back"]},{"text":"The exam was ___ by two days.","answer":"brought forward","options":["brought forward","preponed","preponed back"]}],
  },
  "cousin-brother": {
    pairs: [{"wrong":"My cousin brother is coming tomorrow.","right":"My cousin is coming tomorrow."},{"wrong":"I met my cousin sister at the market.","right":"I met my cousin at the market."},{"wrong":"Her cousin brother studies engineering.","right":"Her cousin studies engineering."},{"wrong":"We invited my cousin brother for dinner.","right":"We invited my cousin for dinner."}],
    fills: [{"text":"She invited her ___ to the birthday party.","answer":"cousin","options":["cousin","cousin brother","cousin sister"]},{"text":"My ___ will visit us next week.","answer":"cousin","options":["cousin","cousin brother","cousin sister"]},{"text":"His ___ lives in the same town.","answer":"cousin","options":["cousin","cousin brother","cousin sister"]}],
  },
  "out-of-station": {
    pairs: [{"wrong":"She will be out of station tomorrow.","right":"She will be out of town tomorrow."},{"wrong":"We are out of station for the weekend.","right":"We are out of town for the weekend."},{"wrong":"He stayed out of station during holidays.","right":"He stayed out of town during holidays."},{"wrong":"They are out of station next week.","right":"They are out of town next week."}],
    fills: [{"text":"She will be ___ tomorrow.","answer":"out of town","options":["out of town","out of station","out of city"]},{"text":"My cousin will be ___ next week.","answer":"out of town","options":["out of town","out of station","out of city"]}],
  },
  "good-name": {
    pairs: [{"wrong":"What is your good name?","right":"What is your name?"},{"wrong":"Can you tell me your good name?","right":"Can you tell me your name?"},{"wrong":"Please write your good name here.","right":"Please write your name here."},{"wrong":"I forgot your good name yesterday.","right":"I forgot your name yesterday."}],
    fills: [{"text":"Please write your ___ on the form.","answer":"name","options":["name","good name","proper name"]},{"text":"What is your ___?","answer":"name","options":["name","good name","sweet name"]}],
  },
  "too-very": {
    pairs: [{"wrong":"The cake was too good.","right":"The cake was very good."},{"wrong":"Your drawing looks too good today.","right":"Your drawing looks very good today."},{"wrong":"The weather this weekend was too good.","right":"The weather this weekend was very good."},{"wrong":"My mother's cooking is too tasty.","right":"My mother's cooking is very tasty."}],
    fills: [{"text":"The film was ___ good. I loved it.","answer":"very","options":["very","too","too much"]},{"text":"Thank you, the food was ___ nice.","answer":"really","options":["really","too","too much"]}],
  },
  "double-comparative": {
    pairs: [{"wrong":"My brother is more better at cricket.","right":"My brother is better at cricket."},{"wrong":"The food here is more better than yesterday.","right":"The food here is better than yesterday."},{"wrong":"She feels more better after the nap.","right":"She feels better after the nap."},{"wrong":"These shoes are more better for running.","right":"These shoes are better for running."}],
    fills: [{"text":"The movie was ___ than the book.","answer":"better","options":["more better","better","more good"]},{"text":"She feels ___ after the tea.","answer":"better","options":["more better","better","more fine"]},{"text":"These cookies are ___ than the ones yesterday.","answer":"better","options":["better","more better","more good"]}],
  },
  "no-instead-of-not": {
    pairs: [{"wrong":"We no eat pizza on Fridays.","right":"We don't eat pizza on Fridays."},{"wrong":"He no like cricket after school.","right":"He doesn't like cricket after school."},{"wrong":"They no need extra homework tonight.","right":"They don't need extra homework tonight."},{"wrong":"My brother no watch movies on weekends.","right":"My brother doesn't watch movies on weekends."}],
    fills: [{"text":"We ___ eat junk food.","answer":"don't","options":["don't","doesn't","no"]},{"text":"My friends ___ visit the park on Saturdays.","answer":"don't","options":["don't","doesn't","no"]},{"text":"He ___ drink coffee after dinner.","answer":"doesn't","options":["doesn't","don't","no"]}],
  },
  "bring-take": {
    pairs: [{"wrong":"I will bring you to the station tomorrow.","right":"I will take you to the station tomorrow."},{"wrong":"Please take your friend here on Sunday.","right":"Please bring your friend here on Sunday."},{"wrong":"Dad brings me to school every morning.","right":"Dad takes me to school every morning."}],
    fills: [{"text":"Could you ___ me the notes from class?","answer":"bring","options":["bring","take","carry"]},{"text":"Come to my house and ___ your sister too.","answer":"bring","options":["bring","take","carry"]},{"text":"When you go to the park, ___ a ball with you.","answer":"take","options":["take","bring","bringing"]}],
  },
  "missing-be": {
    pairs: [{"wrong":"I hungry after school.","right":"I am hungry after school."},{"wrong":"We happy to play cricket.","right":"We are happy to play cricket."},{"wrong":"He reading a book now.","right":"He is reading a book now."},{"wrong":"My sister studying for exams.","right":"My sister is studying for exams."}],
    fills: [{"text":"I ___ going to the market tomorrow.","answer":"am","options":["am","is","are"]},{"text":"The sky ___ cloudy this evening.","answer":"is","options":["is","am","are"]},{"text":"My friends ___ planning a picnic.","answer":"are","options":["are","am","is"]}],
  },
  "am-agree": {
    pairs: [{"wrong":"I am agree with my sister.","right":"I agree with my sister."},{"wrong":"She is agree with the plan.","right":"She agrees with the plan."},{"wrong":"We are agree that it is late.","right":"We agree that it is late."},{"wrong":"They are not agree with me.","right":"They do not agree with me."}],
    fills: [{"text":"My brother ___ agree with the idea.","answer":"doesn't","options":["doesn't","am","is"]},{"text":"She ___ agree that it was tasty.","answer":"doesn't","options":["doesn't","am","is"]},{"text":"They ___ agree on the route.","answer":"don't","options":["don't","am","is"]}],
  },
  "much-many": {
    pairs: [{"wrong":"There are much books on the shelf.","right":"There are many books on the shelf."},{"wrong":"She didn't have many water left.","right":"She didn't have much water left."},{"wrong":"How many sugar do you want in your tea?","right":"How much sugar do you want in your tea?"},{"wrong":"There isn’t many time to waste.","right":"There isn’t much time to waste."}],
    fills: [{"text":"How ___ apples do you want?","answer":"many","options":["many","much","a few"]},{"text":"We need ___ chairs for the party.","answer":"many","options":["many","much","a little"]}],
  },
  "some-any": {
    pairs: [{"wrong":"I don't have some cookies.","right":"I don't have any cookies."},{"wrong":"She bought any books.","right":"She bought some books."},{"wrong":"There are any oranges left.","right":"There are some oranges left."},{"wrong":"He didn't eat some vegetables.","right":"He didn't eat any vegetables."}],
    fills: [{"text":"I haven't got ___ pencils.","answer":"any","options":["any","some","many"]},{"text":"There aren't ___ apples left in the basket.","answer":"any","options":["any","some","no"]}],
  },
  "there-is-are": {
    pairs: [{"wrong":"There is many books on my desk.","right":"There are many books on my desk."},{"wrong":"There are a cat sleeping on the sofa.","right":"There is a cat sleeping on the sofa."},{"wrong":"There is five people waiting for the bus.","right":"There are five people waiting for the bus."},{"wrong":"There are an apple on the kitchen table.","right":"There is an apple on the kitchen table."}],
    fills: [{"text":"There ___ several songs playing on the radio.","answer":"are","options":["are","is","was"]},{"text":"There ___ two tickets for the movie tonight.","answer":"are","options":["are","is","was"]},{"text":"There ___ a new student in our class.","answer":"is","options":["is","are","were"]}],
  },
  "irregular-plural": {
    pairs: [{"wrong":"The childrens are playing outside.","right":"The children are playing outside."},{"wrong":"Many peoples gathered at the park.","right":"Many people gathered at the park."},{"wrong":"Two womens bought ice cream together.","right":"Two women bought ice cream together."},{"wrong":"My foots hurt after the long walk.","right":"My feet hurt after the long walk."}],
    fills: [{"text":"The ___ were laughing loudly in the playground.","answer":"children","options":["children","childrens","child"]},{"text":"Many ___ came to the market on Saturday.","answer":"people","options":["people","peoples","person"]},{"text":"She brushed her ___ before bedtime.","answer":"teeth","options":["teeth","teeths","tooth"]}],
  },
  "hair-homework": {
    pairs: [{"wrong":"She has many homeworks to finish.","right":"She has a lot of homework to finish."},{"wrong":"We read many news every morning.","right":"We read a lot of news every morning."},{"wrong":"My brother has many homeworks this week.","right":"My brother has a lot of homework this week."},{"wrong":"She has long black hairs.","right":"She has long black hair."}],
    fills: [{"text":"I have ___ homework to do tonight.","answer":"a lot of","options":["a lot of","many","a few"]},{"text":"We read ___ news every day.","answer":"a lot of","options":["a lot of","many","a few"]},{"text":"He packed ___ luggage for the weekend.","answer":"a lot of","options":["a lot of","many","a few"]}],
  },
  "possessive-s": {
    pairs: [{"wrong":"This is my sister bag.","right":"This is my sister's bag."},{"wrong":"She loves reading her brother novel.","right":"She loves reading her brother's novel."},{"wrong":"My mother car is red.","right":"My mother's car is red."},{"wrong":"We visited our aunt house yesterday.","right":"We visited our aunt's house yesterday."}],
    fills: [{"text":"They borrowed ___ neighbour's ladder.","answer":"our","options":["our","our's","ours"]},{"text":"Is this ___ teacher's pen?","answer":"your","options":["your","yours","your's"]},{"text":"This is my ___ bag.","answer":"friend's","options":["friend's","friend","friend is"]}],
  },
  "this-these": {
    pairs: [{"wrong":"This books are on the table.","right":"These books are on the table."},{"wrong":"That apples look tasty today.","right":"Those apples look tasty today."},{"wrong":"These friend is coming over.","right":"This friend is coming over."},{"wrong":"This cookies smell delicious.","right":"These cookies smell delicious."}],
    fills: [{"text":"___ cat is sleeping on the sofa.","answer":"This","options":["Those","These","This"]},{"text":"___ cookies are fresh from the oven.","answer":"These","options":["These","This","That"]},{"text":"___ bottle of juice is on the table.","answer":"This","options":["This","These","Those"]}],
  },
  "at-home": {
    pairs: [{"wrong":"We are in home now.","right":"We are at home now."},{"wrong":"He is in home right now.","right":"He is at home right now."},{"wrong":"I left my bag in home yesterday.","right":"I left my bag at home yesterday."},{"wrong":"We are playing games in home today.","right":"We are playing games at home today."}],
    fills: [{"text":"I will meet you ___ home after dinner.","answer":"at","options":["at","in","on"]},{"text":"We will eat dinner ___ home tonight.","answer":"at","options":["at","in","on"]},{"text":"I left my books ___ home today.","answer":"at","options":["at","in","on"]}],
  },
  "on-foot": {
    pairs: [{"wrong":"We go to school by walk.","right":"We go to school on foot."},{"wrong":"We travel on bus to the beach.","right":"We travel by bus to the beach."},{"wrong":"She goes to the shop on bus.","right":"She goes to the shop by bus."}],
    fills: [{"text":"They came home ___ bus after the match.","answer":"by","options":["by","on","with"]},{"text":"We went to the park ___ bus because it was far.","answer":"by","options":["by","on","with"]},{"text":"The school is near, so we go ___ foot.","answer":"on","options":["on","by","with"]}],
  },
  "lets-base": {
    pairs: [{"wrong":"Let's to eat dinner together.","right":"Let's eat dinner together."},{"wrong":"Let's to watch a movie tonight.","right":"Let's watch a movie tonight."},{"wrong":"Let's to play cricket after school.","right":"Let's play cricket after school."},{"wrong":"Let's to study for the test tomorrow.","right":"Let's study for the test tomorrow."}],
    fills: [{"text":"Let's ___ our bikes after school.","answer":"ride","options":["ride","to ride","riding"]},{"text":"Let's ___ a picnic in the park tomorrow.","answer":"have","options":["have","to have","having"]},{"text":"Let's ___ some fresh fruit after dinner.","answer":"eat","options":["eat","to eat","eating"]}],
  },
  "this-morning": {
    pairs: [{"wrong":"Today morning I ate roti.","right":"This morning I ate roti."},{"wrong":"Today evening we watched a movie.","right":"This evening we watched a movie."},{"wrong":"Today afternoon I played cricket.","right":"This afternoon I played cricket."},{"wrong":"Today morning she studied maths.","right":"This morning she studied maths."}],
    fills: [{"text":"___ morning I had idli for breakfast.","answer":"This","options":["This","Today","Today's"]},{"text":"We are going out ___ evening.","answer":"this","options":["this","today","today's"]}],
  },
  "last-night": {
    pairs: [{"wrong":"Yesterday night we ate pizza after school.","right":"Last night we ate pizza after school."},{"wrong":"Yesterday night my brother played cricket in the garden.","right":"Last night my brother played cricket in the garden."},{"wrong":"Yesterday night I finished my homework early.","right":"Last night I finished my homework early."},{"wrong":"Yesterday night the family watched a comedy together.","right":"Last night the family watched a comedy together."}],
    fills: [{"text":"___ the family played cards after dinner.","answer":"Last night","options":["Last night","Yesterday night","Tomorrow night"]},{"text":"___ the neighbours invited us for tea.","answer":"Last night","options":["Last night","Yesterday night","Next week"]}],
  },
  "ago-before": {
    pairs: [{"wrong":"He bought a bike two days before.","right":"He bought a bike two days ago."},{"wrong":"They moved to the new house five years before.","right":"They moved to the new house five years ago."},{"wrong":"We celebrated the festival three months before.","right":"We celebrated the festival three months ago."}],
    fills: [{"text":"I met him two years ___.","answer":"ago","options":["ago","before","past"]},{"text":"We moved here three months ___.","answer":"ago","options":["ago","before","since"]}],
  },
  "say-age": {
    pairs: [{"wrong":"He have fifteen years old.","right":"He is fifteen years old."},{"wrong":"I am twenty five years.","right":"I am twenty-five years old."},{"wrong":"My brother have thirty years.","right":"My brother is thirty years old."},{"wrong":"She has twelve years.","right":"She is twelve years old."}],
    fills: [{"text":"My cousin ___ twenty years old.","answer":"is","options":["is","are","am"]},{"text":"The twins ___ twelve years old.","answer":"are","options":["are","is","am"]},{"text":"I ___ sixteen years old.","answer":"am","options":["am","is","are"]}],
  },
  "like-ing": {
    pairs: [{"wrong":"She loves watch movies on weekends.","right":"She loves watching movies on weekends."},{"wrong":"I love read novels before bed.","right":"I love reading novels before bed."},{"wrong":"They like swim in the pool during holidays.","right":"They like swimming in the pool during holidays."},{"wrong":"My brother hates clean his room on Saturdays.","right":"My brother hates cleaning his room on Saturdays."}],
    fills: [{"text":"She enjoys ___ music in the evening.","answer":"listening to","options":["listening to","listen","to listen"]},{"text":"He enjoys ___ books during holidays.","answer":"reading","options":["reading","to read","read"]}],
  },
  "bored-boring": {
    pairs: [{"wrong":"She felt boring during the game.","right":"She felt bored during the game."},{"wrong":"He was boring after the long walk.","right":"He was bored after the long walk."},{"wrong":"They felt boring because of the rain.","right":"They felt bored because of the rain."},{"wrong":"This lesson is very bored.","right":"This lesson is very boring."}],
    fills: [{"text":"The movie was ___ for the whole class.","answer":"boring","options":["bored","boring","bore"]},{"text":"She felt ___ after waiting for an hour.","answer":"bored","options":["bored","boring","bore"]},{"text":"The teacher found the lesson ___ .","answer":"boring","options":["bored","boring","bore"]}],
  },
  "superlative-double": {
    pairs: [{"wrong":"He is the most tallest boy in my class.","right":"He is the tallest boy in my class."},{"wrong":"She bought the most newest dress yesterday.","right":"She bought the newest dress yesterday."},{"wrong":"This is the most biggest cake I have ever seen.","right":"This is the biggest cake I have ever seen."},{"wrong":"It was the most fastest train to the town.","right":"It was the fastest train to the town."}],
    fills: [{"text":"The ___ mountain we climbed was beautiful.","answer":"tallest","options":["tallest","most tallest","most tall"]},{"text":"She wore the ___ dress to the party.","answer":"most beautiful","options":["most beautiful","most most beautiful","most beautifuller"]},{"text":"That was the ___ book I have ever read.","answer":"best","options":["best","most best","most better"]}],
  },
  "as-as": {
    pairs: [{"wrong":"The tree looks tall as the house.","right":"The tree looks as tall as the house."},{"wrong":"She is tall as her sister.","right":"She is as tall as her sister."},{"wrong":"Our dog is tall as the neighbour's cat.","right":"Our dog is as tall as the neighbour's cat."},{"wrong":"He is tall as his father was.","right":"He is as tall as his father was."}],
    fills: [{"text":"My friend is ___ tall as his brother.","answer":"as","options":["as","very","too"]},{"text":"The statue stands ___ tall as the tree.","answer":"as","options":["as","almost","nearly"]},{"text":"This bag is as heavy ___ that one.","answer":"as","options":["as","than","like"]}],
  },
  "so-such": {
    pairs: [{"wrong":"He is so kind boy.","right":"He is such a kind boy."},{"wrong":"It was so bright day.","right":"It was such a bright day."},{"wrong":"She has so beautiful smile.","right":"She has such a beautiful smile."},{"wrong":"We had so tasty dinner.","right":"We had such a tasty dinner."}],
    fills: [{"text":"The movie was ___ exciting that we stayed up late.","answer":"so","options":["so","such","quite"]},{"text":"It was ___ a lovely day.","answer":"such","options":["such","so","very"]}],
  },
  "although-but": {
    pairs: [{"wrong":"Although it was cold, but we played cricket.","right":"Although it was cold, we played cricket."},{"wrong":"Although the bus was late, but we arrived on time.","right":"Although the bus was late, we arrived on time."},{"wrong":"Although the food was spicy, but I liked it.","right":"Although the food was spicy, I liked it."},{"wrong":"Although it was Sunday, but the market was closed.","right":"Although it was Sunday, the market was closed."}],
    fills: [{"text":"Although it was raining, ___ went out.","answer":"we","options":["we","but we","so we"]},{"text":"Although she was tired, ___ finished her homework.","answer":"she","options":["she","but she","so she"]}],
  },
  "because-so": {
    pairs: [{"wrong":"Because it rained, so we stayed inside.","right":"Because it rained, we stayed inside."},{"wrong":"Because she was hungry, so she ate quickly.","right":"Because she was hungry, she ate quickly."},{"wrong":"Because the bus was late, so I missed class.","right":"Because the bus was late, I missed class."},{"wrong":"Because the cake burnt, so we threw it away.","right":"Because the cake burnt, we threw it away."}],
    fills: [{"text":"Because it was hot, ___ stayed inside.","answer":"we","options":["we","so we","but we"]},{"text":"Because he was late, ___ missed the bus.","answer":"he","options":["he","so he","and so he"]}],
  },
  "despite-of": {
    pairs: [{"wrong":"Despite of the traffic, we arrived early.","right":"Despite the traffic, we arrived early."},{"wrong":"Despite of his advice, I tried it.","right":"Despite his advice, I tried it."},{"wrong":"Despite of the bright lights, I slept well.","right":"Despite the bright lights, I slept well."},{"wrong":"Despite of the long walk, we were not tired.","right":"Despite the long walk, we were not tired."}],
    fills: [{"text":"___ the rain, we went to the market.","answer":"Despite","options":["Despite of","In spite","Despite"]},{"text":"___ the noise, she finished her homework.","answer":"In spite of","options":["In spite","Despite of","In spite of"]},{"text":"___ his warning, they entered the dark house.","answer":"Despite","options":["Despite of","In spite","Despite"]}],
  },
  "reach-to": {
    pairs: [{"wrong":"She entered to the house quietly.","right":"She entered the house quietly."},{"wrong":"They reached to the bus stop early.","right":"They reached the bus stop early."},{"wrong":"He attended to the lecture yesterday.","right":"He attended the lecture yesterday."},{"wrong":"We reached to the market before noon.","right":"We reached the market before noon."}],
    fills: [{"text":"She ___ the park after school.","answer":"reached","options":["reached","reached to","reached at"]},{"text":"They ___ the cinema at 7 pm.","answer":"entered","options":["entered","entered to","entered at"]},{"text":"He ___ the maths lesson yesterday.","answer":"attended","options":["attended","attended to","attended at"]}],
  },
  "request-for": {
    pairs: [{"wrong":"I requested for extra help.","right":"I requested extra help."},{"wrong":"We demanded for a later bus.","right":"We demanded a later bus."},{"wrong":"He requested for a seat near the window.","right":"He requested a seat near the window."},{"wrong":"They ordered for two tickets.","right":"They ordered two tickets."}],
    fills: [{"text":"She ___ extra napkins.","answer":"requested","options":["requested","requested for","ordered for"]},{"text":"We ___ a table by the window.","answer":"ordered","options":["ordered","ordered for","demanded for"]},{"text":"He ___ a longer break.","answer":"demanded","options":["demanded","demanded for","requested for"]}],
  },
  "listen-to": {
    pairs: [{"wrong":"We will listen the teacher.","right":"We will listen to the teacher."},{"wrong":"He likes to listen podcasts.","right":"He likes to listen to podcasts."},{"wrong":"Kids should listen music quietly.","right":"Kids should listen to music quietly."},{"wrong":"Can you listen my story?","right":"Can you listen to my story?"}],
    fills: [{"text":"I like to listen ___ old songs.","answer":"to","options":["to","at","for"]},{"text":"Please listen ___ me carefully.","answer":"to","options":["to","at","on"]}],
  },
  "good-at": {
    pairs: [{"wrong":"He is good in cricket.","right":"He is good at cricket."},{"wrong":"She is interested on music.","right":"She is interested in music."},{"wrong":"They are afraid from spiders.","right":"They are afraid of spiders."},{"wrong":"I am proud about my marks.","right":"I am proud of my marks."}],
    fills: [{"text":"He is ___ at swimming.","answer":"good","options":["good","interested","afraid"]},{"text":"She is ___ in painting.","answer":"interested","options":["interested","proud","bad"]},{"text":"They are ___ of heights.","answer":"afraid","options":["afraid","good","proud"]}],
  },
  "enjoy-ing": {
    pairs: [{"wrong":"I enjoy to play cricket on weekends.","right":"I enjoy playing cricket on weekends."},{"wrong":"She finishes to write her homework early.","right":"She finishes writing her homework early."},{"wrong":"We avoid to eat sweets after dinner.","right":"We avoid eating sweets after dinner."},{"wrong":"They enjoy to watch movies together.","right":"They enjoy watching movies together."}],
    fills: [{"text":"He finishes ___ his homework before dinner.","answer":"doing","options":["doing","to do","do"]},{"text":"We avoid ___ sugary snacks after school.","answer":"eating","options":["eating","to eat","eat"]},{"text":"They enjoy ___ together on weekends.","answer":"playing","options":["playing","to play","play"]}],
  },
  "make-do": {
    pairs: [{"wrong":"I did a noise in the hallway.","right":"I made a noise in the hallway."},{"wrong":"She did a decision about the trip.","right":"She made a decision about the trip."},{"wrong":"We made our homework yesterday.","right":"We did our homework yesterday."},{"wrong":"He made an exercise after school.","right":"He did an exercise after school."}],
    fills: [{"text":"She ___ a decision about the movie.","answer":"made","options":["made","did","does"]},{"text":"We ___ a noise during the test.","answer":"made","options":["made","did","do"]},{"text":"He ___ his best in the race.","answer":"did","options":["did","made","make"]}],
  },
  "used-to": {
    pairs: [{"wrong":"She use to walk to school early.","right":"She used to walk to school early."},{"wrong":"We use to eat mangoes in summer.","right":"We used to eat mangoes in summer."},{"wrong":"He use to play cricket after classes.","right":"He used to play cricket after classes."},{"wrong":"My brother use to stay at my house.","right":"My brother used to stay at my house."}],
    fills: [{"text":"She ___ ride her bike to the park.","answer":"used to","options":["used to","use to","used"]},{"text":"We ___ visit the library every Saturday.","answer":"used to","options":["used to","use to","use"]},{"text":"He ___ watch cartoons after dinner.","answer":"used to","options":["used to","use to","used"]}],
  },
  "was-doing-when": {
    pairs: [{"wrong":"When the bell rang, we are eating lunch.","right":"When the bell rang, we were eating lunch."},{"wrong":"I am watching TV when the lights went out.","right":"I was watching TV when the lights went out."},{"wrong":"She is sleeping when I called her.","right":"She was sleeping when I called her."},{"wrong":"They are playing outside when it started to rain.","right":"They were playing outside when it started to rain."}],
    fills: [{"text":"She ___ cooking dinner when the doorbell rang.","answer":"was","options":["was","is","am"]},{"text":"I ___ reading a comic when the lights went out.","answer":"was","options":["was","are","am"]},{"text":"They ___ playing cards when the power flickered.","answer":"were","options":["were","is","am"]}],
  },
  "enough-position": {
    pairs: [{"wrong":"My brother is not enough strong for the game.","right":"My brother is not strong enough for the game."},{"wrong":"The cake is not enough sweet for me.","right":"The cake is not sweet enough for me."},{"wrong":"The room is not enough big for guests.","right":"The room is not big enough for guests."}],
    fills: [{"text":"He is not ___ to drive.","answer":"old enough","options":["old enough","enough old","enough older"]},{"text":"This bag is ___ for all my books.","answer":"big enough","options":["big enough","enough big","bigger enough"]}],
  },
  "yet-already": {
    pairs: [{"wrong":"She didn't eat breakfast yet.","right":"She hasn't eaten breakfast yet."},{"wrong":"He didn't come home yet.","right":"He hasn't come home yet."},{"wrong":"They didn't start the game yet.","right":"They haven't started the game yet."}],
    fills: [{"text":"I ___ finished my homework yet.","answer":"haven't","options":["haven't","didn't","wasn't"]},{"text":"We ___ visited the museum already.","answer":"have","options":["have","did","was"]},{"text":"They ___ started their trip yet.","answer":"haven't","options":["haven't","didn't","wasn't"]}],
  },
  "have-you-ever": {
    pairs: [{"wrong":"Did you ever eat sushi?","right":"Have you ever eaten sushi?"},{"wrong":"Did you ever ride a horse?","right":"Have you ever ridden a horse?"},{"wrong":"Did you ever visit Delhi?","right":"Have you ever visited Delhi?"}],
    fills: [{"text":"___ you ever tried Indian street food?","answer":"Have","options":["Did","Has","Have"]},{"text":"___ you ever visited a museum in your city?","answer":"Have","options":["Did","Has","Have"]},{"text":"___ you ever missed the school bus?","answer":"Have","options":["Did","Has","Have"]}],
  },
  "been-gone": {
    pairs: [{"wrong":"They have gone to their grandparents' house and returned.","right":"They have been to their grandparents' house and returned."},{"wrong":"I have gone to Jaipur three times.","right":"I have been to Jaipur three times."},{"wrong":"We have gone to that park many times.","right":"We have been to that park many times."}],
    fills: [{"text":"I have ___ to Kerala twice.","answer":"been","options":["been","gone","went"]},{"text":"We have ___ to that museum before.","answer":"been","options":["been","gone","go"]}],
  },
  "take-exam": {
    pairs: [{"wrong":"I am giving a quiz in class.","right":"I am taking a quiz in class."},{"wrong":"She is giving the science exam tomorrow.","right":"She is taking the science exam tomorrow."},{"wrong":"He gave his English exam yesterday.","right":"He took his English exam yesterday."}],
    fills: [{"text":"I am ___ my science exam tomorrow.","answer":"taking","options":["taking","giving","making"]},{"text":"She ___ her maths test last week.","answer":"took","options":["took","gave","made"]}],
  },
  "by-heart": {
    pairs: [{"wrong":"He by-hearted the recipe yesterday.","right":"He learned the recipe by heart yesterday."},{"wrong":"We by-hearted the verses for the play.","right":"We learned the verses by heart for the play."},{"wrong":"She by-hearted every line of the dialogue.","right":"She learned every line of the dialogue by heart."},{"wrong":"They by-hearted the map before the trip.","right":"They learned the map by heart before the trip."}],
    fills: [{"text":"She learned the poem ___.","answer":"by heart","options":["by heart","by-hearted","by hearted"]},{"text":"He knows the whole song ___.","answer":"by heart","options":["by heart","by-hearted","by hearting"]}],
  },
  "mug-up": {
    pairs: [{"wrong":"I need to mug up the recipe tonight.","right":"I need to memorise the recipe tonight."},{"wrong":"She will mug up the poem for the recital.","right":"She will memorise the poem for the recital."},{"wrong":"We must mug up the bus schedule before travelling.","right":"We must memorise the bus schedule before travelling."},{"wrong":"He tried to mug up the rules of cricket yesterday.","right":"He tried to memorise the rules of cricket yesterday."}],
    fills: [{"text":"Please ___ the directions to the museum.","answer":"memorise","options":["memorise","mug up","cram"]},{"text":"We should ___ the school timetable for next week.","answer":"memorise","options":["memorise","mug up","study hard"]}],
  },
  "suggest-that": {
    pairs: [{"wrong":"She suggested me to join the club.","right":"She suggested that I join the club."},{"wrong":"My brother suggested us to try the new recipe.","right":"My brother suggested that we try the new recipe."},{"wrong":"They suggested her to bring snacks.","right":"They suggested that she bring snacks."},{"wrong":"He suggested you to call your mother.","right":"He suggested that you call your mother."}],
    fills: [{"text":"She suggested ___ join the club.","answer":"that I","options":["that I","me to","him to"]},{"text":"My brother suggested ___ try the new recipe.","answer":"that we","options":["that we","us to","them to"]},{"text":"They suggested ___ bring snacks.","answer":"that she","options":["that she","her to","him to"]}],
  },
  "each-every": {
    pairs: [{"wrong":"Each and every friends are laughing.","right":"Each and every friend is laughing."},{"wrong":"Each and every teachers need chalk.","right":"Each and every teacher needs chalk."},{"wrong":"Each and every books are on the shelf.","right":"Each and every book is on the shelf."},{"wrong":"Each and every cats chase mice.","right":"Each and every cat chases mice."}],
    fills: [{"text":"Each and every ___ loves the weekend.","answer":"friend","options":["friend","friends","friendship"]},{"text":"Every ___ has a name tag.","answer":"student","options":["student","students","student are"]}],
  },
  "put-up": {
    pairs: [{"wrong":"Where do you put up in Chennai?","right":"Where do you live in Chennai?"},{"wrong":"Where are you putting up these days?","right":"Where are you staying these days?"},{"wrong":"My uncle puts up near the temple.","right":"My uncle lives near the temple."}],
    fills: [{"text":"Where ___ you living last summer?","answer":"were","options":["did","was","were"]},{"text":"___ do you live, in a house or flat?","answer":"Where","options":["When","Who","Where"]},{"text":"Where ___ you staying tonight?","answer":"are","options":["is","are","was"]},{"text":"Where do you ___?","answer":"live","options":["live","put up","putting up"]}],
  },
  "reported-would": {
    pairs: [{"wrong":"She told me she will come tomorrow.","right":"She told me she would come tomorrow."},{"wrong":"They said they will join us for dinner.","right":"They said they would join us for dinner."},{"wrong":"The teacher announced he will give extra credit.","right":"The teacher announced he would give extra credit."},{"wrong":"She warned that the bus will arrive late.","right":"She warned that the bus would arrive late."}],
    fills: [{"text":"They promised they ___ finish the game soon.","answer":"would","options":["would","will","can"]},{"text":"He said he ___ call me later.","answer":"would","options":["would","will","shall"]}],
  },
  "reported-question": {
    pairs: [{"wrong":"He asked where do I study.","right":"He asked where I studied."},{"wrong":"She wondered why does it rain today.","right":"She wondered why it rained today."},{"wrong":"Tom asked what did you eat for lunch.","right":"Tom asked what you ate for lunch."},{"wrong":"Maya asked how many books does she have.","right":"Maya asked how many books she had."}],
    fills: [{"text":"She asked where ___ lived.","answer":"he","options":["he","does","did"]},{"text":"They asked what ___ ate for breakfast.","answer":"we","options":["we","do","did"]},{"text":"Ravi asked when ___ arrived.","answer":"the train","options":["the train","does","did"]}],
  },
  "extra-pronoun": {
    pairs: [{"wrong":"She has a cat which she loves it very much.","right":"She has a cat which she loves very much."},{"wrong":"He bought a bike which he rides it daily.","right":"He bought a bike which he rides daily."},{"wrong":"They watched a film that they liked it a lot.","right":"They watched a film that they liked a lot."},{"wrong":"She ate the cake that she baked it herself.","right":"She ate the cake that she baked herself."}],
    fills: [{"text":"I bought a shirt ___ fits me perfectly.","answer":"that","options":["that","who","whom"]},{"text":"We saw a movie ___ impressed us greatly.","answer":"that","options":["that","who","whom"]}],
  },
  "passive-built": {
    pairs: [{"wrong":"My house was build last year.","right":"My house was built last year."},{"wrong":"The garden was build by my brother.","right":"The garden was built by my brother."},{"wrong":"Our school library was build in 2005.","right":"Our school library was built in 2005."},{"wrong":"The playground was build after the holidays.","right":"The playground was built after the holidays."}],
    fills: [{"text":"The old well ___ in the village many years ago.","answer":"was built","options":["was built","was build","were built"]},{"text":"Our kitchen table ___ by my dad last summer.","answer":"was built","options":["was built","was build","is built"]},{"text":"The school bus shelter ___ in 2018.","answer":"was built","options":["was built","were built","was build"]}],
  },
  "passive-been": {
    pairs: [{"wrong":"My bike has stolen.","right":"My bike has been stolen."},{"wrong":"My phone has lost.","right":"My phone has been lost."},{"wrong":"The window has broken by the ball.","right":"The window has been broken by the ball."},{"wrong":"All the tickets have sold.","right":"All the tickets have been sold."}],
    fills: [{"text":"My cycle has ___ stolen.","answer":"been","options":["been","be","being"]},{"text":"The letter was ___ yesterday.","answer":"sent","options":["sent","send","sending"]}],
  },
  "who-which": {
    pairs: [{"wrong":"My sister which lives in Delhi visits often.","right":"My sister who lives in Delhi visits often."},{"wrong":"The teacher which taught us maths is kind.","right":"The teacher who taught us maths is kind."},{"wrong":"Our neighbour which likes gardening grows roses.","right":"Our neighbour who likes gardening grows roses."},{"wrong":"The girl which won the race is my friend.","right":"The girl who won the race is my friend."}],
    fills: [{"text":"The girl ___ sits beside me is kind.","answer":"who","options":["who","which","what"]},{"text":"The man ___ repaired our fan was quick.","answer":"who","options":["who","which","whom"]}],
  },
  "second-conditional": {
    pairs: [{"wrong":"If I was hungry, I will eat now.","right":"If I were hungry, I would eat now."},{"wrong":"If she was late, she will miss the bus.","right":"If she were late, she would miss the bus."},{"wrong":"If they was tired, they will rest soon.","right":"If they were tired, they would rest soon."},{"wrong":"If we was ready, we will start the game.","right":"If we were ready, we would start the game."}],
    fills: [{"text":"If they ___ late, they would apologise.","answer":"were","options":["was","were","are"]},{"text":"If we ___ hungry, we would eat together.","answer":"were","options":["was","were","be"]},{"text":"If I had wings, I ___ fly to school.","answer":"would","options":["would","will","am"]}],
  },
  "wish-past": {
    pairs: [{"wrong":"I wish I have a bike to ride.","right":"I wish I had a bike to ride."},{"wrong":"I wish I have more time on weekends.","right":"I wish I had more time on weekends."},{"wrong":"I wish I have a garden at home.","right":"I wish I had a garden at home."},{"wrong":"I wish I have a chance to travel abroad.","right":"I wish I had a chance to travel abroad."}],
    fills: [{"text":"I wish I ___ a pet rabbit.","answer":"had","options":["have","had","has"]},{"text":"We all wish we ___ a bigger garden.","answer":"had","options":["have","had","has"]},{"text":"He wishes he ___ a bicycle for school.","answer":"had","options":["have","had","has"]}],
  },
  "third-conditional": {
    pairs: [{"wrong":"If I ate breakfast, I would have felt stronger.","right":"If I had eaten breakfast, I would have felt stronger."},{"wrong":"If they saved money, they would have bought a bike.","right":"If they had saved money, they would have bought a bike."},{"wrong":"If she ate too much cake, she would have felt sick.","right":"If she had eaten too much cake, she would have felt sick."}],
    fills: [{"text":"If we ___ the tickets, we would have watched the play.","answer":"had bought","options":["had bought","bought","have bought"]},{"text":"If I ___ my homework, I would have understood the lesson.","answer":"had finished","options":["had finished","finished","have finished"]},{"text":"If you ___ the invitation, we would have celebrated together.","answer":"had accepted","options":["had accepted","accepted","have accepted"]}],
  },
  "had-better": {
    pairs: [{"wrong":"You had better to finish homework tonight.","right":"You had better finish homework tonight."},{"wrong":"She would rather to eat pizza today.","right":"She would rather eat pizza today."},{"wrong":"We had better to leave early for the bus.","right":"We had better leave early for the bus."},{"wrong":"He would rather to play cricket after school.","right":"He would rather play cricket after school."}],
    fills: [{"text":"You ___ better bring your notebook tomorrow.","answer":"had","options":["had","had to","had better"]},{"text":"She ___ rather stay at home today.","answer":"would","options":["would","would to","would rather"]},{"text":"We ___ better start the project early.","answer":"had","options":["had","had to","had better"]}],
  },
  "should-have": {
    pairs: [{"wrong":"She could have took the bus yesterday.","right":"She could have taken the bus yesterday."},{"wrong":"He should have wrote the letter before leaving.","right":"He should have written the letter before leaving."},{"wrong":"They could have drank all the juice yesterday.","right":"They could have drunk all the juice yesterday."},{"wrong":"She should have chose the red dress for the party.","right":"She should have chosen the red dress for the party."}],
    fills: [{"text":"You should have ___ me earlier.","answer":"told","options":["told","tell","telled"]},{"text":"We could have ___ the earlier bus.","answer":"taken","options":["taken","took","take"]},{"text":"I should have ___ to bed early.","answer":"gone","options":["gone","went","go"]}],
  },
  "hardly-not": {
    pairs: [{"wrong":"She hardly doesn't like mangoes.","right":"She hardly likes mangoes."},{"wrong":"I couldn't hardly understand the instructions.","right":"I could hardly understand the instructions."},{"wrong":"They hardly don't agree on the game.","right":"They hardly agree on the game."}],
    fills: [{"text":"He ___ hear the music from the next room.","answer":"can hardly","options":["can hardly","can't hardly","can not hardly"]},{"text":"We ___ find a seat on the crowded bus.","answer":"could hardly","options":["could hardly","couldn't hardly","could not hardly"]},{"text":"She ___ finish the puzzle before dinner.","answer":"could hardly","options":["could hardly","couldn't hardly","could not hardly"]}],
  },
  "revert-back": {
    pairs: [{"wrong":"Please revert back when you arrive home.","right":"Please reply when you arrive home."},{"wrong":"He will revert back tomorrow with the answer.","right":"He will reply tomorrow with the answer."},{"wrong":"They should revert back to the group chat.","right":"They should reply to the group chat."}],
    fills: [{"text":"When you finish the homework, ___ to the teacher.","answer":"reply","options":["reply","revert back","return back"]}],
  },
  "repeat-again": {
    pairs: [{"wrong":"We need to repeat the game again tomorrow.","right":"We need to repeat the game tomorrow."},{"wrong":"Please repeat the question again.","right":"Please repeat the question."},{"wrong":"Can you repeat your name again?","right":"Can you repeat your name?"}],
    fills: [{"text":"Could you ___ the last line, please?","answer":"repeat","options":["repeat","repeat again","again repeat"]}],
  },
  "cope-up": {
    pairs: [{"wrong":"She finds it hard to cope up with the homework.","right":"She finds it hard to cope with the homework."},{"wrong":"We couldn't cope up with the noise in the market.","right":"We couldn't cope with the noise in the market."},{"wrong":"He tried to cope up with the new schedule at college.","right":"He tried to cope with the new schedule at college."},{"wrong":"They need to cope up with the heat during the weekend trip.","right":"They need to cope with the heat during the weekend trip."}],
    fills: [{"text":"My brother learns to ___ the stress of exams.","answer":"cope with","options":["cope up with","cope with","cope to"]},{"text":"During the rainy season, we must ___ the slippery roads.","answer":"cope with","options":["cope up with","cope with","cope on"]},{"text":"She will ___ the loud music at the party.","answer":"cope with","options":["cope up with","cope with","cope for"]}],
  },
  "comprise-of": {
    pairs: [{"wrong":"My breakfast comprises of two eggs and toast.","right":"My breakfast consists of two eggs and toast."},{"wrong":"The garden comprises of many colourful flowers.","right":"The garden consists of many colourful flowers."},{"wrong":"The school bag comprises of books and a notebook.","right":"The school bag consists of books and a notebook."},{"wrong":"The class comprises of thirty students.","right":"The class consists of thirty students."}],
    fills: [{"text":"The snack box ___ chips, nuts and fruit.","answer":"consists of","options":["consists of","comprises of","comprise of"]},{"text":"His hobby ___ drawing and painting.","answer":"consists of","options":["consists of","comprises of","comprise of"]},{"text":"The recipe ___ rice, spices and vegetables.","answer":"consists of","options":["consists of","comprises of","comprise of"]}],
  },
  "emphasize-on": {
    pairs: [{"wrong":"She emphasized on finishing homework early.","right":"She emphasized finishing homework early."},{"wrong":"We stress on eating healthy meals.","right":"We stress eating healthy meals."},{"wrong":"He emphasized on joining the cricket team.","right":"He emphasized joining the cricket team."},{"wrong":"The teacher emphasized on practising spelling.","right":"The teacher emphasized practising spelling."}],
    fills: [{"text":"We ___ drinking water after sports.","answer":"stress","options":["stress","stress on","stressed on"]},{"text":"He ___ attending the music class regularly.","answer":"emphasized","options":["emphasized","emphasized on","emphasised on"]}],
  },
  "prefer-than": {
    pairs: [{"wrong":"I prefer tea than coffee.","right":"I prefer tea to coffee."},{"wrong":"She prefers pizza than pasta.","right":"She prefers pizza to pasta."},{"wrong":"We prefer walking than cycling.","right":"We prefer walking to cycling."},{"wrong":"He prefers reading than watching TV.","right":"He prefers reading to watching TV."}],
    fills: [{"text":"She prefers reading ___ writing.","answer":"to","options":["to","than","for"]},{"text":"He prefers pizza ___ pasta for dinner.","answer":"to","options":["to","than","instead"]}],
  },
  "according-to-me": {
    pairs: [{"wrong":"According to me, this book is very good.","right":"In my opinion, this book is very good."},{"wrong":"According to me, summer is the best season.","right":"I think summer is the best season."},{"wrong":"According to me, we should leave early.","right":"I think we should leave early."}],
    fills: [{"text":"___, cricket is more fun than football.","answer":"In my opinion","options":["In my opinion","According to me","As per me"]},{"text":"___ this is the best shop in town.","answer":"I think","options":["I think","According to me","As per me"]}],
  },
  "unless-not": {
    pairs: [{"wrong":"Unless you don't eat breakfast, you'll be hungry.","right":"Unless you eat breakfast, you'll be hungry."},{"wrong":"Unless she doesn't bring her book, she will miss the lesson.","right":"Unless she brings her book, she will miss the lesson."},{"wrong":"Unless we don't water the plants, they will wilt.","right":"Unless we water the plants, they will wilt."},{"wrong":"Unless he doesn't lock the door, the cat will escape.","right":"Unless he locks the door, the cat will escape."}],
    fills: [{"text":"Unless ___ study, you will fail the test.","answer":"you","options":["you","you don't","you not"]},{"text":"Unless ___ wear a coat, you will catch a cold.","answer":"you","options":["you","you don't","you not"]},{"text":"Unless ___ finish the puzzle, we cannot start the game.","answer":"we","options":["we","we don't","we not"]}],
  },
};
