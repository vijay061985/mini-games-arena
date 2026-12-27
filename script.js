
const themedGlyphs={
 minecraft:{K:'♚',Q:'◆',R:'▣',B:'◈',N:'♞',P:'■'},
 avengers:{K:'★',Q:'✦',R:'⬟',B:'✧',N:'⚡',P:'●'},
 transformers:{K:'⬡',Q:'✪',R:'▤',B:'◇',N:'⚙',P:'⬢'}
};
function pieceSymbol(color,type,fallback){
 const theme=document.body.dataset.pieceStyle;
 if(themedGlyphs[theme])return themedGlyphs[theme][type.toUpperCase()]||fallback;
 if(theme==='modern')return type.toUpperCase();
 return fallback;
}

"use strict";
const $=id=>document.getElementById(id),glyph={wK:'♔',wR:'♖',wB:'♗',wP:'♙',bK:'♚',bR:'♜',bB:'♝',bP:'♟'},val={K:0,R:500,B:330,P:100};
// Black: a4 rook, b4 bishop, c4 king, d4 pawn; White: a1 pawn, b1 king, c1 bishop, d1 rook.
const initial=()=>[['bR','bB','bK','bP'],[null,null,null,null],[null,null,null,null],['wP','wK','wB','wR']];
let board=initial(),turn='w',selected=null,history=[],result='',seconds={w:300,b:300},running=false,last=0,timer=null,aiTimer=null,thinking=false;
const other=c=>c==='w'?'b':'w',inside=(r,c)=>r>=0&&r<4&&c>=0&&c<4,clone=b=>b.map(row=>row.slice());
function attacks(b,r,c,color){
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){
  const piece=b[y][x];if(!piece||piece[0]!==color)continue;
  const dr=r-y,dc=c-x,adr=Math.abs(dr),adc=Math.abs(dc),type=piece[1];
  if(type==='K'&&Math.max(adr,adc)===1)return true;
  if(type==='P'&&dr===(color==='w'?-1:1)&&adc===1)return true;
  if(type==='R'&&(dr===0||dc===0)&&(dr!==0||dc!==0)&&clearPath(b,y,x,r,c))return true;
  if(type==='B'&&adr===adc&&adr>0&&clearPath(b,y,x,r,c))return true;
 }
 return false;
}
function clearPath(b,r,c,y,x){const sr=Math.sign(y-r),sc=Math.sign(x-c);r+=sr;c+=sc;while(r!==y||c!==x){if(b[r][c])return false;r+=sr;c+=sc;}return true;}
function inCheck(b,color){for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(b[r][c]===color+'K')return attacks(b,r,c,other(color));return true;}
function apply(b,m){const n=clone(b),piece=n[m.fr][m.fc];n[m.fr][m.fc]=null;n[m.tr][m.tc]=piece[1]==='P'&&(m.tr===0||m.tr===3)?piece[0]+'R':piece;return n;}
function moves(b,color){const out=[];
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){
  const piece=b[r][c];if(!piece||piece[0]!==color)continue;
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
   if(y===r&&x===c)continue;
   const target=b[y][x];if(target&&(target[0]===color||target[1]==='K'))continue;
   const dr=y-r,dc=x-c,adr=Math.abs(dr),adc=Math.abs(dc);let valid=false;
   switch(piece[1]){
    case 'K':valid=Math.max(adr,adc)===1;break;
    case 'R':valid=(dr===0||dc===0)&&clearPath(b,r,c,y,x);break;
    case 'B':valid=adr===adc&&clearPath(b,r,c,y,x);break;
    case 'P':valid=dr===(color==='w'?-1:1)&&((dc===0&&!target)||(adc===1&&target&&target[0]!==color));break;
   }
   if(valid){const m={fr:r,fc:c,tr:y,tc:x};if(!inCheck(apply(b,m),color))out.push(m);}
  }
 }
 return out;
}
function endState(b,color){const legal=moves(b,color);if(legal.length)return '';return inCheck(b,color)?`${color==='w'?'Black':'White'} wins by checkmate!`:'Draw by stalemate!';}
function format(s){const n=Math.max(0,Math.ceil(s));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
function clocks(){for(const [color,name] of [['w','white'],['b','black']]){$(name+'Time').textContent=format(seconds[color]);$(name+'Clock').classList.toggle('active',running&&turn===color);$(name+'Clock').classList.toggle('low',seconds[color]<=30);}}
function stop(){running=false;if(timer!==null)clearInterval(timer);timer=null;clocks();}
function tick(){if(!running)return;const now=performance.now();seconds[turn]=Math.max(0,seconds[turn]-(now-last)/1000);last=now;if(seconds[turn]<=0){result=`${turn==='w'?'Black':'White'} wins on time!`;stop();cancelAI();saveChessResult();render();}else clocks();}
function start(){if(running||result||history.length===0)return;running=true;last=performance.now();timer=setInterval(tick,100);clocks();}
function cancelAI(){if(aiTimer!==null)clearTimeout(aiTimer);aiTimer=null;thinking=false;}
function notation(m,p){return `${p[1]} ${'abcd'[m.fc]}${4-m.fr}→${'abcd'[m.tc]}${4-m.tr}`;}
let chessResultSaved=false;
function saveChessResult(){if(chessResultSaved||!result)return;chessResultSaved=true;const outcome=result.startsWith('Draw')?'draws':result.startsWith('White wins')?'wins':'losses';window.MiniChessStats?.record('mini4',outcome);}
function play(m){if(running){tick();if(result)return;}const piece=board[m.fr][m.fc];history.push({board:clone(board),turn,move:notation(m,piece)});board=apply(board,m);turn=other(turn);selected=null;result=endState(board,turn);if(result){stop();saveChessResult();}else if(history.length===1&&!running)start();else if(running)last=performance.now();render();if(!result&&$('mode').value==='computer'&&turn==='b')scheduleAI();}
function clickSquare(r,c){if(result||thinking||($('mode').value==='computer'&&turn==='b'))return;const piece=board[r][c];if(selected){const m=moves(board,turn).find(x=>x.fr===selected.r&&x.fc===selected.c&&x.tr===r&&x.tc===c);if(m){play(m);return;}}selected=piece&&piece[0]===turn?{r,c}:null;render();}
function evaluate(b){let score=0;for(let r=0;r<4;r++)for(let c=0;c<4;c++){const p=b[r][c];if(!p)continue;const bonus=p[1]==='P'?(p[0]==='b'?r:3-r)*10:0;score+=(p[0]==='b'?1:-1)*(val[p[1]]+bonus);}return score;}
function minimax(b,color,depth,alpha,beta){const options=moves(b,color);if(!options.length)return inCheck(b,color)?(color==='b'?-100000:100000):0;if(depth===0)return evaluate(b);const max=color==='b';let best=max?-Infinity:Infinity;for(const m of options){const score=minimax(apply(b,m),other(color),depth-1,alpha,beta);if(max){best=Math.max(best,score);alpha=Math.max(alpha,best);}else{best=Math.min(best,score);beta=Math.min(beta,best);}if(beta<=alpha)break;}return best;}
function chooseAI(){const options=moves(board,'b');if(!options.length)return null;const level=$('difficulty').value;if(level==='easy')return options[Math.floor(Math.random()*options.length)];const depth=level==='hard'?3:1;let best=-Infinity,chosen=options[0];for(const m of options){const b=apply(board,m);const score=minimax(b,'w',depth-1,-Infinity,Infinity)+(level==='medium'?Math.random()*30:Math.random()*.01);if(score>best){best=score;chosen=m;}}return chosen;}
function scheduleAI(){cancelAI();thinking=true;render();aiTimer=setTimeout(()=>{aiTimer=null;if(result||turn!=='b'||$('mode').value!=='computer'){thinking=false;render();return;}thinking=false;const m=chooseAI();if(m)play(m);else render();},500);}
function render(){const el=$('board');el.replaceChildren();const legal=selected?moves(board,turn).filter(m=>m.fr===selected.r&&m.fc===selected.c):[];
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){const p=board[r][c],btn=document.createElement('button');btn.type='button';btn.className=`square ${(r+c)%2?'dark':'light'}`;if(p){btn.textContent=pieceSymbol(p[0],p[1],glyph[p]);btn.classList.add(p[0]==='w'?'white-piece':'black-piece');}if(selected&&selected.r===r&&selected.c===c)btn.classList.add('selected');if(legal.some(m=>m.tr===r&&m.tc===c))btn.classList.add('possible');btn.setAttribute('aria-label',`${'abcd'[c]}${4-r} ${p||'empty'}`);btn.addEventListener('click',()=>clickSquare(r,c));el.appendChild(btn);}
 $('status').textContent=result||(thinking?'Computer thinking...':`${turn==='w'?'White':'Black'} to move${inCheck(board,turn)?' - Check!':''}${history.length&&!running?' (clock paused)':''}`);const list=$('history');list.replaceChildren();for(const h of history){const li=document.createElement('li');li.textContent=h.move;list.appendChild(li);}clocks();}
