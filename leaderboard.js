"use strict";
const $=id=>document.getElementById(id);
function stats(p,mode){const zero={wins:0,losses:0,draws:0};if(mode!=='all')return {wins:p[mode+'_wins']||0,losses:p[mode+'_losses']||0,draws:p[mode+'_draws']||0};return {wins:(p.mini4_wins||0)+(p.classic8_wins||0),losses:(p.mini4_losses||0)+(p.classic8_losses||0),draws:(p.mini4_draws||0)+(p.classic8_draws||0)};}
async function render(){await miniReady;const body=$('leaderRows');body.replaceChildren();if(!miniCloud)return;
 const {data,error}=await miniCloud.from('player_profiles').select('nickname,avatar,mini4_wins,mini4_losses,mini4_draws,classic8_wins,classic8_losses,classic8_draws');
 if(error){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=5;td.textContent=error.message;tr.appendChild(td);body.appendChild(tr);return;}
 const mode=$('boardMode').value;const profiles=(data||[]).sort((a,b)=>stats(b,mode).wins-stats(a,mode).wins||a.nickname.localeCompare(b.nickname));
 for(const [i,p] of profiles.entries()){const tr=document.createElement('tr'),s=stats(p,mode);[i+1,`${p.avatar} ${p.nickname}`,s.wins,s.losses,s.draws].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td);});body.appendChild(tr);}
}
$('boardMode').addEventListener('change',render);render();
