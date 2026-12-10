import {analyze, applicable, clarify, openFields, describe, deliverables, draftText, previewImpact} from './rules.mjs';
const $ = id => document.getElementById(id);
const make = (tag,text,className) => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
};
const button = (text,action,className='quiet') => {
  const node = make('button',text,className);
  node.type = 'button';
  node.addEventListener('click',action);
  return node;
};
let source = '';
let state;
let history = [];
let pending;
let checked = new Set();
let edited;
let toastTimer;
const statuses = ['confirmed','unclear','missing'];
const title = value => value[0].toUpperCase() + value.slice(1);
function notify(message) {
  $('toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').textContent = '', 3000);
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify('Copied to clipboard.');
  } catch {
    const selection = make('textarea','');
    selection.value = text;
    document.body.append(selection);
    selection.select();
    const ok = document.execCommand('copy');
    selection.remove();
    notify(ok ? 'Copied to clipboard.' : 'Clipboard unavailable. Select the text to copy it.');
  }
}
function highlight(evidence) {
  $('source').textContent = source;
  document.querySelectorAll('#history .source').forEach((node,index) => node.textContent = history[index].reply);
  if (!evidence) return;
  const node = evidence.origin === 'request' ? $('source') : document.querySelectorAll('#history .source')[evidence.origin];
  if (!node) return;
  const raw = node.textContent;
  if (raw.slice(evidence.start,evidence.end) !== evidence.quote) return;
  node.replaceChildren(raw.slice(0,evidence.start),make('mark',evidence.quote),raw.slice(evidence.end));
  node.querySelector('mark').scrollIntoView({block:'nearest'});
}
function selectOptions(node, items) {
  node.replaceChildren(...items.map(field => {
    const option = make('option',field.label);
    option.value = field.id;
    return option;
  }));
}
function renderOptions() {
  $('comparison').hidden = true;
  const field = openFields(source,state).find(item => item.id === $('scenario').value);
  $('options').replaceChildren(...(field?.options || []).map(option => {
    const card = make('article','','option');
    card.append(make('h3',option.name),make('p',option.work),button('Preview impact',() => {
      $('comparison').hidden = false;
      $('impact').textContent = `Possible change to ${field.label.toLowerCase()}\n${previewImpact(source,state,field,option)}`;
    }));
    return card;
  }));
}
function renderRows() {
  if (!state) return;
  const fields = applicable(source,state);
  const filter = $('status-filter').value;
  $('rows').replaceChildren(...fields.filter(field => filter === 'all' || state[field.id].status === filter).map(field => {
    const item = state[field.id];
    const row = button('',() => {
      document.querySelectorAll('.row').forEach(node => node.setAttribute('aria-pressed',String(node === row)));
      highlight(item.evidence);
    },'row');
    row.setAttribute('aria-pressed','false');
    const details = make('span',field.label);
    details.append(make('small',item.evidence ? `“${item.evidence.quote}” · ${item.evidence.origin === 'request' ? 'Original request' : 'Client reply'}` : 'To be confirmed'));
    row.append(details,make('span',title(item.status),`status ${item.status}`));
    return row;
  }));
  if (!$('rows').children.length) $('rows').append(make('p','No requirements match this status.'));
}
function render() {
  const fields = applicable(source,state);
  const open = openFields(source,state);
  $('empty').hidden = true;
  for (const id of ['results','questions']) $(id).hidden = false;
  $('history').replaceChildren(...history.map((entry,index) => {
    const article = make('article','');
    const updated = history[index + 1]?.previous ?? state;
    const changed = applicable(source,updated).filter(field =>
      updated[field.id].evidence?.origin === index
    );
    article.append(make('h3',`Client reply ${index + 1}`),make('div',entry.reply,'source'));
    if (changed.length) {
      const list = make('ul','','reply-changes');
      for (const field of changed) {
        list.append(make('li',`${field.label}: ${describe(updated[field.id])}`));
      }
      article.append(list);
    }
    return article;
  }));
  highlight();
  $('counts').replaceChildren(...statuses.map(status => make('span',`${fields.filter(f => state[f.id].status === status).length} ${title(status)}`,`status ${status}`)));
  const percent = Math.round(100 * (fields.length-open.length)/fields.length);
  $('readiness').textContent = `${percent}% resolved · ${open.some(field => field.critical) ? 'Critical decisions still open' : 'Ready for review'}`;
  renderRows();
  $('question-list').replaceChildren(...open.map(field => make('li',field.question)));
  if (!open.length) $('question-list').append(make('li','All applicable decisions are resolved.'));
  $('copy-questions').hidden = !open.length;
  $('reply-form').hidden = !open.length;
  selectOptions($('field'),open);
  const scenarios = open.filter(field => field.options);
  $('scope').hidden = location.pathname !== '/review' || !scenarios.length;
  $('jump-scope').hidden = !scenarios.length;
  selectOptions($('scenario'),scenarios);
  renderOptions();
  $('undo').hidden = !history.length;
  $('pending').hidden = true;
  $('draft').value = edited ?? draftText(source,state);
  $('edit-note').hidden = $('reset-draft').hidden = edited === undefined;
  $('checklist').replaceChildren(...deliverables(source,state).map(item => {
    const label = make('label','','check');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = checked.has(item.id);
    input.addEventListener('change',() => input.checked ? checked.add(item.id) : checked.delete(item.id));
    label.append(input,' ',item.text);
    return label;
  }));
  if (!$('checklist').children.length) $('checklist').append(make('p','No confirmed deliverables yet.'));
}
$('intake').addEventListener('submit',event => {
  event.preventDefault();
  const message = $('message').value;
  if (!message.trim()) return notify('Enter a client message to review.');
  if (source && source !== message && (history.length || edited !== undefined) &&
    !window.confirm('Start a new review? This will clear the current replies and draft edits.')) return;
  if (source !== message) {
    source = message;
    state = analyze(source);
    history = [];
    pending = edited = undefined;
    checked = new Set();
    $('reply').value = '';
  }
  render();
  document.dispatchEvent(new Event('brief:reviewed'));
});
$('scenario').addEventListener('change',renderOptions);
$('clear-preview').addEventListener('click',() => $('comparison').hidden = true);
$('reply-form').addEventListener('submit',event => {
  event.preventDefault();
  const reply = $('reply').value;
  if (!reply.trim()) return notify('Enter the client’s reply first.');
  const next = clarify(state,$('field').value,reply,history.length);
  const changes = applicable(source,next).filter(field => next[field.id] !== state[field.id]);
  pending = {reply,next};
  $('pending-text').textContent = changes.map(field => `${field.label}: ${describe(next[field.id])}`).join('\n');
  const previousItems = deliverables(source,state);
  const nextItems = deliverables(source,next);
  const compare = (items, other, label) => items
    .filter(item => !other.some(old => old.id === item.id && old.text === item.text))
    .map(item => make('li',`${label} ${item.text}`));
  const scopeChanges = [
    ...compare(nextItems,previousItems,'Add'),
    ...compare(previousItems,nextItems,'Remove')
  ];
  $('pending-impact').querySelector('ul').replaceChildren(...scopeChanges);
  $('pending-impact').hidden = !scopeChanges.length;
  $('pending').hidden = false;
  $('reply-preview-heading').focus();
});
$('cancel-reply').addEventListener('click',() => {
  pending = undefined;
  $('pending').hidden = true;
});
$('apply').addEventListener('click',() => {
  if (!pending) return;
  history.push({previous:state,reply:pending.reply, checked:new Set(checked)});
  for (const item of deliverables(source,pending.next)) {
    if (!deliverables(source,state).some(previous => previous.id === item.id && previous.text === item.text)) checked.delete(item.id);
  }
  state = pending.next;
  pending = undefined;
  $('reply').value = '';
  render();
  notify(edited === undefined ? 'Client reply applied.' : 'Reply applied. Your edited draft was preserved.');
});
$('undo').addEventListener('click',() => {
  const entry = history.pop();
  state = entry.previous;
  checked = entry.checked;
  pending = undefined;
  render();
  notify('Last reply undone.');
});
$('draft').addEventListener('input',() => {
  edited = $('draft').value;
  $('edit-note').hidden = $('reset-draft').hidden = false;
});
$('reset-draft').addEventListener('click',() => {
  edited = undefined;
  $('draft').value = draftText(source,state);
  $('edit-note').hidden = $('reset-draft').hidden = true;
});
$('copy-brief').addEventListener('click',() => copy($('draft').value));
$('copy-questions').addEventListener('click',() => copy(openFields(source,state).map((f,i) => `${i+1}. ${f.question}`).join('\n')));
$('copy-checklist').addEventListener('click',() => copy(deliverables(source,state).map(item => `[${checked.has(item.id) ? 'x' : ' '}] ${item.text}`).join('\n') || 'No confirmed deliverables yet.'));

export function workspaceSnapshot() {
  if (!state) return null;
  return {source, state, checked:[...checked], edited:edited ?? null,
    history:history.map(entry => ({...entry, checked:[...entry.checked]}))};
}

export function restoreWorkspace(snapshot) {
  source = snapshot?.source ?? '';
  state = snapshot?.state;
  edited = snapshot?.edited ?? undefined;
  checked = new Set(snapshot?.checked);
  history = (snapshot?.history ?? []).map(entry => ({...entry, checked:new Set(entry.checked)}));
  pending = undefined;
  $('message').value = source;
  $('reply').value = '';
  $('status-filter').value = 'all';
  if (state) render();
}

$('status-filter').addEventListener('change',renderRows);
