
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
if(typeof Chess==="undefined") {document.getElementById("status").textContent="Chess library failed to load. Check your internet connection.";throw Error("chess.js not loaded");}
const game=new Chess(),$=id=>document.getElementById(id);
const symbols={wk:"♔",wq:"♕",wr:"♖",wb:"♗",wn:"♘",wp:"♙",bk:"♚",bq:"♛",br:"♜",bb:"♝",bn:"♞",bp:"♟"};
const values={p:100,n:320,b:330,r:500,q:900,k:0};
let selected=null,whiteSeconds=300,blackSeconds=300,running=false,timer=null,lastTick=0,timeoutWinner=null,aiTimeout=null,thinking=false,chessResultSaved=false;
const isComputer=()=>$("mode").value==="computer";
const format=s=>{const n=Math.max(0,Math.ceil(s));return `${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;};
function saveChessResult(){if(chessResultSaved)return;let outcome=null;if(timeoutWinner)outcome=timeoutWinner==='White'?'wins':'losses';else if(game.in_checkmate())outcome=game.turn()==='b'?'wins':'losses';else if(game.in_draw())outcome='draws';if(outcome){chessResultSaved=true;window.MiniChessStats?.record('classic8',outcome);}}
function drawClocks(){
 $("whiteTime").textContent=format(whiteSeconds);$("blackTime").textContent=format(blackSeconds);
 for(const [color,id,s] of [["w","whiteClock",whiteSeconds],["b","blackClock",blackSeconds]]){
  $(id).classList.toggle("active",running&&game.turn()===color);$(id).classList.toggle("low",s<=30);
 }
}
function stopTimer(){running=false;if(timer!==null)clearInterval(timer);timer=null;drawClocks();}
function cancelAI(){if(aiTimeout!==null)clearTimeout(aiTimeout);aiTimeout=null;thinking=false;}
function tick(){
 if(!running)return;
 const now=performance.now(),delta=Math.max(0,(now-lastTick)/1000);lastTick=now;
 if(game.turn()==="w")whiteSeconds=Math.max(0,whiteSeconds-delta);else blackSeconds=Math.max(0,blackSeconds-delta);
 if(whiteSeconds===0||blackSeconds===0){timeoutWinner=whiteSeconds===0?"Black":"White";stopTimer();cancelAI();saveChessResult();render();return;}
 drawClocks();
}
function startTimer(){if(running||timeoutWinner||game.game_over()||game.history().length===0)return;running=true;lastTick=performance.now();timer=setInterval(tick,100);drawClocks();}
function status(){
 if(timeoutWinner)return `${timeoutWinner} wins on time!`;
 if(game.in_checkmate())return `Checkmate! ${game.turn()==="w"?"Black":"White"} wins!`;
 if(game.in_draw())return "Game drawn";
 if(thinking)return "Computer thinking...";
 return `${game.turn()==="w"?"White":"Black"} to move${game.in_check()?" - Check!":""}${!running&&game.history().length>0?" (paused)":""}`;
}
function render(){
 const board=$("chessboard");board.replaceChildren();const position=game.board();
 const moves=selected?game.moves({square:selected,verbose:true}):[];
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const name="abcdefgh"[col]+(8-row),piece=position[row][col],btn=document.createElement("button");btn.type="button";
  btn.className=`square ${(row+col)%2===0?"light":"dark"}`;
  if(piece){btn.textContent=pieceSymbol(piece.color,piece.type,symbols[piece.color+piece.type]);btn.classList.add(piece.color==="w"?"white-piece":"black-piece");}
  if(selected===name)btn.classList.add("selected");if(moves.some(m=>m.to===name))btn.classList.add("possible");
  btn.setAttribute("aria-label",`${name}${piece?" "+(piece.color==="w"?"white ":"black ")+piece.type:" empty"}`);
  btn.addEventListener("click",()=>selectSquare(name));board.appendChild(btn);
 }
 $("status").textContent=status();const history=game.history(),list=$("moveHistory");list.replaceChildren();
 for(let i=0;i<history.length;i+=2){const li=document.createElement("li");li.textContent=`${history[i]} ${history[i+1]||""}`;list.appendChild(li);}
 drawClocks();
}
function afterMove(){
 selected=null;
 if(game.game_over()){stopTimer();saveChessResult();}
 else if(!running&&game.history().length===1)startTimer();
 else if(running)lastTick=performance.now();
 render();if(isComputer()&&game.turn()==="b"&&!game.game_over()&&!timeoutWinner)scheduleAI();
}
function selectSquare(name){
 if(timeoutWinner||game.game_over()||thinking||(isComputer()&&game.turn()==="b"))return;
 const piece=game.get(name);
 if(!selected){if(piece&&piece.color===game.turn())selected=name;render();return;}
 const legal=game.moves({square:selected,verbose:true}).some(m=>m.to===name);
 if(legal){
  if(running){tick();if(timeoutWinner)return;}
  const move=game.move({from:selected,to:name,promotion:"q"});if(move){afterMove();return;}
 }
 selected=piece&&piece.color===game.turn()?name:null;render();
}
function evaluate(){
 if(game.in_checkmate())return game.turn()==="b"?-100000:100000;
 if(game.in_draw())return 0;
 let score=0;const b=game.board();
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const x=b[r][c];if(!x)continue;
  const center=(3.5-Math.abs(3.5-c))+(3.5-Math.abs(3.5-r));
  const bonus=(x.type==="p"? (x.color==="b"?r:7-r)*3:0)+(x.type==="n"||x.type==="b"?center*3:0);
  score+=(x.color==="b"?1:-1)*(values[x.type]+bonus);
 }
 return score;
}
function search(depth,alpha,beta){
 if(depth===0||game.game_over())return evaluate();
 const maximizing=game.turn()==="b";let best=maximizing?-Infinity:Infinity;
 const moves=game.moves({verbose:true}).sort((a,b)=>(values[b.captured]||0)-(values[a.captured]||0));
 for(const m of moves){game.move(m);const v=search(depth-1,alpha,beta);game.undo();
  if(maximizing){best=Math.max(best,v);alpha=Math.max(alpha,best);}else{best=Math.min(best,v);beta=Math.min(beta,best);}
  if(beta<=alpha)break;
 }
 return best;
}
function chooseAIMove(){
 const moves=game.moves({verbose:true});if(!moves.length)return null;
 const difficulty=$("difficulty").value;
 if(difficulty==="beginner")return moves[Math.floor(Math.random()*moves.length)];
 const depth=difficulty==="advanced"?2:1;
 let best=-Infinity,candidates=[];
 for(const m of moves){game.move(m);const score=search(depth-1,-Infinity,Infinity);game.undo();
  const jitter=difficulty==="intermediate"?Math.random()*25:Math.random()*0.01;
  const value=score+jitter;
  if(value>best){best=value;candidates=[m];}
 }
 return candidates[0];
}
function scheduleAI(){
 cancelAI();thinking=true;render();
 aiTimeout=setTimeout(()=>{
  aiTimeout=null;
  if(!isComputer()||game.turn()!=="b"||timeoutWinner||game.game_over()){thinking=false;render();return;}
  if(running){tick();if(timeoutWinner)return;}
  const move=chooseAIMove();thinking=false;
  if(move){game.move(move);afterMove();}else render();
 },450);
}
function newGame(){cancelAI();stopTimer();chessResultSaved=false;game.reset();selected=null;timeoutWinner=null;whiteSeconds=Number($("timeControl").value);blackSeconds=whiteSeconds;render();}
$("newGame").addEventListener("click",newGame);
for(const id of ["timeControl","mode","difficulty"])$(id).addEventListener("change",newGame);
$("undo").addEventListener("click",()=>{
 if(timeoutWinner)return;
 if(running){tick();if(timeoutWinner)return;}
 cancelAI();stopTimer();
 if(isComputer()&&game.history().length>0){game.undo();if(game.turn()==="b"&&game.history().length>0)game.undo();}
 else game.undo();selected=null;render();
});
$("pause").addEventListener("click",()=>{if(running){tick();if(timeoutWinner)return;stopTimer();render();}});
$("resume").addEventListener("click",()=>{startTimer();render();});
newGame();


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
