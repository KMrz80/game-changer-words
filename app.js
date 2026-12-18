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

let records = new Map(), optionsByIndex = new Map(), mistakes = new Set(), review = [];
let savedHard = {};
try { savedHard = JSON.parse(localStorage.getItem('gameChangerLessonHard') || '{}'); if (!savedHard || Array.isArray(savedHard) || typeof savedHard !== 'object') savedHard = {}; } catch (_) { savedHard = {}; }
function hardSet(){ return new Set(Array.isArray(savedHard[lesson().id]) ? savedHard[lesson().id] : []); }
function markHard(word, isHard){const set=hardSet();if(isHard)set.add(word.en);else set.delete(word.en);savedHard[lesson().id]=[...set];try{localStorage.setItem('gameChangerLessonHard',JSON.stringify(savedHard));}catch(_) {}}
function reset(custom) { queue = shuffle(Array.isArray(custom) ? custom : lesson().words); index = 0; score = 0; answered = false; flipped = false; records = new Map(); optionsByIndex = new Map(); mistakes = new Set(); review=[]; render(); }
function next(){ if(index<queue.length)index++;flipped=false;answered=false;render(); }
function previous(){ if(index>0)index--;flipped=false;answered=false;render(); }
function render() {
  const data = lesson();
  if (mode === 'words') {
    const groups = [...new Set(data.words.map(word => word.group))];
    content.innerHTML = `<div class="words-head"><div><div class="pill">${escapeHtml(data.title)} · ${data.words.length} СЛОВ</div><h3>${escapeHtml(data.subtitle)}</h3><p>Знакомься со словами и возвращайся к ним в любое время.</p></div><input id="search" type="search" placeholder="Найти слово..." aria-label="Найти слово"></div><div id="word-list">${groups.map(group => `<div class="word-group"><h4>${escapeHtml(group)}</h4><div class="word-grid">${data.words.filter(word => word.group === group).map(word => `<div class="word-row" data-search="${escapeHtml((word.en+' '+word.ru).toLowerCase())}"><div class="word-en"><strong>${escapeHtml(word.en)}</strong>${speaker(word.en, true)}</div><span>${escapeHtml(word.ru)}</span></div>`).join('')}</div></div>`).join('')}</div><p id="no-results" hidden>Ничего не найдено. Попробуй другое слово.</p>`;
    $('#search').addEventListener('input', event => {const query=event.target.value.trim().toLowerCase();let visible=0;document.querySelectorAll('.word-row').forEach(row=>{row.hidden=!row.dataset.search.includes(query);if(!row.hidden)visible++;});document.querySelectorAll('.word-group').forEach(group=>group.hidden=!group.querySelector('.word-row:not([hidden])'));$('#no-results').hidden=visible>0;});return;
  }
  if (index >= queue.length) {
    const hard=hardSet();review=queue.filter(word=>mistakes.has(word.en)||hard.has(word.en));
    content.innerHTML=`<div class="finish"><div class="finish-icon">✳</div><div class="pill">УРОК ЗАВЕРШЁН</div><h3>Отличная работа!</h3><p>${mode==='quiz'?`Правильных ответов: <strong>${score} из ${queue.length}</strong>.`:`Ты просмотрел все карточки: <strong>${queue.length}</strong>.`}</p>${review.length?`<p>Слов, которые стоит повторить: <strong>${review.length}</strong>.</p><button class="primary" id="repeat-hard">Повторить трудные слова ↗</button> `:''}<button class="secondary" id="restart">Начать заново</button></div>`;
    $('#restart').onclick=()=>reset();if($('#repeat-hard'))$('#repeat-hard').onclick=()=>reset(review);return;
  }
  const word=queue[index],prompt=direction==='en'?word.en:word.ru,answer=direction==='en'?word.ru:word.en;
  content.innerHTML=`<div class="practice-top"><div><div class="pill">${escapeHtml(data.title)} · ${escapeHtml(data.subtitle)}</div><p class="counter">СЛОВО ${index+1} ИЗ ${queue.length}</p></div><button class="direction" id="direction" aria-label="Поменять направление перевода">${direction==='en'?'EN → RU':'RU → EN'} <span>⇄</span></button></div><div class="progress"><span style="width:${index/queue.length*100}%"></span></div><div class="practice-body"><div class="question-label">${mode==='quiz'?'КАК ПЕРЕВОДИТСЯ?':'НАЖМИ НА КАРТОЧКУ, ЧТОБЫ УВИДЕТЬ ПЕРЕВОД'}</div>${mode==='cards'?`<button class="flashcard" id="flip"><span>${flipped?'ПЕРЕВОД':(direction==='en'?'ENGLISH':'РУССКИЙ')}</span><strong>${escapeHtml(flipped?answer:prompt)}</strong><small>↻ &nbsp; Перевернуть</small></button>${((direction==='en')!==flipped)?`<div class="speak-center">${speaker(word.en)}</div>`:''}<div class="card-nav" style="gap:8px;flex-wrap:wrap"><button class="secondary" id="previous" ${index===0?'disabled':''}>← Назад</button><button class="secondary" id="learning">Ещё учу</button><button class="secondary" id="known">Знаю ✓</button><button class="primary" id="next">${index===queue.length-1?'Завершить':'Дальше'} →</button></div>`:`<div class="question-word">${escapeHtml(prompt)}${direction==='en'?`<div class="speak-center">${speaker(word.en)}</div>`:''}</div><div class="answer-caption">Выбери правильный ответ</div><div class="answers" id="answers"></div><div class="feedback" aria-live="polite" id="feedback"></div><div class="next-row"><button class="secondary" id="previous" ${index===0?'disabled':''}>← Назад</button><span>Правильно: <b>${score}</b></span><button class="primary" id="next" disabled>${index===queue.length-1?'Завершить':'Дальше'} →</button></div>`}</div>`;
  $('#direction').onclick=()=>{direction=direction==='en'?'ru':'en';reset();};$('#next').onclick=next;$('#previous').onclick=previous;
  if(mode==='cards'){$('#flip').onclick=()=>{flipped=!flipped;render();};$('#learning').onclick=()=>{markHard(word,true);mistakes.add(word.en);next();};$('#known').onclick=()=>{markHard(word,false);mistakes.delete(word.en);next();};return;}
  const field=direction==='en'?'ru':'en';
  if(!optionsByIndex.has(index)){const alternatives=shuffle([...new Set(data.words.map(item=>item[field]).filter(value=>value!==answer))]).slice(0,3);optionsByIndex.set(index,shuffle([answer,...alternatives]));}
  const options=optionsByIndex.get(index),saved=records.get(index);
  $('#answers').innerHTML=options.map((value,i)=>`<button class="answer" data-answer="${escapeHtml(value)}"><span>${String.fromCharCode(65+i)}</span>${escapeHtml(value)}</button>`).join('');
  function showResult(selected,correct){document.querySelectorAll('.answer').forEach(option=>{option.disabled=true;if(option.dataset.answer===answer)option.classList.add('correct');if(!correct&&option.dataset.answer===selected)option.classList.add('wrong');});$('#feedback').textContent=correct?'Верно! Так держать ✨':`Почти! Правильный ответ: ${answer}`;if(direction==='ru')$('#feedback').insertAdjacentHTML('beforeend',' '+speaker(word.en,true));$('#feedback').classList.add(correct?'good':'bad');$('#next').disabled=false;}
  if(saved){answered=true;showResult(saved.selected,saved.correct);}
  document.querySelectorAll('.answer').forEach(button=>button.onclick=()=>{if(answered)return;answered=true;const selected=button.dataset.answer,correct=selected===answer;records.set(index,{selected,correct});score=[...records.values()].filter(item=>item.correct).length;if(!correct){mistakes.add(word.en);markHard(word,true);}else if(!mistakes.has(word.en))markHard(word,false);$('.next-row b').textContent=score;showResult(selected,correct);});
}
document.querySelectorAll('.tab').forEach(button=>button.onclick=()=>{mode=button.dataset.mode;document.querySelectorAll('.tab').forEach(tab=>{const active=tab===button;tab.classList.toggle('active',active);tab.setAttribute('aria-selected',String(active));});reset();});
select.onchange=()=>reset();
reset();
