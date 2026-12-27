"use strict";
const $=id=>document.getElementById(id);
const rods=Array.from({length:5},()=>({upper:false,lower:0}));
const placeNames=['10,000','1,000','100','10','1'];
let target=0,score=0,timeLeft=60,timer=null,timed=false,answered=false,question='',hints=[],hintIndex=0;
const maxTarget=()=>({easy:99,medium:999,hard:99999}[$('difficulty').value]);
function value(){return rods.reduce((sum,r,i)=>sum+(r.upper?5:0)*10**(4-i)+r.lower*10**(4-i),0);}
let lastSavedBest=0;
async function saveBestScore(){
 await miniReady;const user=await miniUser();if(!user||!miniCloud||score<=lastSavedBest)return;
 const {data}=await miniCloud.from('player_profiles').select('best_abacus').eq('user_id',user.id).maybeSingle();
 if(!data||score<=(data.best_abacus||0))return;
 const {error}=await miniCloud.from('player_profiles').update({best_abacus:score}).eq('user_id',user.id);
 if(!error)lastSavedBest=score;
}

function update(){saveBestScore(); $('value').textContent=value().toLocaleString();$('target').textContent=$('operation').value==='number'?target.toLocaleString():'?';$('score').textContent=score;$('time').textContent=timeLeft; }
function draw(){const root=$('abacus');root.replaceChildren();rods.forEach((r,i)=>{
 const rod=document.createElement('div');rod.className='rod';const upper=document.createElement('div');upper.className='upper';
 const top=document.createElement('button');top.type='button';top.className='bead'+(r.upper?' engaged':'');top.setAttribute('aria-label',`Toggle five on ${placeNames[i]} rod`);top.setAttribute('aria-pressed',String(r.upper));top.addEventListener('click',()=>{r.upper=!r.upper;draw();});upper.appendChild(top);
 const lower=document.createElement('div');lower.className='lower';for(let j=0;j<4;j++){const bead=document.createElement('button');bead.type='button';bead.className='bead'+(j<r.lower?' engaged':'');bead.setAttribute('aria-label',`Set ${placeNames[i]} rod lower beads to ${j<r.lower?j:j+1}`);bead.setAttribute('aria-pressed',String(j<r.lower));bead.addEventListener('click',()=>{r.lower=j<r.lower?j:j+1;draw();});lower.appendChild(bead);}
 const label=document.createElement('div');label.className='place';label.textContent=placeNames[i];rod.append(upper,lower,label);root.appendChild(rod);
 });update();}
