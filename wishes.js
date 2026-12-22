// 24 wishes. Icons are 48x48 line drawings, drawn in currentColor.
window.WISHES = [
  { n: 1, wish: "Buttons that look like buttons.",
    note: "Not a text link that is also a button that is also a mystery. If I have to hover to find out, it isn't a button. It's a riddle.",
    icon: '<rect x="6" y="15" width="36" height="18" rx="9"/><path d="M17 24h14"/>' },
  { n: 2, wish: "A back button that goes back.",
    note: "To the previous page. Not the homepage. Not a newsletter pop-up. Definitely not the void.",
    icon: '<circle cx="24" cy="24" r="16"/><path d="M31 24H18m6-7-7 7 7 7"/>' },
  { n: 3, wish: "Forms that remember my name.",
    note: "I typed it eleven seconds ago. The flow went a different way and we came back here but it's still me. I promise.",
    icon: '<rect x="9" y="7" width="30" height="34" rx="3"/><path d="M15 16h18M15 23h18M15 30h8"/><path d="m27 32 3.500 3.500 7-8"/>' },
  { n: 4, wish: "Error messages written by (and to) a human.",
    note: "“Something went wrong” is not a diagnosis. Neither is a #19873410 error code. Tell me what, tell me why, tell me what to do next. Extra points for no blame.",
    icon: '<path d="M24 6 44 40H4Z"/><path d="M24 18v11"/><circle cx="24" cy="34.500" r="1.300"/>' },
  { n: 5, wish: "Search that forgives my typo.",
    note: "I typed “sneekers” into a shoe shop. It said “0 results” and showed me a sad illustration. I wanted sneakers.",
    icon: '<circle cx="21" cy="21" r="12"/><path d="m30 30 11 11M16 21l4 4 7-8"/>' },
  { n: 6, wish: "A cookie banner with a real “No”.",
    note: "Same size, same colour, same single click. Consent shouldn't require a treasure map and three toggles in a trench coat.",
    icon: '<path d="M24 7a17 17 0 1 0 17 17 7 7 0 0 1-8.500-8.500A7 7 0 0 1 24 7z"/><circle cx="18" cy="22" r="1.600"/><circle cx="27" cy="31" r="1.600"/><circle cx="16" cy="31" r="1.200"/>' },
  { n: 7, wish: "Contrast I can actually read.",
    note: "Light grey on slightly lighter grey is a vibe, not a design decision.",
    icon: '<circle cx="24" cy="24" r="16"/><path d="M24 8v32"/><path d="M24 8a16 16 0 0 1 0 32z" fill="currentColor"/>' },
  { n: 8, wish: "Loading states that tell the truth.",
    note: "A spinner that spins for forty seconds is just a rumour. Show progress or at least be honest about the wait.",
    icon: '<rect x="5" y="19" width="38" height="10" rx="5"/><path d="M10 24h17" stroke-width="4"/><path d="M14 38h20" stroke-dasharray="1 4"/>' },
  { n: 9, wish: "Unsubscribe in one click.",
    note: "Not seven screens, a survey and a guilt trip. Let me leave with dignity. I might even come back.",
    icon: '<rect x="6" y="12" width="36" height="24" rx="3"/><path d="m7 14 17 13 17-13"/><path d="M10 42 38 6"/>' },
  { n: 10, wish: "Layouts that fit my thumb.",
    note: "Primary action: bottom, reachable. Not in the top corner of a phone the size of a small door.",
    icon: '<rect x="13" y="5" width="22" height="38" rx="4"/><path d="M20 38h8"/><path d="M5 34c6 5 13 4 19-3"/>' },
  { n: 11, wish: "Password rules shown before I break them.",
    note: "Eight characters, one capital, one symbol, one emoji and one blood oath. Please say so upfront.",
    icon: '<rect x="10" y="21" width="28" height="19" rx="3"/><path d="M16 21v-6a8 8 0 0 1 16 0v6"/><circle cx="24" cy="30" r="2.200"/>' },
  { n: 12, wish: "Empty states with a next step.",
    note: "A blank page is not a feature. Tell me what lives here and give me a lovely button to start.",
    icon: '<rect x="8" y="12" width="32" height="26" rx="3" stroke-dasharray="3 3"/><path d="M24 19v12M18 25h12"/>' },
  { n: 13, wish: "Checkout without a mandatory account.",
    note: "I came for one scented candle, not a lifelong relationship.",
    icon: '<path d="M5 9h6l4 21h21l4-15H13"/><circle cx="19" cy="38" r="2.600"/><circle cx="32" cy="38" r="2.600"/>' },
  { n: 14, wish: "A dark mode that was actually designed.",
    note: "Not just inverted. Inverted is a photo negative with a marketing budget.",
    icon: '<path d="M35 29A15 15 0 0 1 19 9a15 15 0 1 0 16 20z"/><path d="M35 7v7M31.500 10.500h7"/>' },
  { n: 15, wish: "Alt text that says what's in the picture.",
    note: "“IMG_4032.jpg” is not poetry. Screen reader users deserve the plot too.",
    icon: '<rect x="6" y="8" width="36" height="27" rx="3"/><path d="m6 30 11-9 8 7 6-5 11 8"/><circle cx="32" cy="16" r="2.800"/><path d="M14 41h20"/>' },
  { n: 16, wish: "Navigation labels that mean what they say.",
    note: "“Solutions”? Of what? “Resources”? For whom? Name it the way I'd name it.",
    icon: '<path d="M24 5v38"/><path d="M13 11h19l4 4.500-4 4.500H13z"/><path d="M35 25H16l-4 4.500 4 4.500h19z"/>' },
  { n: 17, wish: "A modal that can be closed.",
    note: "Visible ✕. Esc works. Clicking outside works. Pop-ups, like guests, should know when to leave.",
    icon: '<rect x="6" y="8" width="36" height="32" rx="3"/><path d="M6 16h36"/><path d="m21 22 10 10m0-10L21 32"/>' },
  { n: 18, wish: "Autosave that just works.",
    note: "Losing an hour of work to “Are you sure you want to leave?” Ho ho no.",
    icon: '<path d="M14 37a9 9 0 0 1-1-17.900 12 12 0 0 1 22.500 2.400A7.500 7.500 0 0 1 35 37z"/><path d="m19 28 4 4 7-8"/>' },
  { n: 19, wish: "A design system that stays consistent.",
    note: "Seven shades of “primary blue” and three kinds of “Save” is not a system. It's a mood board.",
    icon: '<rect x="7" y="7" width="14" height="14" rx="2"/><rect x="27" y="7" width="14" height="14" rx="2"/><rect x="7" y="27" width="14" height="14" rx="2"/><circle cx="34" cy="34" r="7"/>' },
  { n: 20, wish: "Research before the roadmap.",
    note: "Talking to five real humans beats arguing with fifty opinions in a meeting.",
    icon: '<circle cx="18" cy="15" r="6"/><path d="M6 39c0-8 5-13 12-13 3.500 0 6 1 8 3"/><circle cx="33" cy="31" r="6.500"/><path d="m38 36 5 5"/>' },
  { n: 21, wish: "Notifications worth interrupting me for.",
    note: "Ping me when it matters. Not “We miss you!” for the ninth time.",
    icon: '<path d="M11 33V22a13 13 0 0 1 26 0v11l3 3H8z"/><path d="M20 40a4 4 0 0 0 8 0"/><path d="M24 5v4"/>' },
  { n: 22, wish: "A focus ring I can actually see.",
    note: "Keyboard users are travelling in the dark. Give them a lantern, not a rumour of an outline.",
    icon: '<rect x="4" y="13" width="40" height="22" rx="6" stroke-dasharray="4 3"/><rect x="11" y="19" width="26" height="10" rx="3"/>' },
  { n: 23, wish: "A handoff with no “quick question”.",
    note: "States, edge cases, spacing, specs. All in one place. The dream: zero “is this final-final?”",
    icon: '<rect x="4" y="13" width="14" height="22" rx="2"/><rect x="30" y="13" width="14" height="22" rx="2"/><path d="M21 24h6m-3-3.500 3.500 3.500-3.500 3.500"/>' },
  { n: 24, wish: "A platform built for everyone.", finally: "Universal Design.",
    note: "One more door and a promise: design for the edges and the middle takes care of itself. Captions, curb cuts, voice control and dark mode all began as accommodations and ended up in everybody's pocket. Build it for everyone from the start, not as an afterthought.",
    icon: '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="14.500" r="2.600"/><path d="M13.500 20.500 24 22.500l10.500-2M24 22.500V31m0 0-5 9m5-9 5 9"/>' },
  { n: 25, wish: "Good UX.", finally: "Finally.",
    note: "No tricks. No dark patterns. No treasure maps. Just things that work, for the people who use them. Merry Christmas, and may all your flows be frictionless.",
    icon: '<path d="m24 4 5.600 12.200 13.400 1.500-10 9 2.800 13.200L24 33l-11.800 6.900L15 26.700l-10-9 13.400-1.500z"/>' }
];
// Scattered, like a real calendar. 25 is always last, and always special.
// gentle size variation: relative widths per row (all doors stay close in size) and a height factor per row
window.LAYOUT = [
  { h: 1.00, w: [1.10, .92, 1.00, .90, 1.08] },
  { h: .94,  w: [.92, 1.10, .96, 1.08, .94] },
  { h: 1.06, w: [1.04, .94, 1.12, .92, .98] },
  { h: .97,  w: [.94, 1.06, .92, 1.10, .98] },
  { h: 1.03, w: [1.08, .94, 1.00, .96, 1.02] },
];
window.ORDER = Array.from({ length: 25 }, (_, i) => i + 1);   // doors in order, 1 to 25