function reset(){cancelAI();stop();chessResultSaved=false;board=initial();turn='w';selected=null;history=[];result='';seconds={w:Number($('minutes').value)*60,b:Number($('minutes').value)*60};render();}
$('new').addEventListener('click',reset);for(const id of ['mode','difficulty','minutes'])$(id).addEventListener('change',reset);
$('undo').addEventListener('click',()=>{if(chessResultSaved)return;if(running)tick();if(result&&seconds[turn]<=0)return;cancelAI();stop();if(!history.length)return;let h=history.pop();board=h.board;turn=h.turn;if($('mode').value==='computer'&&turn==='b'&&history.length){h=history.pop();board=h.board;turn=h.turn;}selected=null;result='';render();});
$('pause').addEventListener('click',()=>{if(running){tick();stop();render();}});$('resume').addEventListener('click',()=>{start();render();});reset();


const stylePicker=document.getElementById('pieceStyle');
const validStyles=['classic','modern','wood','3d','minecraft','avengers','transformers'];
function setPieceStyle(value){
 const style=validStyles.includes(value)?value:'classic';
 document.body.dataset.pieceStyle=style;
 stylePicker.value=style;
 try{localStorage.setItem('minichess-piece-style',style);}catch(e){}
 render();
}
stylePicker.addEventListener('change',()=>setPieceStyle(stylePicker.value));
let savedStyle='classic';
try{savedStyle=localStorage.getItem('minichess-piece-style')||'classic';}catch(e){}
setPieceStyle(savedStyle);


