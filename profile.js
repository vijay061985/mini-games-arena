"use strict";
const $=id=>document.getElementById(id);
function message(text){$('message').textContent=text;}
async function refresh(){await miniReady;if(!miniCloud){message('Setup needed: edit supabase-config.js with your project URL and publishable key.');return;}
 const {data:{user}}=await miniCloud.auth.getUser();window.miniSession=user?{user}:null;
 $('dashboard').hidden=!user;if(!user)return;
 $('signedIn').textContent='Signed in as '+user.email;
 const {data,error}=await miniCloud.from('player_profiles').select('*').eq('user_id',user.id).maybeSingle();
 if(error){message(error.message);return;}
 $('nickname').value=data?.nickname||'';$('avatar').value=data?.avatar||'🦊';$('bestAbacus').textContent=data?.best_abacus||0;$('miniWins').textContent=data?.mini4_wins||0;$('classicWins').textContent=data?.classic8_wins||0;
}
$('signup').addEventListener('click',async()=>{if(!miniCloud)return message('Configure Supabase first.');const email=$('email').value.trim(),password=$('password').value;if(!email||password.length<8)return message('Enter an email and password of at least 8 characters.');const {error}=await miniCloud.auth.signUp({email,password});message(error?error.message:'Account created. Check your email for a confirmation link if required.');await refresh();});
$('signin').addEventListener('click',async()=>{if(!miniCloud)return message('Configure Supabase first.');const {error}=await miniCloud.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});message(error?error.message:'Signed in successfully.');await refresh();});
$('profileForm').addEventListener('submit',async e=>{e.preventDefault();const user=await miniUser();if(!user)return message('Please sign in first.');const nickname=$('nickname').value.trim();if(nickname.length<2)return message('Use a nickname with at least 2 characters.');const {error}=await miniCloud.from('player_profiles').upsert({user_id:user.id,nickname,avatar:$('avatar').value},{onConflict:'user_id'});message(error?error.message:'Profile saved.');await refresh();});
$('signout').addEventListener('click',async()=>{await miniCloud.auth.signOut();window.miniSession=null;message('Signed out.');await refresh();});
refresh();
