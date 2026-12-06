/* أبجديات — حروف وأرقام للأطفال */
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const AR='٠١٢٣٤٥٦٧٨٩';
const arNum=n=>String(n).replace(/[0-9]/g,d=>AR[+d]);

/* البيانات */
const LETTERS=[
  ['ا','ألف','أسد','🦁'],['ب','باء','بطة','🦆'],['ت','تاء','تفاحة','🍎'],['ث','ثاء','ثعلب','🦊'],
  ['ج','جيم','جمل','🐪'],['ح','حاء','حصان','🐴'],['خ','خاء','خروف','🐑'],['د','دال','دب','🐻'],
  ['ذ','ذال','ذرة','🌽'],['ر','راء','ريشة','🪶'],['ز','زاي','زهرة','🌸'],['س','سين','سمكة','🐟'],
  ['ش','شين','شمس','☀️'],['ص','صاد','صاروخ','🚀'],['ض','ضاد','ضفدع','🐸'],['ط','طاء','طائرة','✈️'],
  ['ظ','ظاء','ظرف','✉️'],['ع','عين','عصفور','🐦'],['غ','غين','غيمة','☁️'],['ف','فاء','فيل','🐘'],
  ['ق','قاف','قمر','🌙'],['ك','كاف','كتاب','📖'],['ل','لام','ليمون','🍋'],['م','ميم','موز','🍌'],
  ['ن','نون','نحلة','🐝'],['هـ','هاء','هدية','🎁'],['و','واو','وردة','🌹'],['ي','ياء','يد','✋']
].map(([ch,nm,word,emoji])=>({ch,nm,word,emoji}));

const NUM_NAMES=['واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة',
  'أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر','عشرون'];
const NUMBERS=[];
for(let i=1;i<=20;i++)NUMBERS.push({n:i,nm:NUM_NAMES[i-1]});
[[30,'ثلاثون'],[40,'أربعون'],[50,'خمسون'],[60,'ستون'],[70,'سبعون'],[80,'ثمانون'],[90,'تسعون'],[100,'مئة']].forEach(([n,nm])=>NUMBERS.push({n,nm}));

/* النجوم */
let stars=+(localStorage.getItem('abjad_stars')||0);
function renderStars(){$('#starsCount').textContent=arNum(stars)}
function addStar(){stars++;localStorage.setItem('abjad_stars',stars);renderStars()}

/* الصوت: ملفات مدمجة أولًا ثم صوت الجهاز */
let voice=null;
function pickVoice(){
  if(!('speechSynthesis'in window))return;
  const vs=speechSynthesis.getVoices();
  voice=vs.find(v=>v.lang&&v.lang.startsWith('ar'))||null;
}
if('speechSynthesis'in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(text){
  if(!('speechSynthesis'in window))return;
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);
  u.lang='ar-SA';u.rate=0.85;u.pitch=1.1;
  if(voice)u.voice=voice;
  speechSynthesis.speak(u);
}
let curAudio=null;
function playFile(file,text,onend){
  stopSound();
  const a=new Audio(file);
  curAudio=a;
  a.onended=()=>{curAudio=null;if(onend)onend()};
  a.onerror=()=>{curAudio=null;speak(text);if(onend)onend()};
  a.play().catch(()=>{curAudio=null;speak(text);if(onend)onend()});
}
function stopSound(){
  if(curAudio){try{curAudio.pause()}catch(e){}curAudio=null}
  if('speechSynthesis'in window)speechSynthesis.cancel();
}
function speakSeq(parts){
  let i=0;
  const next=()=>{if(i>=parts.length)return;const p=parts[i++];playFile(p.file,p.text,next)};
  next();
}
const pad2=n=>String(n).padStart(2,'0');
const letterNameFile=i=>'audio/l'+pad2(i+1)+'.wav';
const letterWordFile=i=>'audio/w'+pad2(i+1)+'.wav';
const numberFile=n=>'audio/n'+n+'.wav';

/* التنقل */
let curMode=null,curList=[],curIdx=0;
function show(id){
  stopSound();
  $$('.view').forEach(v=>v.classList.remove('active'));
  $('#'+id).classList.add('active');
  $('#homeBtn').hidden=(id==='view-home');
  window.scrollTo(0,0);
}
$('#homeBtn').onclick=()=>show('view-home');

$$('.menu-btn').forEach(b=>b.onclick=()=>{
  const go=b.dataset.go;
  if(go==='letters')openGrid('حروف الهجاء',LETTERS.map((l,i)=>({label:l.ch,sub:l.nm,idx:i})),'letters');
  else if(go==='numbers')openGrid('الأرقام',NUMBERS.map((n,i)=>({label:arNum(n.n),sub:'',idx:i})),'numbers');
  else if(go==='shapes')openGrid('أشكال الحروف',LETTERS.map((l,i)=>({label:l.ch,sub:'',idx:i})),'shapes');
  else if(go==='quiz')startQuiz();
});

function openGrid(title,cells,mode){
  $('#gridTitle').textContent=title;
  const g=$('#gridBox');g.innerHTML='';
  cells.forEach(c=>{
    const b=document.createElement('button');b.className='cell';
    b.innerHTML=c.label+(c.sub?'<span class="cell-sub">'+c.sub+'</span>':'');
    b.onclick=()=>{curMode=mode;curList=cells.map(x=>x.idx);curIdx=c.idx;openCard()};
    g.append(b);
  });
  show('view-grid');
}