// Theme gallery is shared between 4x4 and 8x8 pages.
const themes=[
 {id:'classic',name:'Classic',description:'Green & cream',piece:'classic'},
 {id:'wood',name:'Royal Wood',description:'Warm timber',piece:'wood'},
 {id:'marble',name:'Marble',description:'Cool stone',piece:'classic'},
 {id:'gold',name:'Gold & Silver',description:'Metallic luxury',piece:'classic'},
 {id:'cartoon',name:'Cartoon',description:'Bright & playful',piece:'modern'},
 {id:'sculpted',name:'3D Sculpted',description:'Raised ivory & graphite',piece:'3d'},
 {id:'minecraft',name:'Minecraft-inspired',description:'Blocky pixel tokens',piece:'minecraft'},
 {id:'avengers',name:'Avengers-inspired',description:'Heroic symbols',piece:'avengers'},
 {id:'transformers',name:'Transformers-inspired',description:'Mechanical emblems',piece:'transformers'}
];
const gallery=document.getElementById('themeGallery');
function applyTheme(id){
 const theme=themes.find(t=>t.id===id)||themes[0];
 document.body.dataset.theme=theme.id;
 // Keep the piece-style selector aligned with the theme, while allowing manual overrides.
 setPieceStyle(theme.piece);
 try{localStorage.setItem('minichess-theme',theme.id);}catch(e){}
 gallery.querySelectorAll('.theme-card').forEach(card=>{
  const active=card.dataset.themeId===theme.id;
  card.classList.toggle('chosen',active);
  card.setAttribute('aria-pressed',String(active));
 });
}
for(const theme of themes){
 const card=document.createElement('button');card.type='button';card.className='theme-card';card.dataset.themeId=theme.id;
 const preview=document.createElement('span');preview.className='theme-preview preview-'+theme.id;
 const icons=['♜','♚','♔','♖'];
 icons.forEach((icon,i)=>{const tile=document.createElement('span');tile.className='preview-tile '+(i===1||i===2?'tile-dark':'tile-light');tile.textContent=icon;preview.appendChild(tile);});
 const title=document.createElement('strong');title.textContent=theme.name;
 const desc=document.createElement('small');desc.textContent=theme.description;
 card.append(preview,title,desc);card.addEventListener('click',()=>applyTheme(theme.id));gallery.appendChild(card);
}
let initialTheme='classic';try{initialTheme=localStorage.getItem('minichess-theme')||'classic';}catch(e){}
applyTheme(initialTheme);


// 3D board rotation controls. Transform affects only the board, not game coordinates.
const rotatingBoard=document.getElementById('board')||document.getElementById('chessboard');
let rotation=0,tilt=18,autoRotationTimer=null;
function drawRotation(){
 rotatingBoard.style.setProperty('--board-angle',rotation+'deg');
 rotatingBoard.style.setProperty('--board-tilt',tilt+'deg');
 rotatingBoard.style.setProperty('--piece-counter-angle',(-rotation)+'deg');
 document.getElementById('boardRotation').value=Math.round(rotation)%361;
 document.getElementById('boardTilt').value=tilt;
 document.getElementById('rotationValue').textContent=Math.round(rotation)+'°';
 document.getElementById('tiltValue').textContent=tilt+'°';
}
function stopAutoRotation(){if(autoRotationTimer!==null)clearInterval(autoRotationTimer);autoRotationTimer=null;const b=document.getElementById('autoRotate');b.textContent='Auto Rotate';b.setAttribute('aria-pressed','false');}
document.getElementById('boardRotation').addEventListener('input',e=>{stopAutoRotation();rotation=Number(e.target.value);drawRotation();});
document.getElementById('boardTilt').addEventListener('input',e=>{tilt=Number(e.target.value);drawRotation();});
document.getElementById('flipBoard').addEventListener('click',()=>{stopAutoRotation();rotation=(rotation+180)%360;drawRotation();});
document.getElementById('resetView').addEventListener('click',()=>{stopAutoRotation();rotation=0;tilt=18;drawRotation();});
document.getElementById('autoRotate').addEventListener('click',()=>{
 if(autoRotationTimer!==null){stopAutoRotation();return;}
 const b=document.getElementById('autoRotate');b.textContent='Stop Rotation';b.setAttribute('aria-pressed','true');
 autoRotationTimer=setInterval(()=>{rotation=(rotation+1)%360;drawRotation();},70);
});
rotatingBoard.addEventListener('pointerdown',()=>{if(autoRotationTimer!==null)stopAutoRotation();});
drawRotation();
