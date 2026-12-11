export const REVIEW_EXAMPLES = [
  {
    id: "studio",
    tab: "Yoga studio",
    title: "Yoga studio website",
    request: "We need a website for our yoga studio. Visitors should be able to book a trial class online. Can we launch ASAP?",
    confirmed: "Online trial-class booking",
    evidence: "book a trial class online",
    question: "How should the studio confirm trial bookings?",
  },
  {
    id: "portfolio",
    tab: "Portfolio",
    title: "Photography portfolio",
    request: "I need a portfolio website to show my photography and take enquiries through a contact form. It should feel premium.",
    confirmed: "Contact form for enquiries",
    evidence: "enquiries through a contact form",
    question: "What does “premium” look like for this portfolio?",
  },
  {
    id: "volunteers",
    tab: "Volunteer signup",
    title: "Volunteer signup website",
    request: "We need a website for our community clean-up. Volunteers should sign up for a shift. No account creation, please.",
    confirmed: "Volunteer shift signup",
    evidence: "sign up for a shift",
    question: "Which shifts should volunteers be able to choose?",
  },
];

export const UPLOADED_EXAMPLES = [
  {
    id: "bakery",
    tabLabel: "01 · BAKERY · ONLINE ORDERING",
    request:
      "Build a modern website for my bakery with online ordering. I need it ASAP.",
    slots: [
      { key: "PROJECT GOAL", status: "confirmed", text: "Website for bakery" },
      { key: "ORDERING", status: "confirmed", text: "Online ordering requested" },
      { key: "PAYMENT", status: "missing", text: "NOT MENTIONED" },
      { key: "TIMELINE", status: "partial", text: "Vague term: “ASAP”" },
      { key: "STYLE", status: "partial", text: "Vague term: “modern”" },
      { key: "COMPLETION", status: "missing", text: "NOT MENTIONED" },
    ],
  },
  {
    id: "negation",
    tabLabel: "02 · NEGATIVE CONSTRAINT",
    request:
      "Build a bakery website with online ordering. No online payments, just an order form.",
    slots: [
      { key: "PROJECT GOAL", status: "confirmed", text: "Bakery website" },
      { key: "ORDERING", status: "confirmed", text: "Order form only" },
      { key: "PAYMENT", status: "confirmed", text: "EXCLUDED: No online payments" },
      { key: "TIMELINE", status: "missing", text: "NOT MENTIONED" },
      { key: "PAGES", status: "missing", text: "NOT MENTIONED" },
      { key: "COMPLETION", status: "missing", text: "NOT MENTIONED" },
    ],
  },
  {
    id: "conflict",
    tabLabel: "03 · CONFLICTING PAGES",
    request:
      "Make it fast, ASAP. Build a website with three pages and five pages for my catering studio.",
    slots: [
      { key: "PROJECT GOAL", status: "confirmed", text: "Catering studio website" },
      { key: "PAGES", status: "partial", text: "CONFLICT: “three” vs “five”" },
      { key: "SPEED TARGET", status: "partial", text: "Vague term: “fast”" },
      { key: "TIMELINE", status: "partial", text: "Vague term: “ASAP”" },
      { key: "BUDGET", status: "missing", text: "NOT MENTIONED" },
      { key: "COMPLETION", status: "missing", text: "NOT MENTIONED" },
    ],
  },
];
