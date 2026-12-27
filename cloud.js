"use strict";
const configured=window.MINI_SUPABASE_URL?.startsWith('https://')&&window.MINI_SUPABASE_PUBLISHABLE_KEY?.startsWith('sb_publishable_');
window.miniCloud=configured?window.supabase.createClient(window.MINI_SUPABASE_URL,window.MINI_SUPABASE_PUBLISHABLE_KEY):null;
window.miniSession=null;
window.miniReady=(async()=>{
 if(!window.miniCloud)return null;
 const {data}=await window.miniCloud.auth.getSession();window.miniSession=data.session;
 if(!data.session&&!location.pathname.endsWith('/profile.html'))location.replace('profile.html');
 return data.session;
})();
window.miniUser=async()=>{await window.miniReady;return window.miniSession?.user||null;};