function clear(){rods.forEach(r=>{r.upper=false;r.lower=0;});draw();}
function rand(min,max){return Math.floor(Math.random()*(max-min+1))+min;}
function createProblem(){
 const max=maxTarget(),operation=$('operation').value;
 if(operation==='number'){
  target=rand(0,max);question=`Set ${target.toLocaleString()} on the abacus`;
  hints=[`Read the number ${target.toLocaleString()} from left to right.`,`Find the ten-thousands, thousands, hundreds, tens and ones columns.`,`For each digit 5–9, move the top bead (5) and then the extra lower beads. For 0–4, use only lower beads.`,`Check each column separately before pressing Check Answer.`];
 }else if(operation==='add'){
  target=rand(0,max);const a=rand(0,target),b=target-a;question=`${a.toLocaleString()} + ${b.toLocaleString()} = ?`;
  hints=[`Start with ${a.toLocaleString()} and add ${b.toLocaleString()}.`,`Break ${b.toLocaleString()} into place values, starting with the largest place.`,`Add each place value. If a column reaches 10, exchange 10 for 1 bead in the next column.`,`Use the top bead for 5 and lower beads for 1 each. Check the total on your abacus.`];
 }else if(operation==='subtract'){
  const a=rand(0,max),b=rand(0,a);target=a-b;question=`${a.toLocaleString()} − ${b.toLocaleString()} = ?`;
  hints=[`Begin with ${a.toLocaleString()} on your abacus.`,`You need to take away ${b.toLocaleString()}. Split it into place values.`,`Subtract one place value at a time. If you cannot take enough from a column, exchange 1 from the next column for 10 here.`,`Check the remaining beads carefully before submitting.`];
 }else if(operation==='multiply'){
  const factorMax=$('difficulty').value==='easy'?9:($('difficulty').value==='medium'?30:99);
  const a=rand(1,factorMax),b=rand(1,Math.min(factorMax,Math.floor(max/a)));
  target=a*b;question=`${a.toLocaleString()} × ${b.toLocaleString()} = ?`;
  hints=[`Multiplication means equal groups: ${a} groups of ${b}, or ${b} groups of ${a}.`,`Try splitting ${b} into tens and ones. Multiply ${a} by each part.`,`Add the partial products together. Remember to carry when a place reaches 10.`,`Show the final total using the correct abacus columns.`];
 }else{
  // Whole-number division with positive divisors, no remainder.
  const divisorMax=$('difficulty').value==='easy'?9:($('difficulty').value==='medium'?12:99);
  const divisor=rand(2,divisorMax);
  const maxQuotient=Math.max(1,Math.floor(max/divisor));
  target=rand(1,maxQuotient);
  question=`${(target*divisor).toLocaleString()} ÷ ${divisor} = ?`;
  hints=[`Division means sharing ${(target*divisor).toLocaleString()} equally into ${divisor} groups.`,`Ask: how many times does ${divisor} fit into the number?`,`Use multiplication facts to find the number of groups. Work from the largest place value down.`,`Represent the number in one group on the abacus. No remainder is needed in this question.`];
 }
}
function newChallenge(){createProblem();answered=false;hintIndex=0;drawHints();clear();$('question').textContent=question;$('feedback').textContent='Solve the question using the beads.';$('feedback').className='';}

function stopTimer(){if(timer!==null)clearInterval(timer);timer=null;timed=false;$('timed').textContent='Start 60s Game';}
function check(){if(timed&&timeLeft<=0)return;if(answered){$('feedback').textContent='Correct! Select Next Number.';return;}if(value()===target){answered=true;score+=10;$('feedback').textContent='✅ Correct! +10 points';$('feedback').className='success';update();if(timed)setTimeout(()=>{if(timed&&timeLeft>0&&answered)newChallenge();},650);}else{$('feedback').textContent=`Not quite. Your abacus shows ${value().toLocaleString()}. Try again.`;$('feedback').className='error';}}
$('newChallenge').addEventListener('click',()=>{stopTimer();score=0;timeLeft=60;newChallenge();});
$('next').addEventListener('click',newChallenge);$('clear').addEventListener('click',clear);$('check').addEventListener('click',check);
for(const id of ['difficulty','operation'])$(id).addEventListener('change',()=>{stopTimer();score=0;timeLeft=60;newChallenge();});
$('timed').addEventListener('click',()=>{if(timed){stopTimer();return;}score=0;timeLeft=60;timed=true;$('timed').textContent='Stop Timer';newChallenge();timer=setInterval(()=>{timeLeft--;update();if(timeLeft<=0){stopTimer();$('feedback').textContent=`⏱ Time's up! Final score: ${score}`;$('feedback').className='';}},1000);});

function drawHints(){
 const list=$('hintList');list.replaceChildren();
 for(let i=0;i<hintIndex;i++){const li=document.createElement('li');li.textContent=hints[i];list.appendChild(li);}
 $('showHint').disabled=hintIndex>=hints.length;
 $('showHint').textContent=hintIndex>=hints.length?'All Hints Shown':'Show Next Hint';
}
$('showHint').addEventListener('click',()=>{hintIndex=Math.min(hints.length,hintIndex+1);drawHints();});
$('restartHints').addEventListener('click',()=>{hintIndex=0;drawHints();});

newChallenge();
