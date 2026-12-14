const $ = (selector) => document.querySelector(selector);
const content = $('#content');
const select = $('#lesson');
let mode = 'cards', direction = 'en', queue = [], index = 0, score = 0, answered = false, flipped = false;
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hasSpeech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const speaker = (word, compact = false) => `<button type="button" class="speak ${compact ? 'speak-small' : ''}" data-speak="${escapeHtml(word)}" aria-label="Прослушать ${escapeHtml(word)}" ${hasSpeech ? '' : 'disabled title="Озвучка не поддерживается в этом браузере"'}>🔊${compact ? '' : ' Послушать'}</button>`;
function speak(word) {
  if (!hasSpeech) return;
  const status = $('#speech-status');
  const spoken = ({Mr:'mister', Mrs:'missus', Ms:'miz'})[word] || word.replace(/\s*\/\s*/g, ', ').replace(/[()]/g, ' ');
  const utterance = new SpeechSynthesisUtterance(spoken);
  const voices = speechSynthesis.getVoices();
  utterance.lang = 'en-US';
  utterance.voice = voices.find(voice => /^en-US$/i.test(voice.lang)) || voices.find(voice => /^en([_-]|$)/i.test(voice.lang)) || null;
  utterance.rate = 0.85;
  utterance.onerror = () => { status.textContent = 'Не удалось воспроизвести звук. Проверьте звук и доступность английского голоса в устройстве.'; };
  status.textContent = '';
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}
content.addEventListener('click', event => { const button = event.target.closest('[data-speak]'); if (button && !button.disabled) speak(button.dataset.speak); });
const shuffle = items => [...items].sort(() => Math.random() - .5);
const lesson = () => LESSONS.find(item => item.id === select.value) || LESSONS[0];
select.innerHTML = LESSONS.map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`).join('');
function reset() { queue = shuffle(lesson().words); index = 0; score = 0; answered = false; flipped = false; render(); }
function render() {
  const data = lesson();
  if (mode === 'words') {
    const groups = [...new Set(data.words.map(word => word.group))];
    content.innerHTML = `<div class="words-head"><div><div class="pill">${escapeHtml(data.title)} · ${data.words.length} СЛОВ</div><h3>${escapeHtml(data.subtitle)}</h3><p>Знакомься со словами и возвращайся к ним в любое время.</p></div><input id="search" type="search" placeholder="Найти слово..." aria-label="Найти слово"></div><div id="word-list">${groups.map(group => `<div class="word-group"><h4>${escapeHtml(group)}</h4><div class="word-grid">${data.words.filter(word => word.group === group).map(word => `<div class="word-row" data-search="${escapeHtml((word.en+' '+word.ru).toLowerCase())}"><div class="word-en"><strong>${escapeHtml(word.en)}</strong>${speaker(word.en, true)}</div><span>${escapeHtml(word.ru)}</span></div>`).join('')}</div></div>`).join('')}</div><p id="no-results" hidden>Ничего не найдено. Попробуй другое слово.</p>`;
    $('#search').addEventListener('input', event => { const query = event.target.value.trim().toLowerCase(); let visible = 0; document.querySelectorAll('.word-row').forEach(row => { row.hidden = !row.dataset.search.includes(query); if (!row.hidden) visible++; }); document.querySelectorAll('.word-group').forEach(group => group.hidden = !group.querySelector('.word-row:not([hidden])')); $('#no-results').hidden = visible > 0; });
    return;
  }
  if (index >= queue.length) {
    content.innerHTML = `<div class="finish"><div class="finish-icon">✳</div><div class="pill">УРОК ЗАВЕРШЁН</div><h3>Отличная работа!</h3><p>${mode === 'quiz' ? `Правильных ответов: <strong>${score} из ${queue.length}</strong>.` : `Ты просмотрел все карточки: <strong>${queue.length}</strong>.`} Продолжай в том же духе.</p><button class="primary" id="restart">Попробовать ещё раз ↗</button></div>`;
    $('#restart').onclick = reset; return;
  }
  const word = queue[index];
  const prompt = direction === 'en' ? word.en : word.ru;
  const answer = direction === 'en' ? word.ru : word.en;
  content.innerHTML = `<div class="practice-top"><div><div class="pill">${escapeHtml(data.title)} · ${escapeHtml(data.subtitle)}</div><p class="counter">СЛОВО ${index+1} ИЗ ${queue.length}</p></div><button class="direction" id="direction" aria-label="Поменять направление перевода">${direction === 'en' ? 'EN → RU' : 'RU → EN'} <span>⇄</span></button></div><div class="progress"><span style="width:${index/queue.length*100}%"></span></div><div class="practice-body"><div class="question-label">${mode === 'quiz' ? 'КАК ПЕРЕВОДИТСЯ?' : 'НАЖМИ НА КАРТОЧКУ, ЧТОБЫ УВИДЕТЬ ПЕРЕВОД'}</div>${mode === 'cards' ? `<button class="flashcard" id="flip"><span>${flipped ? 'ПЕРЕВОД' : (direction === 'en' ? 'ENGLISH' : 'РУССКИЙ')}</span><strong>${escapeHtml(flipped ? answer : prompt)}</strong><small>↻ &nbsp; Перевернуть</small></button>${((direction === "en") !== flipped) ? `<div class="speak-center">${speaker(word.en)}</div>` : ""}<div class="card-nav"><button class="secondary" id="previous" ${index === 0 ? 'disabled' : ''}>← Назад</button><button class="primary" id="next">${index === queue.length-1 ? 'Завершить' : 'Дальше'} →</button></div>` : `<div class="question-word">${escapeHtml(prompt)}${direction === "en" ? `<div class="speak-center">${speaker(word.en)}</div>` : ""}</div><div class="answer-caption">Выбери правильный ответ</div><div class="answers" id="answers"></div><div class="feedback" aria-live="polite" id="feedback"></div><div class="next-row"><span>Правильно: <b>${score}</b></span><button class="primary" id="next" disabled>${index === queue.length-1 ? 'Завершить' : 'Дальше'} →</button></div>`}</div>`;
  $('#direction').onclick = () => { direction = direction === 'en' ? 'ru' : 'en'; reset(); };
  $('#next').onclick = () => { index++; answered = false; flipped = false; render(); };
  if (mode === 'cards') { $('#flip').onclick = () => { flipped = !flipped; render(); }; $('#previous').onclick = () => { index--; flipped = false; render(); }; return; }
  const field = direction === 'en' ? 'ru' : 'en';
  const alternatives = shuffle([...new Set(data.words.map(item => item[field]).filter(value => value !== answer))]).slice(0, 3);
  const answers = shuffle([answer, ...alternatives]);
  $('#answers').innerHTML = answers.map((value, i) => `<button class="answer" data-answer="${escapeHtml(value)}"><span>${String.fromCharCode(65+i)}</span>${escapeHtml(value)}</button>`).join('');
  document.querySelectorAll('.answer').forEach(button => button.onclick = () => { if (answered) return; answered = true; const correct = button.dataset.answer === answer; if (correct) score++; button.classList.add(correct ? 'correct' : 'wrong'); document.querySelectorAll('.answer').forEach(option => { option.disabled = true; if (option.dataset.answer === answer) option.classList.add('correct'); }); $('#feedback').textContent = correct ? 'Верно! Так держать ✨' : `Почти! Правильный ответ: ${answer}`; if (direction === 'ru') $('#feedback').insertAdjacentHTML('beforeend', ' ' + speaker(word.en, true)); $('#feedback').classList.add(correct ? 'good' : 'bad'); $('.next-row b').textContent = score; $('#next').disabled = false; });
}
document.querySelectorAll('.tab').forEach(button => button.onclick = () => { mode = button.dataset.mode; document.querySelectorAll('.tab').forEach(tab => { const active = tab === button; tab.classList.toggle('active', active); tab.setAttribute('aria-selected', String(active)); }); reset(); });
select.onchange = reset;
reset();
