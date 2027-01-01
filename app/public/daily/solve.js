const storagePrefix = 'puddle.daily.progress.v1.';
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const sessionProgress = new Map();
const unsavedDates = new Set();
let panelCount = 0;

function cleanRecord(value) {
  const status = ['in-progress', 'solved', 'revealed'].includes(value?.status)
    ? value.status : 'unplayed';
  const count = number => Number.isSafeInteger(number) && number >= 0 ? number : 0;
  return { status, hintsUsed: count(value?.hintsUsed), attempts: count(value?.attempts) };
}

export function getProgress(date) {
  if (unsavedDates.has(date)) return cleanRecord(sessionProgress.get(date));
  try {
    const stored = localStorage.getItem(storagePrefix + date);
    if (stored) return cleanRecord(JSON.parse(stored));
  } catch { /* Progress stays available for the current session. */ }
  return cleanRecord(sessionProgress.get(date));
}

export function allProgress() {
  const dates = new Set(sessionProgress.keys());
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(storagePrefix)) dates.add(key.slice(storagePrefix.length));
    }
  } catch { /* Storage can be restricted in private browsing. */ }
  const records = {};
  for (const date of dates) {
    if (!datePattern.test(date)) continue;
    const record = getProgress(date);
    if (record.status !== 'unplayed') records[date] = record;
  }
  return records;
}

