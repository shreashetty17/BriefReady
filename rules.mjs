export const example = 'Build a modern website for my bakery with online ordering. I need it ASAP.';
const option = (name, work) => ({name, work});
const fields = [
  {id:'goal', label:'Project deliverable', question:'What should we build?', critical:true,
    pattern:/\b(?:website|web site|landing page|web app|mobile app|logo|dashboard|prototype)(?: for (?:my |our |a |the )?[\w-]+)?\b/i},
  {id:'ordering', label:'Online ordering', question:'Do customers need to order online?', web:true,
    pattern:/\b(?:(?:no|without) online (?:orders|ordering)|online ordering|online orders)\b/i},
  {id:'method', label:'Ordering method', question:'How should customers place orders?', parent:'ordering', critical:true,
    pattern:/\b(?:order form|whatsapp(?: button)?|(?:checkout|shopping) cart)\b/i,
    options:[option('Order form','Build and validate an order form, then route submissions to the bakery.'),option('Cart and checkout','Build a cart, order review, and checkout flow. Confirm whether payments are needed.')]},
  {id:'deadline', label:'Delivery date', question:'What date do you need delivery by?', critical:true,
    pattern:/\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:\s+\d{4})?|in \d+ (?:days?|weeks?))\b/i,
    vague:/\b(?:asap|urgent(?:ly)?|soon|next week)\b/i},
  {id:'payment', label:'Payments', question:'Should customers pay online or only submit orders?', web:true,
    pattern:/\b(?:(?:no|without) online payments?|(?:accept|enable|take|process|support|with|need) online payments?|pay online|cash on delivery)\b/i,
    options:[option('No online payments','Skip payment integration, gateway, account ownership, and refund questions.'),option('Accept online payments','Integrate checkout and confirm the gateway, account owner, and refund policy.')]},
  {id:'gateway', label:'Payment gateway', question:'Which payment gateway should we use?', parent:'payment', pattern:/\b(?:Stripe|PayPal|Razorpay|Square)\b/i},
  {id:'account', label:'Payment account owner', question:'Who owns the payment account?', parent:'payment', pattern:/\b[^.!?\n]{0,60}(?:owns?|will manage) the payment account\b/i},
  {id:'refund', label:'Refunds', question:'What is the refund policy?', parent:'payment', pattern:/\b(?:no refunds|refunds? within \d+ days?)\b/i},
  {id:'owner', label:'Order ownership', question:'Who will receive and manage orders?', parent:'method', pattern:/\b[^.!?\n]{0,50}(?:will|should) (?:receive|manage|handle) (?:the )?orders\b/i},
  {id:'pages', label:'Page count', question:'How many pages are needed, and which ones?', web:true,
    pattern:/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (?:web )?pages?\b/i,
    options:[option('Single page','Design and build one layout with sections.'),option('Multiple pages','Plan navigation, confirm a page list, and build the agreed layouts.')]},
  {id:'content', label:'Content ownership', question:'Who will provide copy, photos, and other assets?',
    pattern:/\b(?:i|we|you|the client|the designer) (?:will |can )?(?:provide|send|write|supply) [^.!?\n]+/i,
    options:[option('Client provides assets','Request final copy and assets before build.'),option('Team creates content','Scope copywriting, asset sourcing, and approvals.')]},
  {id:'budget', label:'Budget', question:'What budget range should we plan around?',
    pattern:/(?:[$₹€£]\s*\d[\d,.]*\d|[$₹€£]\s*\d|\b\d[\d,.]*\s*(?:USD|INR|EUR|GBP)\b)/i, vague:/\b(?:budget|affordable|cheap)\b/i},
  {id:'design', label:'Design style', question:'Can you share references for the visual style?', web:true, vague:/\b(?:modern|minimal(?:ist)?|beautiful|clean|professional)\b/i},
  {id:'performance', label:'Performance', question:'What measurable performance target should we use?', optional:true,
    pattern:/\b(?:load(?:s|ing)? (?:in|under|within) \d+(?:\.\d+)? seconds?)\b/i, vague:/\b(?:fast|quick|snappy)\b/i},
  {id:'acceptance', label:'Acceptance criteria', question:'What should we check before handover?',
    pattern:/\b(?:acceptance criteria|done when|ready when|sign off when)\s*[:–-]?\s+[^.!?\n]+/i,
    options:[option('Functional review','Check the agreed features and verify handover.'),option('Device and accessibility review','Agree on devices, accessibility checks, and who signs off.')]}
];
const noPayment = /\b(?:no|without) (?:online )?(?:payments?|checkout)|\bcash on delivery/i;
const noOrders = /\b(?:no|without) online (?:orders|ordering)/i;
const unresolved = 'To be confirmed';
const words = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const exact = (source, start, end, origin) => ({quote:source.slice(start,end), start, end, origin});
const result = (status, evidence = null) => ({status, evidence});
function extract(field, source) {
  const matches = field.pattern ? [...source.matchAll(new RegExp(field.pattern.source, 'gi'))] : [];
  const vague = source.match(field.vague || /(?!) /);
  if (field.id === 'pages' && new Set(matches.map(m => Number(m[1]) || words.indexOf(m[1].toLowerCase()))).size > 1) {
    return result('unclear', exact(source,matches[0].index,matches.at(-1).index + matches.at(-1)[0].length,'request'));
  }
  const match = matches[0] || vague;
  if (!match) return result('missing');
  const negative = /\b(?:no|without|exclude|skip)\s*$/.test(source.slice(0,match.index).toLowerCase());
  const ambiguous = negative || /\b(?:maybe|might|possibly|could|consider|optional|not|don’t|don't)\b/i.test(source.slice(0,match.index).split(/[.!?\n]/).at(-1));
  const conflict = field.id === 'payment' && matches.some(m => noPayment.test(m[0])) && matches.some(m => !noPayment.test(m[0]));
  return result(!matches.length || ambiguous || conflict ? 'unclear' : 'confirmed', exact(source,match.index,match.index + match[0].length,'request'));
}
export function analyze(source) {
  return Object.fromEntries(fields.map(field => [field.id,extract(field, source)]));
}
export function applicable(source, state) {
  const web = /\b(?:website|web site|landing page|web app|online ordering)\b/i.test(source);
  const active = id => state[id].status === 'confirmed';
  const quote = id => state[id].evidence?.quote || '';
  return fields.filter(field => {
    if (field.parent === 'ordering') return !noOrders.test(quote('ordering')) && (active('ordering') || active('method'));
    if (field.parent === 'payment') return active('payment') && !noPayment.test(state.payment.value || quote('payment'));
    if (field.parent === 'method') return active('method') && !noOrders.test(quote('ordering'));
    if (active(field.id)) return true;
    if (field.optional) return state[field.id].status !== 'missing';
    return !field.web || web;
  });
}
export function clarify(state, fieldId, reply, index) {
  const next = {...state};
  const trimmed = reply.trim();
  const start = reply.indexOf(trimmed);
  if (!trimmed || !fields.some(field => field.id === fieldId)) return next;
  if (/^(?:yes|no|ok(?:ay)?|sure|asap|tbd|soon|unsure|not sure|i don.t know|to be (?:decided|confirmed))[.!?]*$/i.test(trimmed)) {
    if (fieldId === 'payment' && /^no[.!?]*$/i.test(trimmed)) {
      next.payment = {...result('confirmed',exact(reply,start,start + trimmed.length,index)),value:'No online payments'};
    } else if (fieldId === 'payment' && /^yes[.!?]*$/i.test(trimmed)) {
      next.payment = {...result('confirmed',exact(reply,start,start + trimmed.length,index)),value:'Accept online payments'};
    } else {
      next[fieldId] = result('unclear',exact(reply,start,start + trimmed.length,index));
    }
    return next;
  }
  next[fieldId] = result('confirmed',exact(reply,start,start + trimmed.length,index));
  if (noPayment.test(reply)) {
    const match = reply.match(noPayment);
    next.payment = result('confirmed',exact(reply,match.index,match.index + match[0].length,index));
  }
  const method = reply.match(/\b(?:an? |just a |order )form\b/i);
  if (method && (fieldId === 'method' || (fieldId === 'payment' && noPayment.test(reply)))) {
    next.method = {...result('confirmed',exact(reply,method.index,method.index + method[0].length,index)),value:'Online order form'};
  }
  return next;
}
export function previewImpact(source,state,field,option) {
  const simulated = clarify(state,field.id,option.name,0);
  const before = new Set(openFields(source,state).map(item => item.question));
  const after = new Set(openFields(source,simulated).map(item => item.question));
  return [
    option.work,
    ...[...after].filter(question => !before.has(question)).map(question => `New question — ${question}`),
    ...[...before].filter(question => !after.has(question) && question !== field.question)
      .map(question => `Question removed — ${question}`)
  ].join('\n');
}

export function openFields(source,state) {
  const priority = ['goal','method','deadline','ordering','payment','pages','budget','content','owner','gateway','account','refund','acceptance','design','performance'];
  return applicable(source,state).filter(field => state[field.id].status !== 'confirmed')
    .sort((a,b) => priority.indexOf(a.id) - priority.indexOf(b.id));
}
export function describe(item) {
  return item.status === 'confirmed' ? item.value || item.evidence.quote : unresolved;
}
export function deliverables(source,state) {
  return applicable(source,state).filter(field => ['goal','ordering','method','pages','payment'].includes(field.id) && state[field.id].status === 'confirmed' &&
    !(field.id === 'ordering' && noOrders.test(state.ordering.evidence.quote)) &&
    !(field.id === 'payment' && (noPayment.test(state.payment.evidence.quote) || noPayment.test(state.payment.value || ''))))
    .map(field => ({id:field.id, text: field.id === 'ordering' ? 'Provide online ordering' : describe(state[field.id])}));
}
export function draftText(source,state) {
  return ['Project brief','', ...applicable(source,state).map(field => `${field.label}: ${describe(state[field.id])}`)].join('\n');
}
