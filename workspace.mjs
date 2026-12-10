import {workspaceSnapshot, restoreWorkspace} from './app.mjs';
import {analyze, applicable, clarify, describe, example} from './rules.mjs';

const demos = {
  bakery: {
    title:'Bakery website', source:example, decision:'payment',
    reply:'No online payments. Just an order form.'
  },
  portfolio: {
    title:'Portfolio site', decision:'pages',
    source:'I need a modern portfolio website for my studio. I was thinking three pages, but maybe five pages. I will provide photos and copy. Budget is $1200.',
    reply:'Three pages: Home, Work, and Contact.'
  },
  app: {
    title:'Mobile app', decision:'deadline',
    source:'Build a mobile app for volunteers. We need it soon. We will provide copy and screenshots. Budget is $2400. Done when volunteers can complete registration.',
    reply:'Please deliver by 15 August 2027.'
  }
};

const $ = id => document.getElementById(id);
const routes = {
  '/':'home-page', '/login':'auth-page', '/signup':'auth-page', '/dashboard':'dashboard-page',
  '/request':'editor-page', '/review':'editor-page', '/brief':'editor-page'
};
const headings = {
  '/request':['Project intake','Capture the original request before defining scope.'],
  '/review':['Requirement review','Verify the evidence, compare options, and record clarifications.'],
  '/brief':['Project brief','Refine the draft and export the agreed deliverables.']
};
let user = null;
let briefId = null;
let revision = 0;
let savedSignature = null;
let demoBaseline = null;
let savedBriefs = [];
let routeVersion = 0;
let busy = false;

