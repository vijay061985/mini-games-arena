"use strict";
// Loaded after puzzles.js. Records achievements without changing puzzle generation.
const badgeMilestones=[{count:1,name:'First Puzzle',icon:'🌟'},{count:10,name:'Puzzle Starter',icon:'🥉'},{count:25,name:'Brain Builder',icon:'🥈'},{count:50,name:'Puzzle Master',icon:'🥇'},{count:100,name:'Puzzle Champion',icon:'🏆'}];
const badgePanel=document.createElement('section');badgePanel.className='badge-panel';badgePanel.innerHTML='<h2>🎖️ My Achievements</h2><p id="badgeProgress">Sign in to see your achievements.</p><div id="badgeGrid"></div><p><a href="puzzle-leaderboard.html">🏆 View Puzzle Leaderboard</a></p>';
document.querySelector('main').appendChild(badgePanel);
let totalSolved=0,profileLoaded=false;
async function loadBadges(){await window.miniReady;const user=await window.miniUser();if(!user||!window.miniCloud)return;const {data,error}=await miniCloud.from('player_profiles').select('puzzle_total_solved').eq('user_id',user.id).maybeSingle();if(error||!data)return;totalSolved=data.puzzle_total_solved||0;profileLoaded=true;renderBadges();}
function renderBadges(){document.getElementById('badgeProgress').textContent=`Total puzzles solved: ${totalSolved}`;const grid=document.getElementById('badgeGrid');grid.replaceChildren();for(const b of badgeMilestones){const card=document.createElement('div');card.className='badge-card'+(totalSolved>=b.count?' earned':'');const icon=document.createElement('span');icon.textContent=b.icon;const label=document.createElement('strong');label.textContent=b.name;const desc=document.createElement('small');desc.textContent=`${b.count} solved`;card.append(icon,label,desc);grid.appendChild(card);}}
let saving=Promise.resolve();
async function recordPuzzle(){await window.miniReady;const user=await window.miniUser();if(!user||!miniCloud)return;const {data,error}=await miniCloud.from('player_profiles').select('puzzle_total_solved').eq('user_id',user.id).maybeSingle();if(error||!data)return;const next=(data.puzzle_total_solved||0)+1;const {error:saveError}=await miniCloud.from('player_profiles').update({puzzle_total_solved:next}).eq('user_id',user.id);if(!saveError){totalSolved=next;renderBadges();}}
// Existing puzzle engine exposes choose(). Only successful answers earn progress.
const originalChoose=choose;
choose=function(value,button){const correct=!locked&&current&&value===current.answer;originalChoose(value,button);if(correct)saving=saving.then(recordPuzzle).catch(console.warn);};
loadBadges();