// What each door teaches: a principle, rule or standard behind the wish.
window.LEARN = {
 "1": {
  "rule": "Signifiers and affordances",
  "source": "Don Norman, The Design of Everyday Things",
  "body": "A signifier shows what an element does before anyone touches it. If it looks like a button, people press it; if it doesn't, they hunt. WCAG 1.4.11 (Non-text Contrast) also asks controls to stand out at least 3:1 from their surroundings."
 },
 "2": {
  "rule": "User control and freedom",
  "source": "Nielsen's heuristic #3",
  "body": "People make mistakes and change their minds. Clear exits and a back button that behaves the way people expect let them recover without losing their place or their work."
 },
 "3": {
  "rule": "Recognition over recall and no redundant entry",
  "source": "Nielsen's heuristic #6 · WCAG 3.3.7",
  "body": "Never make people remember or retype what they already told you. WCAG 2.2 criterion 3.3.7 (Redundant Entry) turns this into a requirement: information entered earlier in a process should be offered again."
 },
 "4": {
  "rule": "Help users recognise, diagnose and recover from errors",
  "source": "Nielsen's heuristic #9 · WCAG 3.3.1 and 3.3.3",
  "body": "A good error says what went wrong in plain language and suggests a fix. WCAG requires errors to be identified in text (3.3.1) and, where possible, to come with a suggestion for correcting them (3.3.3)."
 },
 "5": {
  "rule": "Match between the system and the real world",
  "source": "Nielsen's heuristic #2",
  "body": "Speak your users' language, not your database's. A shop search should treat “sneekers”, “sneakers” and “trainers” as the same wish, and say “Showing results for sneakers” instead of a dead end. Match what people mean, not only what happens to be stored."
 },
 "6": {
  "rule": "Consent must be as easy to refuse as to give",
  "source": "GDPR Article 7(3) · dark patterns",
  "body": "The GDPR says withdrawing consent must be as easy as giving it, and European regulators treat a hidden or lopsided \"reject\" button as a dark pattern. Equal prominence for Accept and Reject is the honest design."
 },
 "7": {
  "rule": "Contrast (Minimum)",
  "source": "WCAG 1.4.3 · Level AA",
  "body": "Normal text needs a contrast ratio of at least 4.5:1 against its background, and large text at least 3:1. It helps people with low vision and everyone using a phone in sunlight."
 },
 "8": {
  "rule": "Visibility of system status and response-time limits",
  "source": "Nielsen's heuristic #1 · Jakob Nielsen's three limits",
  "body": "About 0.1 s feels instant, about 1 s keeps a person's flow of thought and about 10 s is the limit of their attention. Past one second show that something is happening; past ten, show real progress."
 },
 "9": {
  "rule": "The \"roach motel\" dark pattern",
  "source": "Harry Brignull, deceptive.design · CAN-SPAM · GDPR",
  "body": "A roach motel is easy to get into and hard to leave. Laws such as CAN-SPAM (US) and the GDPR (EU) expect opt-outs to be clear and to actually work, and good designers do it before the law asks."
 },
 "10": {
  "rule": "Fitts's law, the thumb zone and target size",
  "source": "Paul Fitts, 1954 · WCAG 2.5.8 (Target Size, Minimum)",
  "body": "The time to hit a target grows with distance and shrinks with size. On a phone the easiest area is the lower half of the screen, and WCAG 2.2 sets a minimum target of 24 by 24 CSS pixels."
 },
 "11": {
  "rule": "Error prevention",
  "source": "Nielsen's heuristic #5 · WCAG 3.3.2 (Labels or Instructions)",
  "body": "Even better than a good error message is a design that stops the error happening. Show the password rules before someone types, not after they fail."
 },
 "12": {
  "rule": "Help at the point of need",
  "source": "Nielsen's heuristic #10",
  "body": "The best help appears exactly where the question arises. An empty state is a free teaching moment: say what belongs here and offer the very first action."
 },
 "13": {
  "rule": "Flexibility and efficiency of use",
  "source": "Nielsen's heuristic #7 · Baymard Institute research",
  "body": "Fast paths should not be blocked by forced detours. Baymard's checkout research repeatedly lists a required account as one of the top reasons people abandon a purchase. Offer guest checkout and invite an account afterwards."
 },
 "14": {
  "rule": "Colour modes are redesigned, not inverted",
  "source": "prefers-color-scheme · WCAG 1.4.3",
  "body": "Dark mode needs its own contrast, elevation and saturation choices, since pure white on pure black can glare and shadows stop working. Respect the person's system setting and still meet the contrast minimums."
 },
 "15": {
  "rule": "Non-text Content",
  "source": "WCAG 1.1.1 · Level A",
  "body": "Every meaningful image needs a text alternative that serves the same purpose. Purely decorative images get an empty alt (alt=\"\") so screen readers skip them instead of reading a filename."
 },
 "16": {
  "rule": "Information scent",
  "source": "Pirolli and Card, 1999 · WCAG 2.4.6 (Headings and Labels)",
  "body": "People follow \"scent\": labels that smell like the thing they are looking for. WCAG 2.4.6 asks for headings and labels that describe their topic or purpose, in the words your users actually use."
 },
 "17": {
  "rule": "No keyboard trap",
  "source": "WCAG 2.1.2 · Level A",
  "body": "If keyboard focus can move into a component, it must be able to move out again. A good modal has a visible close button, closes on Esc and returns focus to where the person started."
 },
 "18": {
  "rule": "Forgiveness over confirmation",
  "source": "Nielsen's heuristic #3 · WCAG 3.3.4 (Error Prevention)",
  "body": "Make the safe path automatic. Autosave, drafts and undo beat \"Are you sure?\" dialogs. For legal, financial and data submissions WCAG 3.3.4 asks for submissions to be reversible, checked or confirmed."
 },
 "19": {
  "rule": "Consistency and standards",
  "source": "Nielsen's heuristic #4 · Jakob's law · WCAG 3.2.4",
  "body": "Jakob's law: people spend most of their time on other products, so they expect yours to work the same. Inside a product, a shared component library keeps patterns consistent. WCAG 3.2.4 asks that the same function is labelled the same way."
 },
 "20": {
  "rule": "Test with five users",
  "source": "Nielsen and Landauer, 1993",
  "body": "Their research found that five users uncover roughly 85% of the usability problems in a round of testing. Several small rounds, with fixes in between, beat one big study."
 },
 "21": {
  "rule": "Aesthetic and minimalist design",
  "source": "Nielsen's heuristic #8 · WCAG 2.2.4 (Interruptions, AAA)",
  "body": "Every extra piece of information competes with the relevant ones. Interrupt only when it is timely and useful. At the highest WCAG level, 2.2.4 lets people postpone or suppress non-emergency interruptions."
 },
 "22": {
  "rule": "Focus Visible",
  "source": "WCAG 2.4.7 · and 2.4.11 Focus Not Obscured (2.2)",
  "body": "Anyone using a keyboard must be able to see where they are. WCAG 2.4.7 requires a visible focus indicator, and WCAG 2.2 adds that sticky headers and banners must not completely hide the focused element."
 },
 "23": {
  "rule": "A single source of truth",
  "source": "Design tokens and design systems",
  "body": "When design and code share tokens, states and specs in one place, there is nothing left to interpret. Fewer gaps between the two means fewer \"quick questions\" and fewer surprises in review."
 },
 "24": {
  "rule": "The seven principles of Universal Design",
  "source": "Ron Mace and colleagues, Center for Universal Design, NC State University, 1997",
  "body": "Equitable use. Flexibility in use. Simple and intuitive use. Perceptible information. Tolerance for error. Low physical effort. Size and space for approach and use. Designing for the widest range of people is not a special mode. It is the standard."
 },
 "25": {
  "rule": "The peak-end rule",
  "source": "Daniel Kahneman and Barbara Fredrickson",
  "body": "People judge an experience mostly by its most intense moment and by how it ends. Good UX is what you get when every small rule above is kept, and the last step feels as good as the first."
 }

};

