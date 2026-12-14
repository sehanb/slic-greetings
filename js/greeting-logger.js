/* ---------- Google Sheets: one row per accepted "Generate My Greeting" tap ----------
   Sends From, To, Language and the selected wish to the Google Apps Script web app
   (google-apps-script/Code.gs). The time is added by the script, in Sri Lankan time.
   Fire-and-forget: generation never waits for it, failures are never shown to customers,
   and there are no retries (a retry could create a duplicate row).
   The request is a "simple" cross-origin POST (form-encoded body, no custom headers), so there is no
   CORS preflight. The Apps Script reply is opaque in no-cors mode, so a sent request is only "unconfirmed":
   check the sheet itself to confirm rows arrive. */
const LANG_NAMES={en:'English',si:'Sinhala',ta:'Tamil'};
function recordGreetingGeneration(g){
 const url=CONFIG.sheetsURL;if(!url||!/^https:\/\//.test(url))return; // not configured: skip quietly
 try{
  const body=new URLSearchParams({from:g.from||'',to:g.to||'',language:g.language||'',message:g.message||''});
  fetch(url,{method:'POST',mode:'no-cors',body,keepalive:true,credentials:'omit',cache:'no-store',redirect:'follow'})
   .catch(e=>{if(DEV)console.warn('Greeting log not sent:',e&&e.name)}); // never log names or the message
 }catch(e){if(DEV)console.warn('Greeting log not sent:',e&&e.name)}}