function saveProgress(date, record) {
  sessionProgress.set(date, record);
  try {
    localStorage.setItem(storagePrefix + date, JSON.stringify(record));
    unsavedDates.delete(date);
  } catch {
    unsavedDates.add(date);
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, className, onClick) {
  const node = element('button', className, label);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function isComplete(record) {
  return record.status === 'solved' || record.status === 'revealed';
}

async function checkEdition(puzzle, action) {
  const response = await fetch('/api/editions/' + encodeURIComponent(puzzle.date), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(action),
    cache: 'no-store',
    signal: AbortSignal.timeout?.(15000),
  });
  if (!response.ok) throw new Error('Check unavailable');
  const result = await response.json();
  if (typeof result?.correct !== 'boolean') throw new Error('Invalid answer check');
  if ((result.correct || action.reveal) && (typeof result.answer !== 'string'
      || !Array.isArray(result.solution) || !result.solution.every(line => typeof line === 'string'))) {
    throw new Error('Solution unavailable');
  }
  return result;
}

function showSolution(panel, puzzle, record, moveFocus) {
  const solved = record.status === 'solved';
  const result = element('section', 'solution-box ' + (solved ? 'is-solved' : 'is-revealed'));
  const heading = element('h2', 'solution-title', solved ? 'Solved' : 'Solution revealed');
  heading.tabIndex = -1;
  const answer = element('p', 'solution-answer');
  answer.append(element('strong', '', puzzle.answerDisplay || puzzle.answer));
  if (solved) {
    const badge = element('img', 'solved-art');
    badge.src = '/daily/solved.svg';
    badge.alt = '';
    badge.width = badge.height = 88;
    result.append(badge);
  }
  result.append(heading, answer);
  for (const paragraph of puzzle.solution || []) {
    result.append(element('p', 'solution-step', paragraph));
  }
  if (puzzle.source?.label) {
    const credit = element('p', 'source-credit');
    credit.append('Source · ');
    if (/^https?:\/\//i.test(puzzle.source.url)) {
      const link = element('a', '', puzzle.source.label);
      link.href = puzzle.source.url;
      credit.append(link);
    } else {
      credit.append(puzzle.source.label);
    }
    result.append(credit);
  }
  panel.replaceChildren(result);
  if (moveFocus) heading.focus();
}

export function renderSolve(container, puzzle, onStateChange) {
  const id = 'puddle-answer-' + ++panelCount;
  const panel = element('section', 'solve-panel');
  panel.setAttribute('aria-label', 'Answer and hints');
  container.replaceChildren(panel);
  let record = getProgress(puzzle.date);
  let pending = false;

  async function displayComplete(moveFocus, details) {
    if (details) {
      showSolution(panel, details, record, moveFocus && panel.isConnected);
      return;
    }
    const message = element('p', 'feedback', 'Opening your solution…');
    message.setAttribute('role', 'status');
    panel.replaceChildren(message);
    try {
      const result = await checkEdition(puzzle, { reveal: true });
      if (panel.firstChild === message) showSolution(panel, result, record, moveFocus && panel.isConnected);
    } catch {
      if (panel.firstChild !== message) return;
      message.textContent = 'Couldn’t load the solution. Your progress is saved.';
      const retry = button('Try again', 'secondary-button', () => displayComplete(true));
      panel.append(retry);
    }
  }
  if (isComplete(record)) {
    displayComplete(false);
    return;
  }

  function update(patch, details) {
    const latest = getProgress(puzzle.date);
    if (!isComplete(latest)) {
      record = { ...latest, status: 'in-progress', ...patch(latest) };
      saveProgress(puzzle.date, record);
    } else {
      record = latest;
    }
    if (isComplete(record)) displayComplete(true, details);
    onStateChange?.({ ...record }, puzzle.date);
  }

  const form = element('form', 'answer-form');
  form.noValidate = true;
  const row = element('div', 'answer-row');
  const submit = element('button', 'primary-button', 'Check answer');
  submit.type = 'submit';
  const feedback = element('p', 'feedback');
  feedback.id = id + '-feedback';
  feedback.hidden = true;
  feedback.setAttribute('role', 'status');
  let currentValue;
  let focusAnswer;

  function clearFeedback() {
    feedback.hidden = true;
    feedback.textContent = '';
    form.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid');
  }

  if (puzzle.choices?.length) {
    const fieldset = element('fieldset', 'choice-field');
    const legend = element('legend', 'field-label', puzzle.inputLabel || 'Choose an answer');
    const choices = element('div', 'choices');
    fieldset.setAttribute('aria-describedby', feedback.id);
    for (const option of puzzle.choices) {
      const label = element('label', 'choice');
      const radio = element('input', 'choice-input');
      radio.type = 'radio';
      radio.name = id;
      radio.value = option;
      label.append(radio, element('span', 'choice-label', option));
      choices.append(label);
    }
    fieldset.append(legend, choices);
    form.append(fieldset);
    fieldset.addEventListener('change', clearFeedback);
    currentValue = () => choices.querySelector(':checked')?.value || '';
    focusAnswer = () => (choices.querySelector(':checked') || choices.querySelector('input')).focus();
  } else {
    const label = element('label', 'field-label', puzzle.inputLabel || 'Your answer');
    label.htmlFor = id;
    const input = element('input', 'answer-input');
    input.id = id;
    input.name = 'answer';
    input.type = 'text';
    input.placeholder = puzzle.placeholder || 'Enter your answer';
    input.maxLength = 300;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-describedby', feedback.id);
    input.addEventListener('input', clearFeedback);
    form.append(label);
    row.append(input);
    currentValue = () => input.value;
    focusAnswer = () => input.focus();
  }

  row.append(submit);
  form.append(row, feedback);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    const value = currentValue().trim();
    if (value) {
      clearFeedback();
      setPending(true);
      try {
        const result = await checkEdition(puzzle, { guess: value });
        if (!panel.isConnected) return;
        update(latest => ({ attempts: latest.attempts + 1, status: result.correct ? 'solved' : 'in-progress' }),
          result.correct ? result : undefined);
      } catch {
        feedback.hidden = false;
        feedback.textContent = 'Couldn’t check your answer. Try again.';
        return;
      } finally {
        setPending(false);
      }
      if (isComplete(record)) return;
    }
    feedback.hidden = false;
    feedback.textContent = value ? 'That answer doesn’t fit. Try again.' :
      (puzzle.choices?.length ? 'Select an answer first.' : 'Enter an answer first.');
    form.querySelector('input:checked, input.answer-input')?.setAttribute('aria-invalid', 'true');
    focusAnswer();
  });

  const tools = element('div', 'answer-tools');
  const hints = puzzle.hints || [];
  const hintArea = element('div', 'hint-list');
  hintArea.id = id + '-hints';
  hintArea.setAttribute('aria-live', 'polite');
  let hintButton;
  function refreshHints() {
    const visible = Math.min(record.hintsUsed, hints.length);
    for (let i = hintArea.children.length; i < visible; i++) {
      const hint = element('div', 'hint-box');
      hint.append(element('strong', 'hint-label', 'Hint ' + (i + 1)),
        element('p', 'hint-copy', hints[i]));
      hintArea.append(hint);
    }
    if (hintButton) {
      hintButton.disabled = visible === hints.length;
      hintButton.textContent = hintButton.disabled ? 'All hints shown' : visible ? 'Next hint' : 'Get a hint';
    }
  }
  if (hints.length) {
    hintButton = button('Get a hint', 'text-button hint-button', () => {
      update(latest => ({ hintsUsed: Math.min(hints.length, latest.hintsUsed + 1) }));
      refreshHints();
    });
    hintButton.setAttribute('aria-controls', hintArea.id);
    tools.append(hintButton);
  }

  const confirmation = element('div', 'reveal-confirmation');
  confirmation.id = id + '-reveal';
  confirmation.hidden = true;
  const prompt = element('p', 'confirm-copy', 'Reveal the answer and mark this puzzle as revealed?');
  prompt.id = id + '-confirm-copy';
  confirmation.setAttribute('role', 'group');
  confirmation.setAttribute('aria-labelledby', prompt.id);
  const confirm = button('Reveal answer', 'secondary-button confirm-reveal', async () => {
    if (pending) return;
    revealError.hidden = true;
    setPending(true);
    try {
      const result = await checkEdition(puzzle, { reveal: true });
      if (panel.isConnected) update(() => ({ status: 'revealed' }), result);
    } catch {
      revealError.hidden = false;
      revealError.textContent = 'Couldn’t load the solution. Try again.';
    } finally {
      setPending(false);
    }
  });
  const cancel = button('Keep solving', 'text-button cancel-reveal', () => {
    revealError.hidden = true;
    confirmation.hidden = true;
    reveal.setAttribute('aria-expanded', 'false');
    reveal.focus();
  });
  const confirmActions = element('div', 'confirm-actions');
  confirmActions.append(confirm, cancel);
  const revealError = element('p', 'feedback');
  revealError.setAttribute('role', 'status');
  revealError.hidden = true;
  confirmation.append(prompt, confirmActions, revealError);
  const reveal = button('Reveal solution', 'text-button reveal-button', () => {
    confirmation.hidden = !confirmation.hidden;
    reveal.setAttribute('aria-expanded', String(!confirmation.hidden));
    if (!confirmation.hidden) cancel.focus();
  });
  reveal.setAttribute('aria-expanded', 'false');
  reveal.setAttribute('aria-controls', confirmation.id);
  tools.append(reveal);
  function setPending(value) {
    pending = value;
    panel.setAttribute('aria-busy', String(value));
    for (const control of [submit, confirm, cancel, reveal, ...form.querySelectorAll('input')]) {
      control.disabled = value;
    }
    if (hintButton) hintButton.disabled = value || record.hintsUsed >= hints.length;
  }
  refreshHints();
  panel.append(form, tools, hintArea, confirmation);
}
