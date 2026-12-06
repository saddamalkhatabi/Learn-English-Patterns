const stimuli = {
 'pre-a1': ['Room 17 · Water here', 'Room 12 · Books here'],
 a1: ['Library hours: Friday 10:00–12:00, Saturday 14:00–17:00. The library is next to the park.',
  'Partner card: You can come on Saturday. You have a library card but want to borrow a pen.'],
 a2: ['Train: 11:00, $8. Bus: 10:10, $5. The group missed the bus.',
  'Partner card: The train now leaves at 11:40. One passenger cannot spend more than $6.'],
 'b1-1': ['Your notes: Bus left 8:10; you arrived 8:15; a gray bag with a green tag was missing after your taxi ride.',
  'Desk card: Someone handed in a gray bag with a blue tag. It contains a folded map and a charger.'],
 'b1-2': ['Organizer: “The main hall is closed. We can use Room 4 upstairs from 5:30.”',
  'Caretaker: “The lift sometimes stops. The ground-floor room may be free after six; call to check.”'],
 'b2-1': ['Survey: 24 of 30 respondents prefer an evening class. Current register: 12 of 20 learners attended the last evening session.',
  'Venue notice: Security can keep the building open for one extra hour on Wednesdays only.'],
 'b2-2': ['Headline: New bus service doubles access across town.',
  'Operator logs: 40 rides in the old trial and 80 in the new trial. Both were one day long. The new trial ran during a festival.',
  'Interview: “I took both trips on the new bus, but the stop is still too far for my neighbor.”',
  'Correction to reveal after the first response: The old trial counted 60 rides.'],
 'c1-1': ['Survey of registered applicants: 70% rated the new booking system easier.',
  'Visitor interviews: Four of six people at the front desk said they could not finish registration on a phone.',
  'Follow-up to reveal later: All six visitors used the same older phone model at the desk kiosk.'],
 'c1-2': ['Director: “We moved rehearsal to Thursday so everyone could take part.”',
  'Musician: “The move helps some players, but my last bus leaves before the rehearsal ends.”',
  'Venue: We can keep Tuesday once a month. No cost changes are possible this term.'],
 'c2-1': ['Inventory, 1932: “On display in the entrance gallery by May.”',
  'Memoir, written in 1961: “The family brought it to the museum in late summer 1931, just before the floods.”',
  'New donor letter to reveal later: “We sent it for safe storage in 1930. It did not enter the collection then.”'],
 'c2-2': ['Interview: “The second room lets us work quietly, but the last bus leaves before the group ends.”',
  'Register: 48 visits across 12 sessions before the change; 72 visits across 12 scheduled sessions afterward.',
  'Policy: Keep the second room if the association can offer one early session each week without reducing capacity.',
  'Correction for the second round: Four scheduled sessions were canceled after the change. The visit totals stand.']
};
const capstones = {
 'pre-a1': {
  en: 'A visitor at a community center', ar: 'زائر في مركز مجتمعي',
  tasks: ['Read the sign: Room 17 · Water here. Point to the number and the drink.',
   'Ask where a room is. Thank the person. Tell a partner the room number.',
   'Make a name card with an invented name. Say one thing you can do.'],
  transfer: 'Another visitor is looking for Room 12. Point to the new number and say it aloud.',
  model: 'Hello. My name is Salma. Where is Room 17? … Thank you. Room 17 is here.'
 },
 a1: {
  en: 'Set up a library visit', ar: 'تنظيم زيارة إلى المكتبة',
  tasks: ['Read a sign with two opening times. Ask which time suits your partner.',
   'Agree on a time. Give one direction and ask the other person to check it.',
   'Write a short message with the time, place and one thing to bring.'],
  transfer: 'The library is closed. Meet at a different place and send a new message.',
  model: 'Can we meet at the library at ten? Bring your card. The library is next to the park.'
 },
 a2: {
  en: 'Reschedule a class trip', ar: 'إعادة ترتيب رحلة دراسية',
  tasks: ['Compare two routes and prices. Explain what happened to the first booking.',
   'Listen to a partner give a change in departure time. Pass it on to the group.',
   'Write a short update with a reason and a backup plan.'],
  transfer: 'The cheaper option fills up. Your partner has a different budget. Explain the remaining choices.',
  model: 'We missed the first bus, so we’re taking the train at 11. If it fills up, we’ll go tomorrow.'
 },
 'b1-1': {
  en: 'A lost item after a late arrival', ar: 'غرض مفقود بعد وصول متأخر',
  tasks: ['Use a partner’s account to put three events in order.',
   'Give the desk attendant enough detail to identify the item. Ask one indirect question.',
   'Write a short message for an absent friend explaining what happened and what to do next.'],
  transfer: 'The desk has found a similar item. Ask for details to establish whether it is yours.',
  model: 'By the time I got to the station, the bus had left. Could you tell me where lost items are kept?'
 },
 'b1-2': {
  en: 'A room change nobody expected', ar: 'تغيير مفاجئ في قاعة اللقاء',
  tasks: ['Share what two people reported and say what remains uncertain.',
   'Discuss a backup arrangement with one realistic condition and obtain agreement.',
   'Write an announcement that preserves confirmed details and gives one clear instruction.'],
  transfer: 'One attendee uses a wheelchair and the new room is upstairs. Negotiate another solution.',
  model: 'The organizer said the hall was closed. If we can use the ground-floor room, we’ll move the session there.'
 },
 'b2-1': {
  en: 'Extend access to an evening workshop', ar: 'توسيع فرص حضور ورشة مسائية',
  tasks: ['Compare a survey of preferences and a record of attendance. Attribute both findings.',
   'Negotiate the terms of a trial. Explain an alternative outcome and defend one safeguard.',
   'Brief someone who missed the discussion. Preserve the evidence limits and the next action.'],
  transfer: 'A venue closure makes the trial impractical. Adapt the plan without losing its goal.',
  model: 'Had the later bus run, attendance might have been higher. The survey alone cannot tell us how many would return.'
 },
 'b2-2': {
  en: 'Check a headline about a transport pilot', ar: 'التحقق من عنوان إخباري عن تجربة للنقل',
  tasks: ['Compare the headline and two short records. Point out the evidence for each interpretation.',
   'Present a qualified recommendation and respond to one objection.',
   'Adapt your finding for a short public notice and a longer internal message.'],
  transfer: 'The baseline figure gets corrected. Revise your recommendation and name which part still stands.',
  model: 'Although more trips were recorded, the records do not show whether more residents had access.'
 },
 'c1-1': {
  en: 'Brief a community jury on two conflicting sources', ar: 'إحاطة لجنة مجتمعية بمصدرين متعارضين',
  tasks: ['Reconcile differences in measures, purpose and audience. Identify what the sources leave open.',
   'Give an oral briefing, invite questions and repair one misunderstanding.',
   'Write a public summary that retains the limitation central to your recommendation.'],
  transfer: 'A third account challenges your strongest inference. Explain what changes in your judgment.',
  model: 'The two files support different conclusions because one measures attendance and the other measures perceived access.'
 },
 'c1-2': {
  en: 'Reframe a contentious rehearsal dispute', ar: 'إعادة صياغة خلاف حول مواعيد التدريب',
  tasks: ['Explain how each participant’s framing affects their reading of the same event.',
   'Facilitate a discussion and state an agreement with the conditions needed for it to hold.',
   'Write a neutral account for an absent participant, including the concern the group has yet to resolve.'],
  transfer: 'An excerpt circulates without context. Correct the impression without attributing motives.',
  model: 'What both sides agree on is the need for predictable access. They differ over who can guarantee it.'
 },
 'c2-1': {
  en: 'Revise a museum label and defend the revisions', ar: 'مراجعة بطاقة تعريف في متحف والدفاع عن التعديلات',
  tasks: ['Identify differences in voice, attribution and certainty in two accounts of an object.',
   'Write a concise label and a longer account for a specialist. Preserve consequential ambiguities.',
   'Defend a stylistic choice and revise it after a question that changes the assumed audience.'],
  transfer: 'A donor’s account contradicts the date on the label. Show how to retain both claims without falsely reconciling them.',
  model: 'The records establish when the piece was displayed. They leave its date of arrival open.'
 },
 'c2-2': {
  en: 'Produce a public account from mixed evidence', ar: 'إعداد رواية عامة تستند إلى أدلة متنوعة',
  tasks: ['Synthesize an interview, a numerical series and a policy statement. Preserve the provenance of each inference.',
   'Offer an oral defense that addresses dissent and separates the proposed mechanism from the observed association.',
   'Produce a decision brief and an accessible guide for a different community. Include a revision note.'],
  transfer: 'A correction changes a denominator but leaves the raw counts. Update both documents and identify the surviving claim.',
  model: 'The correction alters the rate comparison. The original count remains accurate, and neither figure identifies the cause.'
 }
};
const assessments = {
 'pre-a1': {
  listening: [
   ['Room fifteen.', '15', 'What room number do you hear?'],
   ['I’m from Egypt.', 'Egypt', 'Where is the speaker from?'],
   ['I’d like some tea, please.', 'tea', 'What drink does the speaker want?']
  ],
  reading: 'Name: Sami | Room: 13 | Drink: water',
  reading_questions: [['What is his name?', 'Sami'], ['What is his room number?', '13'], ['What drink is on the card?', 'water']],
  language: [['My name ___ Sara. (is / are)', 'is'], ['One bag, two ___. (book / books)', 'books'],
   ['Can you help me, ___? (please / book)', 'please']]
 },
 a1: {
  listening: [
   ['The library opens at nine on Friday.', 'nine', 'What time does the library open on Friday?'],
   ['I have two tickets. One is for my sister.', 'two', 'How many tickets does the speaker have?'],
   ['Can I have some orange juice, please?', 'orange juice', 'What does the speaker ask for?']
  ],
  reading: 'Huda works in a small shop next to the station. She starts at eight. On Friday she walks to work.',
  reading_questions: [['Where is the shop?', 'next to the station'], ['What time does she start?', 'eight'],
   ['How does she go to work on Friday?', 'on foot / she walks']],
  language: [['What time ___ you start? (do / are)', 'do'], ['There ___ two rooms. (is / are)', 'are'],
   ['This is ___ bag. (I / my)', 'my']]
 },
 a2: {
  listening: [
   ['The usual bus is late. Let’s take the train at ten past four.', '4:10', 'When is the train?'],
   ['I’ve booked a room, but I haven’t bought the tickets yet.', 'Buy the tickets. Also accept: purchase the tickets.', 'What does the speaker still need to do?'],
   ['I walked to the station because my bike had a flat tire.', 'the bike had a flat tire', 'Why did the speaker walk?']
  ],
  reading: 'Nabil booked a morning tour for Monday. The museum will close for repairs that day. His ticket is valid on Wednesday or Thursday.',
  reading_questions: [['When was the original tour?', 'Monday morning'], ['Why will the museum close?', 'for repairs'],
   ['Which two days can he use the same ticket?', 'Wednesday and Thursday']],
  language: [['We ___ to town yesterday. (went / go)', 'went'], ['I’ve lived here ___ May. (for / since)', 'since'],
   ['If the station ___ open, we’ll meet inside. (is / will be)', 'is']]
 }
};
const band = level => level === 'Pre-A1' ? 'foundation' : /^[AB]/.test(level) && !/B2/.test(level) ? 'developing' : 'independent';
function activities(lesson, level) {
 const b = band(level);
 return {
  recall: b === 'foundation'
   ? ['Close the book. Say one phrase from today and one from an earlier lesson.', 'أغلق الكتاب وقل عبارة من اليوم وأخرى من درس سابق.']
   : ['Close the book. Give one example from memory. Change a detail, then explain or show what changed in the meaning.',
    'أغلق الكتاب. استرجع مثالاً، ثم غيّر تفصيلاً وبيّن ما تغيّر في معناه.'],
  group: b === 'foundation'
   ? ['Work in threes. One person says a short phrase from the partner task, one replies, and one shows or repeats what they understood. Swap roles.',
    'اعملوا في مجموعات من ثلاثة. يقول الأول عبارة من مهمة الشريك، ويردّ الثاني، ويشير الثالث إلى ما فهمه أو يكرره. بدّلوا الأدوار.']
   : ['Work in threes. Start with the partner task. The third learner missed the exchange. Relay the important information and invite one follow-up question. Rotate.',
    'ابدؤوا بمهمة الشريك. انقلوا أهم معلومة إلى زميل ثالث لم يسمع الحوار، واطلبوا منه سؤال متابعة. بدّلوا الأدوار.'],
  transfer: b === 'independent'
   ? ['In a fresh version of the partner task, your audience has a different priority. Produce a revised response for that audience, and say which detail or qualification you had to preserve.',
    'في نسخة جديدة من مهمة الشريك، للجمهور أولوية مختلفة. عدّل ردّك واذكر التفصيل أو القيد الذي كان عليك الحفاظ عليه.']
   : ['Repeat the task with a new person, place or time supplied by your partner. Give your answer without the models.',
    'أعد المهمة بشخصية أو مكان أو وقت جديد يختاره شريكك. أجب من دون الرجوع إلى النماذج.'],
  fluency: b === 'foundation'
   ? ['Say the same message twice. The second time, look up and speak to your partner.', 'قل العبارة مرتين. في الثانية، انظر إلى شريكك وخاطبه.']
   : ['Repeat your message for another listener with one fewer cue. Ask what they understood.',
    'أعد الرسالة لمستمع آخر مع تلميح أقل، واسأله عمّا فهمه.']
 };
}
const rubric = [
 ['Task and meaning', 'المهمة والمعنى'],
 ['Control of the target language', 'استخدام اللغة المستهدفة'],
 ['Interaction or mediation', 'التفاعل أو الوساطة'],
 ['Independent response to the change', 'الاستجابة المستقلة للتغيير']
];
for (const [book, capstone] of Object.entries(capstones)) capstone.stimuli = stimuli[book];
module.exports = {capstones, assessments, activities, rubric};