// category and one small, practical step for every door
window.PRACTICE = {
  1: ["Affordance", "Print one screen in black and white. Circle everything that looks tappable, then check whether you were right."],
  2: ["Control", "Go three steps into your main flow and press the browser's back button. Note everything you lost."],
  3: ["Forms", "Add autocomplete attributes to your name, email and address fields. It takes minutes and saves people a lot of typing."],
  4: ["Errors", "Take your most common error message and rewrite it in three parts: what happened, why and what to do next."],
  5: ["Search", "Look at last month's searches with zero results. Fix the top ten with synonyms and typo tolerance."],
  6: ["Consent", "Put Accept and Reject side by side. Same size, same colour, same number of clicks."],
  7: ["Accessibility", "Run a contrast checker on your lightest grey text. Then read it outside on your phone."],
  8: ["Feedback", "Throttle your connection to slow 3G and use your own product. Write down every moment you wondered if it broke."],
  9: ["Trust", "Unsubscribe from your own newsletter and count the clicks. If it takes more than one, you have your next ticket."],
  10: ["Mobile", "Use your app one-handed on a crowded bus. Move whatever made you shift your grip."],
  11: ["Prevention", "Show the rules next to the password field and tick them off as the person types."],
  12: ["Onboarding", "Open your product with a brand new account. Give every blank screen one sentence and one button."],
  13: ["Checkout", "Try to buy something as a guest. Ask for the account on the thank-you page, when it is a favour and not a toll."],
  14: ["Theming", "Name colours by role, such as surface or text, not by value. Then tune each role for dark on its own."],
  15: ["Accessibility", "Read your alt text aloud to someone on the phone. If they can picture why the image is there, it works."],
  16: ["Navigation", "Show five people your menu and ask what they expect behind each label. Rename the ones that make them guess."],
  17: ["Control", "Open every modal you have and close it using only the keyboard. Check where the focus lands."],
  18: ["Forgiveness", "Replace one \u201cAre you sure?\u201d with an Undo that lasts ten seconds."],
  19: ["Consistency", "Screenshot every primary button in your product and put them on one page. Pick one. Retire the rest."],
  20: ["Research", "Book five short conversations for next week. Bring one task and no slides."],
  21: ["Attention", "List every notification you send. Keep the ones you would text to a friend."],
  22: ["Accessibility", "Unplug your mouse for ten minutes. Every time you lose your place, you have found a bug."],
  23: ["Teamwork", "Before your next handoff, add the empty, loading and error states. Those are the quick questions."],
  24: ["Inclusion", "Pick one feature and try it with captions on, at 200% zoom and with one hand. Fix the first thing that breaks."],
  25: ["The finale", "Choose the last screen of your most important flow and make it the best one."]
};