async function api(path, method = 'GET', data = {}) {
  const options = method === 'GET' ? {} : {
    method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
  };
  const response = await fetch('/api/' + path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function workspaceData() {
  const data = workspaceSnapshot();
  return data && {
    title:$('project-title').value.trim() || data.source.trim().slice(0,70).replace(/\s+/g,' '),
    data
  };
}

function dirty() {
  return Boolean(workspaceSnapshot()) && JSON.stringify(workspaceData()) !== savedSignature;
}

function refreshSaveStatus() {
  $('save-status').textContent = dirty() ? 'Unsaved changes' : 'Saved';
}

function navigate(path, replace = false) {
  window.history[replace ? 'replaceState' : 'pushState']({}, '', path);
  renderPage();
  const anchor = ['#demos','#how-it-works'].includes(location.hash) && $(location.hash.slice(1));
  if (anchor) anchor.scrollIntoView();
  else {
    const heading = document.querySelector('.page:not([hidden]) h1');
    heading.setAttribute('tabindex','-1');
    heading.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

function currentDemo() {
  const source = workspaceSnapshot()?.source;
  return Object.values(demos).find(demo => demo.source === source);
}

function updateDemoGuide() {
  const demo = currentDemo();
  const reviewing = location.pathname === '/review';
  $('demo-guide').hidden = !demo || !['/review','/brief'].includes(location.pathname);
  if (!demo) return;
  const canReply = reviewing && Array.from($('field').options).some(option => option.value === demo.decision);
  $('demo-title').textContent = demo.title;
  $('demo-instruction').textContent = canReply
    ? 'Select a requirement to highlight the evidence, then try a sample reply.'
    : reviewing ? 'Open the draft to see what the review added.' : 'Edit, copy, or download the sample brief.';
  $('try-demo-reply').hidden = !canReply;
  $('demo-open-brief').hidden = !reviewing;
}

function startDemo(key) {
  const demo = demos[key];
  const changed = dirty() && JSON.stringify(workspaceData()) !== demoBaseline;
  const unreviewed = $('message').value.trim() && $('message').value !== workspaceSnapshot()?.source;
  if (busy || ((changed || unreviewed) && !confirm('Replace your unsaved workspace with this demo?'))) return;
  clearWorkspace();
  $('project-title').value = demo.title;
  $('message').value = demo.source;
  $('intake').requestSubmit();
  demoBaseline = JSON.stringify(workspaceData());
}

function renderAccount() {
  $('sign-in').hidden = Boolean(user);
  $('account-name').hidden = $('sign-out').hidden = !user;
  $('account-name').textContent = user?.name ?? '';
}

function showAuth(signup) {
  $('name-field').hidden = !signup;
  $('full-name').required = signup;
  $('auth-title').textContent = $('auth-submit').textContent = signup ? 'Create an account' : 'Sign in';
  $('password').autocomplete = signup ? 'new-password' : 'current-password';
  $('auth-switch').textContent = signup ? 'Already have an account? Sign in' : 'New to BriefReady? Create an account';
  $('auth-switch').href = (signup ? '/login' : '/signup') + location.search;
  $('auth-error').hidden = true;
}

function renderPage() {
  const path = location.pathname.replace(/\/$/,'') || '/';
  const page = routes[path] || 'home-page';
  if (page === 'auth-page' && user) return navigate('/dashboard',true);
  const current = ++routeVersion;
  document.querySelectorAll('.page').forEach(node => node.hidden = node.id !== page);
  document.querySelectorAll('#workspace-nav a, #editor-flow a').forEach(link => {
    if (link.pathname === path) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  renderAccount();
  $('workspace-nav').hidden = page === 'home-page';
  $('header-start').hidden = page !== 'home-page';
  if (page === 'auth-page') showAuth(path === '/signup');
  if (page === 'dashboard-page') loadDashboard(current);
  if (page === 'editor-page') {
    const hasReview = Boolean(workspaceSnapshot());
    const [title, description] = headings[path];
    $('page-title').textContent = title;
    $('page-description').textContent = description;
    $('editor-actions').hidden = !hasReview;
    $('editor-empty').hidden = hasReview || path === '/request';
    $('workspace').hidden = path === '/brief' || (!hasReview && path === '/review');
    $('workspace').classList.toggle('intake-layout',path === '/request');
    $('request').hidden = path !== '/request';
    $('workspace').querySelector('.right').hidden = path !== '/review';
    $('source-card').hidden = !hasReview || path !== '/review';
    $('scope').hidden = path !== '/review' || !$('scenario').options.length;
    $('brief').hidden = path !== '/brief' || !hasReview;
    refreshSaveStatus();
    updateDemoGuide();
  }
  const title = document.getElementById(page).querySelector('h1').textContent;
  document.title = path === '/' ? 'BriefReady — Project brief workspace' : title + ' · BriefReady';
}

async function loadDashboard(current) {
  $('dashboard-guest').hidden = Boolean(user);
  $('saved-section').hidden = !user;
  if (!user) return;
  $('saved-list').replaceChildren();
  $('saved-status').textContent = 'Loading saved briefs…';
  try {
    const result = await api('briefs');
    if (current !== routeVersion) return;
    savedBriefs = result.briefs;
    renderSavedList();
  } catch (error) {
    if (current === routeVersion) $('saved-status').textContent = error.message;
  }
}

function action(label, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'quiet';
  button.textContent = label;
  button.addEventListener('click',handler);
  return button;
}

function renderSavedList() {
  const query = $('brief-search').value.trim().toLowerCase();
  const items = savedBriefs.filter(item => item.title.toLowerCase().includes(query));
  $('saved-status').textContent = items.length ? '' : query ? 'No briefs match your search.' : 'No saved briefs yet.';
  $('saved-list').replaceChildren(...items.map(item => {
    const row = document.createElement('article');
    row.className = 'saved-row';
    const detail = document.createElement('div');
    const heading = document.createElement('h2');
    heading.textContent = item.title;
    const date = document.createElement('p');
    date.textContent = 'Updated ' + new Date(item.updated).toLocaleDateString();
    detail.append(heading,date);
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(action('Open',() => openBrief(item.id)), action('Delete',() => deleteBrief(item)));
    row.append(detail,actions);
    return row;
  }));
}

async function openBrief(id) {
  if (busy || (dirty() && !confirm('Discard unsaved changes and open this brief?'))) return;
  const current = routeVersion;
  try {
    const item = await api('briefs/' + id);
    if (current !== routeVersion) return;
    restoreWorkspace(item.data);
    $('project-title').value = item.title;
    briefId = item.id;
    revision = item.revision;
    savedSignature = JSON.stringify(workspaceData());
    navigate('/review');
  } catch (error) {
    if (current === routeVersion) $('saved-status').textContent = error.message;
  }
}

async function deleteBrief(item) {
  if (busy || !confirm(`Delete “${item.title}” from your account?`)) return;
  try {
    await api('briefs/' + item.id,'DELETE',{revision:item.revision});
    if (briefId === item.id) {
      briefId = null;
      revision = 0;
      savedSignature = null;
    }
    await loadDashboard(routeVersion);
  } catch (error) {
    $('saved-status').textContent = error.message;
  }
}

function clearWorkspace() {
  restoreWorkspace(null);
  $('project-title').value = '';
  briefId = null;
  revision = 0;
  savedSignature = null;
  demoBaseline = null;
}

async function saveBrief() {
  const payload = workspaceData();
  if (!payload || busy) return;
  if (!user) return navigate('/login?save=1');
  briefId ??= crypto.randomUUID();
  busy = $('save-brief').disabled = true;
  $('save-status').textContent = 'Saving…';
  try {
    const result = await api('briefs/' + briefId,'PUT',{...payload,revision});
    revision = result.revision;
    savedSignature = JSON.stringify(payload);
    refreshSaveStatus();
  } catch (error) {
    $('save-status').textContent = error.message;
  } finally {
    busy = $('save-brief').disabled = false;
  }
}

document.addEventListener('click',event => {
  const link = event.target.closest('a[data-route]');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(link.pathname + link.search + link.hash);
});
window.addEventListener('popstate',renderPage);
document.querySelectorAll('[data-demo]').forEach(button =>
  button.addEventListener('click',() => startDemo(button.dataset.demo))
);
$('try-demo-reply').addEventListener('click',() => {
  const demo = currentDemo();
  if (!demo) return;
  $('field').value = demo.decision;
  $('reply').value = demo.reply;
  $('reply-form').requestSubmit();
});
$('apply').addEventListener('click',updateDemoGuide);
$('undo').addEventListener('click',updateDemoGuide);
window.addEventListener('beforeunload',event => {
  if (dirty() || busy) event.preventDefault();
});
document.addEventListener('brief:reviewed',() => {
  if (pendingSource && pendingSource !== workspaceSnapshot().source) {
    briefId = null;
    revision = 0;
    savedSignature = null;
  }
  navigate('/review');
});
let pendingSource;
$('intake').addEventListener('submit',() => pendingSource = workspaceSnapshot()?.source,{capture:true});
$('new-brief').addEventListener('click',() => {
  if (busy || (dirty() && !confirm('Discard unsaved changes and start a new brief?'))) return;
  clearWorkspace();
  navigate('/request');
});
$('save-brief').addEventListener('click',saveBrief);
$('brief-search').addEventListener('input',renderSavedList);
$('editor-page').addEventListener('input',() => {
  if (!busy && workspaceSnapshot()) refreshSaveStatus();
});
$('editor-page').addEventListener('click',() => {
  if (!busy && workspaceSnapshot()) refreshSaveStatus();
});
$('download-brief').addEventListener('click',() => {
  const url = URL.createObjectURL(new Blob([$('draft').value],{type:'text/plain;charset=utf-8'}));
  const download = document.createElement('a');
  download.href = url;
  download.download = (workspaceData().title.replace(/[^a-z0-9 -]/gi,'').trim() || 'BriefReady') + '.txt';
  download.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
});
$('auth-form').addEventListener('submit',async event => {
  event.preventDefault();
  const path = location.pathname === '/signup' ? 'signup' : 'login';
  const resume = new URLSearchParams(location.search).get('save') === '1';
  $('auth-submit').disabled = true;
  $('auth-error').hidden = true;
  try {
    user = (await api(path,'POST',Object.fromEntries(new FormData(event.currentTarget)))).user;
    $('auth-form').reset();
    navigate(resume && workspaceSnapshot() ? '/brief' : '/dashboard',true);
    if (resume) await saveBrief();
  } catch (error) {
    $('auth-error').textContent = error.message;
    $('auth-error').hidden = false;
  } finally {
    $('auth-submit').disabled = false;
  }
});
$('sign-out').addEventListener('click',async () => {
  if (busy || (dirty() && !confirm('Sign out and discard unsaved changes?'))) return;
  $('sign-out').disabled = true;
  try {
    await api('logout','POST');
    user = null;
    savedBriefs = [];
    clearWorkspace();
    navigate('/');
  } catch (error) {
    $('toast').textContent = error.message;
  } finally {
    $('sign-out').disabled = false;
  }
});

try {
  user = (await api('session')).user;
} catch {
  $('toast').textContent = 'Account service unavailable. You can still review a request.';
}
renderPage();

const sampleState = analyze(example);
let sampleApplied = false;

function renderLivePreview() {
  const {decision, reply} = demos.bakery;
  const state = sampleApplied ? clarify(sampleState,decision,reply,0) : sampleState;
  const fields = applicable(example,state);
  const resolved = Math.round(100 * fields.filter(field => state[field.id].status === 'confirmed').length / fields.length);

  const ordering = sampleState.ordering.evidence;
  const quote = document.createElement('mark');
  quote.textContent = ordering.quote;
  $('live-quote').replaceChildren(
    '“' + example.slice(0,ordering.start),quote,example.slice(ordering.end) + '”'
  );
  $('live-comment').hidden = !sampleApplied;
  $('live-reply-text').textContent = reply;
  $('live-findings').replaceChildren(...['ordering','method','payment'].map(id => {
    const entry = fields.find(field => field.id === id);
    const item = state[id];
    const row = document.createElement('div');
    const title = document.createElement('strong');
    const status = document.createElement('span');
    title.textContent = item.status === 'confirmed' && id !== 'ordering' ? describe(item) : entry.label;
    status.className = 'status ' + item.status;
    status.textContent = {confirmed:'Confirmed',unclear:'Unclear',missing:'Open'}[item.status];
    row.className = 'live-finding';
    row.append(title,status);
    return row;
  }));

  $('live-meter').value = resolved;
  $('live-score').textContent = resolved + '%';
  $('live-foot-label').textContent = sampleApplied ? 'Scope updated' : 'Next question';
  $('live-outcome').textContent = sampleApplied ? 'Order form added. Online payments excluded.' : 'Should customers pay online or only submit orders?';
  $('live-toggle').textContent = sampleApplied ? 'Undo sample reply' : 'Apply sample reply';
}
$('live-toggle').addEventListener('click',() => {
  sampleApplied = !sampleApplied;
  renderLivePreview();
});
renderLivePreview();

$('print-brief').addEventListener('click',() => {
  $('print-title').textContent = workspaceData().title;
  $('print-content').textContent = $('draft').value;
  window.print();
});
