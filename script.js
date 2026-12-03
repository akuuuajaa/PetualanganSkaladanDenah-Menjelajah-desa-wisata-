
'use strict';
const $=id=>document.getElementById(id);
const COLORS=['#e74755','#f0b62d','#31a96a','#328bd3'];
const AVATARS=['player-1.png','player-2.png','player-3.png','player-4.png'];
const AVATAR_NAMES=[' ',' ',' ',' '];
const cardDecks={
 misi:['kartu_misi_rute_kelompok.jpeg','kartu_misi_dua_tempat.jpeg','kartu_misi_fasilitas.jpeg','kartu_misi_tiga_fasilitas.jpeg','kartu_misi_fasilitas_pengunjung.jpeg'],
 denah:['kartu_denah_gazebo.jpeg','kartu_denah_timur_rumah_adat.jpeg','kartu_denah_rute_kantor.jpeg'],
 skala:['kartu_skala_masjid_pasar.jpeg','kartu_skala_rumah_adat_sanggar.jpeg','kartu_skala_gerbang_kantor.jpeg','kartu_skala_gerbang_rumah.jpeg'],
 kuis:['kartu_kuis_skala_5000.jpeg','kartu_kuis_finish_skala.jpeg','kartu_kuis_sanggar_tari.jpeg']
};
const special={3:'misi',6:'denah',9:'kuis',12:'skala',15:'misi',18:'kuis',21:'denah',24:'skala',27:'misi',30:'kuis',35:'denah',38:'skala',39:'kuis',43:'misi',46:'skala'};
const ladders=[[3,29],[10,24],[21,42]], snakes=[[33,31],[39,5],[44,17]];
let playerCount=2,players=[],turn=0,rolling=false,activeCard=null,cardFromLanding=false,pendingTransport=null,guideReturnToGame=false,musicOn=false,soundOn=true,audioCtx=null,musicLoop=null,musicIndex=0,decks={};
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2200)}
function buildSetup(){
 document.querySelectorAll('.count-btn').forEach(b=>b.classList.toggle('selected',Number(b.dataset.count)===playerCount));
 $('avatarGrid').innerHTML='';
 for(let i=0;i<4;i++){
  const b=document.createElement('button');
  b.type='button';b.className='avatar-choice';b.dataset.avatar=i;
  b.innerHTML=`<img src="assets/${AVATARS[i]}" alt="Pakaian adat ${AVATAR_NAMES[i]}"><b>${AVATAR_NAMES[i]}</b><small>Avatar ${i+1}</small>`;
  b.addEventListener('click',()=>{
   const chosen=[...document.querySelectorAll('.avatar-choice.chosen')];
   if(b.classList.contains('chosen')){
    b.classList.remove('chosen');
   }else if(chosen.length>=playerCount){
    toast(`Jumlah avatar harus tepat ${playerCount} pemain. Pilihan sudah penuh.`);
    wrongSound();
    return;
   }else{
    b.classList.add('chosen');
   }
   updateAvatarCount();
  });
  $('avatarGrid').appendChild(b);
 }
 updateAvatarCount();
 buildNames();
}
function updateAvatarCount(){
 const chosen=document.querySelectorAll('.avatar-choice.chosen').length;
 const hint=$('avatarCountHint');
 if(hint)hint.textContent=`Avatar dipilih: ${chosen}/${playerCount}`;
}
function buildNames(){
 $('nameGrid').innerHTML='';
 for(let i=0;i<playerCount;i++){
  const input=document.createElement('input');input.id='pname'+i;input.maxLength=18;
  input.placeholder='Nama pemain '+(i+1);input.value=['Ayu','Bima','Made','Sari'][i];
  $('nameGrid').appendChild(input);
 }
}
document.querySelectorAll('.count-btn').forEach(b=>b.addEventListener('click',()=>{
 playerCount=Number(b.dataset.count);
 document.querySelectorAll('.count-btn').forEach(x=>x.classList.toggle('selected',x===b));
 // Jumlah pemain berubah: kosongkan pilihan agar jumlah avatar selalu sesuai.
 document.querySelectorAll('.avatar-choice').forEach(x=>x.classList.remove('chosen'));
 buildNames();updateAvatarCount();
}));
function selectedAvatarIndices(){
 return [...document.querySelectorAll('.avatar-choice.chosen')].map(b=>Number(b.dataset.avatar));
}
function startGame(){
 const ids=selectedAvatarIndices();
 if(ids.length!==playerCount){
  toast(`Pilih tepat ${playerCount} avatar terlebih dahulu. Saat ini baru ${ids.length} dipilih.`);
  wrongSound();
  $('avatarGrid').scrollIntoView({block:'center',behavior:'smooth'});
  return;
 }
 players=Array.from({length:playerCount},(_,i)=>({
  name:(($('pname'+i)?.value||'').trim()||['Ayu','Bima','Made','Sari'][i]),
  pos:1,color:COLORS[i],avatar:AVATARS[ids[i]],avatarIndex:ids[i]
 }));
 turn=0;rolling=false;pendingTransport=null;resetDecks();
 showScreen('gameScreen');renderGame();toast('Petualangan dimulai! Giliran '+players[0].name);
}
function resetDecks(){decks={};Object.keys(cardDecks).forEach(k=>decks[k]=shuffle(cardDecks[k]))}
function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function drawCard(type){if(!decks[type]||!decks[type].length)decks[type]=shuffle(cardDecks[type]);return decks[type].pop()}
function pathPoint(n){
 // Titik tengah tiap petak dihitung dari ukuran asli board.webp (1291 x 789).
 const bottomX=[3.7,10.2,16.8,23.4,30.0,36.5,43.1,49.7,56.3,62.8,69.4,76.0,82.6,89.2,95.5];
 const middleX=[95.5,89.2,82.6,76.0,69.4,62.8,56.3,49.7,43.1,36.5,30.0,23.4,16.8,10.2,3.7];
 const topX=[3.7,10.2,16.8,23.4,30.0,36.5,43.1,49.7,56.3,62.8,69.4,76.0,82.6,89.2];
 if(n>=1&&n<=15)return{x:bottomX[n-1],y:92.2};
 if(n===16)return{x:95.5,y:77.8};
 if(n>=17&&n<=31)return{x:middleX[n-17],y:64.4};
 if(n===32)return{x:3.7,y:51.7};
 if(n>=33&&n<=46)return{x:topX[n-33],y:38.8};
 return{x:97,y:38.8};
}
function renderGame(){if(!players.length)return;const p=players[turn];$('turnCard').style.setProperty('--player-color',p.color);$('turnCard').innerHTML=`<img src="assets/${p.avatar}" alt="Avatar ${p.name}"><div><b>${escapeHTML(p.name)}</b><small>Giliran pemain ${turn+1}</small></div>`;$('positions').innerHTML=players.map((x,i)=>`<div class="position-row"><span class="position-ident"><img src="assets/${x.avatar}" alt=""><b class="player-dot" style="--pc:${x.color}"></b><span>${escapeHTML(x.name)}</span></span><b>${x.pos}/46</b></div>`).join('');$('rollBtn').disabled=rolling;renderPawns()}
function renderPawns(){const layer=$('pawnLayer');players.forEach((p,i)=>{let el=layer.querySelector(`[data-pawn="${i}"]`);if(!el){el=document.createElement('div');el.className='pawn';el.dataset.pawn=String(i);el.innerHTML=`<img src="assets/${p.avatar}" alt="Pion ${escapeHTML(p.name)}"><em>P${i+1}</em>`;layer.appendChild(el)}const pt=pathPoint(p.pos);el.style.left=pt.x+'%';el.style.top=pt.y+'%';el.style.setProperty('--pc',p.color);el.style.marginLeft=((i-(players.length-1)/2)*11)+'px';el.querySelector('img').alt='Pion '+p.name})} 
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function audio(){if(!audioCtx){const C=window.AudioContext||window.webkitAudioContext;if(C)audioCtx=new C()}if(audioCtx?.state==='suspended')audioCtx.resume();return audioCtx}
function tone(freq,duration=.14,wave='triangle',volume=.12){if(!soundOn)return;const c=audio();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(freq,c.currentTime);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(volume,c.currentTime+.012);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+duration+.02)}
function diceSound(){if(!soundOn)return;const c=audio();if(!c)return;[220,330,260,440].forEach((f,i)=>setTimeout(()=>tone(f,.09,'square',.055),i*55))}
function stepSound(){tone(145,.10,'triangle',.19);setTimeout(()=>tone(95,.09,'sine',.13),105)}
function correctSound(){tone(659,.12,'sine',.12);setTimeout(()=>tone(784,.16,'sine',.12),110)}
function wrongSound(){tone(190,.22,'triangle',.11)}
async function rollDice(){
 if(rolling||!players.length)return;
 rolling=true;renderGame();
 const dice=$('diceFace');dice.classList.add('rolling');diceSound();
 const n=1+Math.floor(Math.random()*6);
 for(let i=0;i<9;i++){dice.textContent=['⚀','⚁','⚂','⚃','⚄','⚅'][Math.floor(Math.random()*6)];await wait(75)}
 dice.textContent=['⚀','⚁','⚂','⚃','⚄','⚅'][n-1];dice.classList.remove('rolling');
 toast(players[turn].name+' mendapat angka '+n);
 const p=players[turn];await moveSteps(p,Math.max(0,n-1));
 const ladder=ladders.find(a=>a[0]===p.pos),snake=snakes.find(a=>a[0]===p.pos);
 if(special[p.pos]){
  pendingTransport=ladder?{target:ladder[1],direction:1,kind:'ladder'}:snake?{target:snake[1],direction:-1,kind:'snake'}:null;
  await wait(300);rolling=false;openCard(special[p.pos],true);return;
 }
 if(ladder){toast('Hebat! Pion menaiki tangga 🪜');await animateJump(p,ladder[1],1);tone(880,.22,'sine',.13)}
 else if(snake){toast('Ups! Pion meluncur mengikuti ular 🐍');await animateJump(p,snake[1],-1);tone(180,.24,'sawtooth',.1)}
 if(special[p.pos]){await wait(300);rolling=false;openCard(special[p.pos],true);return}
 if(p.pos>=46){rolling=false;renderGame();showFinish(p);return}
 rolling=false;turn=(turn+1)%players.length;renderGame();
}
function wait(ms){return new Promise(r=>setTimeout(r,ms))}
// Petak START dihitung sebagai kotak 1. Karena itu dadu 1 tetap di START,
// dadu 2 maju satu petak ke angka 2, dan seterusnya.
async function moveSteps(p,n){
 for(let i=0;i<n;i++){
  if(p.pos>=46)break;
  p.pos++;stepSound();renderGame();await wait(520);
 }
}
function pawnElement(player){
 const idx=players.indexOf(player);
 return $('pawnLayer').querySelector(`[data-pawn="${idx}"]`);
}
function setPawnAt(player,point){
 const el=pawnElement(player);if(!el)return;
 el.style.left=point.x+'%';el.style.top=point.y+'%';
}
const transportPaths={
 '3-29':[ [16.8,92.2],[16.0,84],[15.3,76],[15.7,69],[16.8,64.4] ],
 '10-24':[[62.8,92.2],[60.2,86],[57.2,80],[54.0,74],[51.0,68],[49.7,64.4]],
 '21-42':[[69.4,64.4],[67.4,58],[65.2,52],[63.7,46],[62.8,38.8]],
 '39-5':[[43.1,38.8],[44.4,46],[44.5,54],[41.6,62],[37.2,70],[34.2,78],[31.7,86],[30.0,92.2]],
 '33-31':[[3.7,38.8],[6.8,42],[8.2,47],[8.0,52],[5.8,57],[6.8,61],[3.7,64.4]],
 '44-17':[[76.0,38.8],[79.0,42],[83.0,46],[87.5,50],[91.8,55],[95.5,64.4]]
};
async function animateJump(p,target,direction){
 const from=p.pos,key=`${from}-${target}`;
 const points=transportPaths[key]||[[pathPoint(from).x,pathPoint(from).y],[pathPoint(target).x,pathPoint(target).y]];
 const duration=key==='39-5'?2100:1500;
 const lengths=[];let total=0;
 for(let i=1;i<points.length;i++){const dx=points[i][0]-points[i-1][0],dy=points[i][1]-points[i-1][1];const d=Math.hypot(dx,dy);lengths.push(d);total+=d}
 const started=performance.now();
 await new Promise(resolve=>{
  const frame=now=>{
   const progress=Math.min(1,(now-started)/duration),distance=progress*total;
   let remain=distance,segment=0;
   while(segment<lengths.length-1&&remain>lengths[segment]){remain-=lengths[segment];segment++}
   const ratio=lengths[segment]?Math.min(1,remain/lengths[segment]):1;
   const a=points[segment],b=points[segment+1];
   setPawnAt(p,{x:a[0]+(b[0]-a[0])*ratio,y:a[1]+(b[1]-a[1])*ratio});
   if(progress<1)requestAnimationFrame(frame);else resolve();
  };
  requestAnimationFrame(frame);
 });
 p.pos=target;renderGame();
}
function openCard(type,fromLanding=false){
 activeCard={type,img:drawCard(type),attempts:0};cardFromLanding=fromLanding;
 $('cardArt').src='assets/'+activeCard.img;$('cardArt').alt='Kartu '+type;
 $('cardFeedback').textContent='';$('cardFeedback').classList.remove('show');
 $('cardAnswer').classList.toggle('hidden',type==='kuis');
 $('cardAnswerInput').value='';$('cardAnswerInput').disabled=false;$('cardAnswerSubmit').disabled=false;
 $('cardBack').classList.remove('unlocked');
 $('cardBack').setAttribute('aria-label','Selesaikan jawaban sebelum kembali ke papan');
 const hits=$('quizHits');hits.innerHTML='';
 if(type==='kuis')buildQuizHits(activeCard.img);
 $('cardOverlay').classList.add('show');
}
function buildQuizHits(img){
 const wrap=$('quizHits');
 // Area transparan ditempatkan tepat di atas empat tombol jawaban pada masing-masing desain kartu.
 let specs;
 if(img==='kartu_kuis_finish_skala.jpeg'){
  specs=[
   {letter:'A',left:9.0,top:65.7,width:20.0,height:8.3},
   {letter:'B',left:30.0,top:65.7,width:20.0,height:8.3},
   {letter:'C',left:50.5,top:65.7,width:20.0,height:8.3},
   {letter:'D',left:71.0,top:65.7,width:20.0,height:8.3}
  ];
 }else{
  specs=[
   {letter:'A',left:35.0,top:58.0,width:26.0,height:8.3},
   {letter:'B',left:62.7,top:58.0,width:26.0,height:8.3},
   {letter:'C',left:35.0,top:66.2,width:26.0,height:8.3},
   {letter:'D',left:62.7,top:66.2,width:26.0,height:8.3}
  ];
 }
 specs.forEach(s=>{
  const b=document.createElement('button');b.type='button';b.className='quiz-hit';
  b.style.left=s.left+'%';b.style.top=s.top+'%';b.style.width=s.width+'%';b.style.height=s.height+'%';
  b.setAttribute('aria-label','Jawaban '+s.letter);
  b.addEventListener('click',()=>answerQuiz(s.letter));wrap.appendChild(b);
 });
}
function unlockCard(message,playSuccess=true){
 $('cardAnswer').classList.add('hidden');$('cardAnswerInput').disabled=true;$('cardAnswerSubmit').disabled=true;
 $('cardFeedback').textContent=message;$('cardFeedback').classList.add('show');
 $('cardBack').classList.add('unlocked');
 $('cardBack').setAttribute('aria-label','Kembali ke papan');
 if(playSuccess)correctSound();
}
function answerQuiz(letter){
 if(!activeCard)return;
 const correct=activeCard.img==='kartu_kuis_finish_skala.jpeg'?'C':
  activeCard.img==='kartu_kuis_sanggar_tari.jpeg'?'B':'B';
 const answerText={
  'kartu_kuis_finish_skala.jpeg':'C. 1 : 5.000',
  'kartu_kuis_sanggar_tari.jpeg':'B. Sanggar Tari',
  'kartu_kuis_skala_5000.jpeg':'B. 50 meter'
 }[activeCard.img]||correct;
 if(letter===correct){
  unlockCard('Benar! Hebat, jawaban kelompokmu tepat. Klik kembali ke papan.');
  return;
 }
 activeCard.attempts=(activeCard.attempts||0)+1;
 wrongSound();
 if(activeCard.attempts===1){
  $('cardFeedback').textContent='Maaf, jawabanmu salah. Ayo, sisa 1 kesempatan lagi!';
  $('cardFeedback').classList.add('show');
 }else{
  unlockCard('Kesempatan kedua belum tepat. Jawaban yang benar: '+answerText+'. Klik kembali ke papan.',false);
 }
}
function submitWrittenAnswer(){
 const value=$('cardAnswerInput').value.trim();
 if(value.length<2){toast('Isi jawaban terlebih dahulu, ya!');$('cardAnswerInput').focus();return}
 unlockCard('Jawaban kelompokmu sudah dicatat. Klik kembali ke papan untuk melanjutkan.');
}
async function closeCard(){
 if(!$('cardBack').classList.contains('unlocked')){
   toast('Selesaikan dulu jawabannya sebelum kembali ke papan!');
   wrongSound();return;
 }
 $('cardOverlay').classList.remove('show');
 cardFromLanding=false;activeCard=null;
 const p=players[turn];
 if(pendingTransport&&p){
   const move=pendingTransport;pendingTransport=null;
   toast(move.kind==='ladder'?'Hebat! Naik tangga 🪜':'Ups! Turun mengikuti ular 🐍');
   await animateJump(p,move.target,move.direction);
   if(move.kind==='ladder')tone(880,.22,'sine',.13);else tone(180,.24,'sawtooth',.1);
   if(special[p.pos]){await wait(300);openCard(special[p.pos],true);return}
 }
 if(p?.pos>=46){renderGame();showFinish(p)}
 else{turn=(turn+1)%players.length;renderGame()}
}
function showFinish(p){$('finishOverlay').classList.add('show');toast('Selamat '+p.name+' menjadi pemenang!');tone(523,.18,'sine',.16);setTimeout(()=>tone(659,.18,'sine',.16),160);setTimeout(()=>tone(784,.28,'sine',.16),320)}
function resetGame(){if(!players.length){showScreen('setupScreen');return}players.forEach(p=>p.pos=1);turn=0;rolling=false;pendingTransport=null;$('diceFace').textContent='⚄';renderGame();toast('Permainan dimulai ulang!')}
function openHome(){stopMusic();$('cardOverlay').classList.remove('show');$('guideOverlay').classList.remove('show');$('finishOverlay').classList.remove('show');showScreen('homeScreen')}
function startMusic(){const c=audio();if(!c)return;musicOn=true;musicIndex=0;const notes=[523.25,659.25,783.99,659.25,587.33,783.99,880,783.99,523.25,587.33,659.25,523.25,392,523.25,587.33,659.25];const play=()=>{if(!musicOn)return;const f=notes[musicIndex++%notes.length];const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type='sine';o.frequency.value=f;filter.type='lowpass';filter.frequency.value=2600;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.22,c.currentTime+.025);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.43);o.connect(filter);filter.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.45);if(musicIndex%4===0){const a=c.createOscillator(),ag=c.createGain();a.type='triangle';a.frequency.value=f/2;ag.gain.setValueAtTime(.0001,c.currentTime);ag.gain.exponentialRampToValueAtTime(.09,c.currentTime+.02);ag.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.3);a.connect(ag);ag.connect(c.destination);a.start();a.stop(c.currentTime+.32)}musicLoop=setTimeout(play,460)};play();$('musicBtn').classList.add('active');$('musicBtn').textContent='🎶'}
function stopMusic(){musicOn=false;clearTimeout(musicLoop);$('musicBtn').classList.remove('active');$('musicBtn').textContent='🎵'}
$('homeStart').addEventListener('click',()=>{$('guideOverlay').classList.add('show')});$('backHome').addEventListener('click',()=>showScreen('homeScreen'));$('beginGame').addEventListener('click',startGame);$('rollBtn').addEventListener('click',rollDice);$('restartBtn').addEventListener('click',resetGame);$('restartSmall').addEventListener('click',resetGame);$('homeBtn').addEventListener('click',openHome);$('changePlayersBtn').addEventListener('click',()=>{buildSetup();showScreen('setupScreen')});$('musicBtn').addEventListener('click',()=>musicOn?stopMusic():startMusic());$('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('soundBtn').classList.toggle('active',!soundOn);$('soundBtn').textContent=soundOn?'🔊':'🔇';toast(soundOn?'Efek suara aktif':'Efek suara nonaktif')});$('rulesBtn').addEventListener('click',()=>{guideReturnToGame=true;$('guideOverlay').classList.add('show')});$('guideContinue').addEventListener('click',()=>{$('guideOverlay').classList.remove('show');if(guideReturnToGame){guideReturnToGame=false;showScreen('gameScreen')}else{buildSetup();showScreen('setupScreen')}});$('guideHome').addEventListener('click',()=>{$('guideOverlay').classList.remove('show');showScreen('homeScreen')});$('cardBack').addEventListener('click',closeCard);$('cardAnswerSubmit').addEventListener('click',submitWrittenAnswer);$('cardAnswerInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitWrittenAnswer()}});$('playAgain').addEventListener('click',()=>{$('finishOverlay').classList.remove('show');resetGame()});$('finishHome').addEventListener('click',openHome);

buildSetup();

// Efek klik singkat untuk setiap tombol; tombol dadu tetap memakai efek dadu khusus.
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.id === 'rollBtn') return;
  if (soundOn) tone(520, .045, 'sine', .055);
}, true);
