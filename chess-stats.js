"use strict";
window.MiniChessStats={async record(mode,outcome){
 await miniReady;const user=await miniUser();if(!user||!miniCloud)return;
 const field=(mode==='mini4'?'mini4_':'classic8_')+outcome;
 const {data,error}=await miniCloud.from('player_profiles').select('*').eq('user_id',user.id).maybeSingle();if(error||!data)return;
 const patch={user_id:user.id,[field]:(data[field]||0)+1};
 const {error:saveError}=await miniCloud.from('player_profiles').update(patch).eq('user_id',user.id);
 if(saveError)console.warn('Could not save chess result',saveError.message);
}};
