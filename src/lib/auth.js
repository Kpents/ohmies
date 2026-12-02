// Consume credentials only in app memory, remove them from the URL immediately,
// and verify the user with Supabase before creating a browser session.
export function emailFailure(status,body={}){
  const emailLimit=body.code==='over_email_send_rate_limit'||/email.*rate.*limit/i.test(body.msg||body.error_description||'');
  if(emailLimit)return {wait:3600000,message:'The email service has reached its sending limit. Allow about an hour before trying again; the exact reset time is set by the service. Your guest labs and notebook still work.'};
  if(status===429)return {wait:60000,message:'Too many sign-in requests. Wait a minute before trying again.'};
  return {wait:0,message:status>=500?'The sign-in service is unavailable. Please try later. Your guest progress is safe.':'The sign-in request could not be completed. Check your email address and try again.'};
}
export function resendLabel(until,now=Date.now()){
  const seconds=Math.ceil((until-now)/1000);
  return seconds>0?`Try again in ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`:'Email me a sign-in link';
}
export function captureAuthCallback(location,history){
  const url=new URL(location.href),hash=new URLSearchParams(url.hash.slice(1));
  const token=hash.get('access_token'),tokenHash=url.searchParams.get('token_hash');
  const error=hash.get('error')||url.searchParams.get('error');
  if(!token&&!tokenHash&&!error)return null;
  const callback={accessToken:token,refreshToken:hash.get('refresh_token'),tokenHash,type:url.searchParams.get('type')||'email',error:!!error};
  for(const key of ['token_hash','type','error','error_code','error_description'])url.searchParams.delete(key);
  history.replaceState(null,'',url.pathname+url.search);
  return callback;
}
export async function completeAuthCallback(callback,config,fetchImpl=fetch){
  if(!callback||callback.error||!config.authConfigured)throw new Error('This sign-in link could not be completed. Request a fresh link from Profile.');
  const base=config.supabaseUrl.replace(/\/$/,'');
  if(callback.tokenHash){
    if(!['email','signup','magiclink'].includes(callback.type))throw new Error('This link is not an Ohmies sign-in link.');
    const r=await fetchImpl(base+'/auth/v1/verify',{method:'POST',headers:{apikey:config.supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({token_hash:callback.tokenHash,type:callback.type})});
    if(!r.ok)throw new Error('The sign-in link expired or was already used. Request a fresh link.');
    const result=await r.json();
    if(!result.access_token||!result.user?.id)throw new Error('The sign-in response was incomplete. Please try again.');
    return result;
  }
  const r=await fetchImpl(base+'/auth/v1/user',{headers:{apikey:config.supabaseAnonKey,Authorization:'Bearer '+callback.accessToken}});
  if(!r.ok)throw new Error('The sign-in link expired or was already used. Request a fresh link.');
  const user=await r.json();
  if(typeof user.id!=='string'||!user.id)throw new Error('The account could not be verified. Please sign in again.');
  return {access_token:callback.accessToken,refresh_token:callback.refreshToken,user};
}
