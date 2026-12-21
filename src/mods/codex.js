(window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){
'use strict';
// Codex: list every animal and secret the mods can discover in the shop's discoveries list,
// so they show as ??? until found and count toward the total.
try{const L=window.SQUID_LIFE||{};
  for(const k in (L.KS||{})){const K=L.KS[k];if(K&&K.rare&&K.name)api.addDisc(K.name,K.rare)}
  for(const s of (L.SEC||[]))if(s&&s.name)api.addDisc('Secret: '+s.name,s.note||'');
  api.addDisc('Whale fall','A dead whale can feed deep-sea life for decades: hagfish and sharks first, then crabs and bone worms, then bacteria.');
}catch(e){console.error(e)}
return{};
});