/* بطاقة الحرف/الرقم/الشكل */
function cardText(){
  if(curMode==='letters'){const l=LETTERS[curIdx];return l.nm+'. '+l.word}
  if(curMode==='numbers')return NUMBERS[curIdx].nm;
  return LETTERS[curIdx].nm;
}
function cardSpeak(){
  if(curMode==='letters'){
    const l=LETTERS[curIdx];
    speakSeq([{file:letterNameFile(curIdx),text:l.nm},{file:letterWordFile(curIdx),text:l.word}]);
  }else if(curMode==='numbers'){
    const n=NUMBERS[curIdx];
    speakSeq([{file:numberFile(n.n),text:n.nm}]);
  }else{
    const l=LETTERS[curIdx];
    speakSeq([{file:letterNameFile(curIdx),text:l.nm}]);
  }
}
function openCard(){
  const c=$('#bigCard');
  if(curMode==='letters'){
    const l=LETTERS[curIdx];
    c.innerHTML='<div class="big">'+l.ch+'</div><div class="nm">'+l.nm+'</div>'+
      '<div class="ex"><span class="eic">'+l.emoji+'</span>'+l.ch+' مثل '+l.word+'</div>';
  }else if(curMode==='numbers'){
    const n=NUMBERS[curIdx];
    let dots='';
    if(n.n<=20)dots='<div class="dots">'+'⭐'.repeat(n.n)+'</div>';
    c.innerHTML='<div class="big">'+arNum(n.n)+'</div><div class="nm">'+n.nm+'</div>'+dots;
  }else{
    const l=LETTERS[curIdx];
    const base=l.ch.replace('هـ','ه');
    c.innerHTML='<div class="big">'+l.ch+'</div><div class="nm">'+l.nm+'</div>'+
      '<div class="forms">'+
      '<div class="f">'+base+'ـ<small>أول الكلمة</small></div>'+
      '<div class="f">ـ'+base+'ـ<small>وسط الكلمة</small></div>'+
      '<div class="f">ـ'+base+'<small>آخر الكلمة</small></div></div>';
  }
  $('#prevCard').disabled=curIdx===0;
  $('#nextCard').disabled=curIdx===curList.length-1;
  show('view-card');
  cardSpeak();
}
$('#playCard').onclick=()=>cardSpeak();
$('#prevCard').onclick=()=>{if(curIdx>0){curIdx--;openCard()}};
$('#nextCard').onclick=()=>{if(curIdx<curList.length-1){curIdx++;openCard()}};

/* لعبة الأسئلة */
let qTarget=null,qKind='letters',qLock=false;
function startQuiz(){
  qKind=Math.random()<0.6?'letters':'numbers';
  newQuestion();
  show('view-quiz');
}
function newQuestion(){
  qLock=false;
  $('#quizFb').textContent='';$('#quizFb').className='quiz-fb';
  const pool=qKind==='letters'?LETTERS:NUMBERS.slice(0,20);
  const picks=[];
  while(picks.length<4){
    const x=Math.floor(Math.random()*pool.length);
    if(!picks.includes(x))picks.push(x);
  }
  qTarget=picks[Math.floor(Math.random()*4)];
  const t=pool[qTarget];
  const qText=qKind==='letters'?'أين حرف '+t.nm+'؟':'أين رقم '+t.nm+'؟';
  $('#quizQ').textContent=qText;
  const g=$('#quizGrid');g.innerHTML='';
  picks.forEach(i=>{
    const b=document.createElement('button');b.className='cell';
    b.textContent=qKind==='letters'?pool[i].ch:arNum(pool[i].n);
    b.onclick=()=>answer(b,i===qTarget,pool[i]);
    g.append(b);
  });
  quizSpeak(qText,t);
}
function quizSpeak(qText,t){
  if(qKind==='letters'){
    const li=LETTERS.indexOf(t);
    speakSeq([{file:'audio/q-letter.wav',text:'أين حرف'},{file:letterNameFile(li),text:t.nm}]);
  }else{
    speakSeq([{file:'audio/q-number.wav',text:'أين رقم'},{file:numberFile(t.n),text:t.nm}]);
  }
}
$('#quizReplay').onclick=()=>quizSpeak($('#quizQ').textContent,qTarget!=null?(qKind==='letters'?LETTERS[qTarget]:NUMBERS.slice(0,20)[qTarget]):null);
function answer(btn,ok,item){
  if(qLock)return;
  if(ok){
    qLock=true;
    btn.classList.add('right');
    const cheers=['أحسنت! 🎉','رائع! 🌟','ممتاز! 👏','برافو! 🎈'];
    const ci=Math.floor(Math.random()*cheers.length);
    $('#quizFb').textContent=cheers[ci];$('#quizFb').classList.add('good');
    const cheerTxt=['أحسنت','رائع','ممتاز','برافو'][ci];
    speakSeq([{file:'audio/cheer'+(ci+1)+'.wav',text:cheerTxt}]);
    addStar();
    setTimeout(newQuestion,1400);
  }else{
    btn.classList.add('wrong');
    $('#quizFb').textContent='حاول مرة أخرى 💪';
    $('#quizFb').classList.add('bad');
    speakSeq([{file:'audio/try.wav',text:'حاول مرة أخرى'}]);
  }
}

/* PWA */
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
renderStars();
