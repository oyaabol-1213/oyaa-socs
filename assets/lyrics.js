(function(){
/* filename (without .mp3) : [title, artist]. Fix or fill in artists here. */
var SONGS={
"gdee-alice":["Alice","GDEE"],"GDEE - Loving-Loving (Sa Piling Mo) ft. Uncl Choi (Official Lyric Visualizer)":["Loving-Loving","GDEE"],
"6cyclemind - Upside Down (Lyrics)":["Upside Down","6cyclemind"],"Bawat Piyesa (Secret Verse Ver.) (feat. syd hartha)":["Bawat Piyesa","Munimuni"],
"Ben&Ben - Lifetime (Reimagined)":["Lifetime","Ben&Ben"],"Borrowed Time":["Borrowed Time",""],"Chasing Pavements":["Chasing Pavements","Adele"],
"Dito Sa'kin":["Dito Sa'kin",""],"Faouzia - UNETHICAL (Official Music Video)":["UNETHICAL","Faouzia"],"Isa lang":["Isa Lang","Arthur Nery"],
"Kalapastangan":["Kalapastangan","fitterkarma"],"Kung Tayo":["Kung Tayo",""],"Pag-Ibig ay Kanibalismo II":["Pag-ibig ay Kanibalismo II","fitterkarma"],
"Pahintulot":["Pahintulot",""],"Panaginip":["Panaginip",""],"Rebound":["Rebound",""],"Sailor Song":["Sailor Song","Gigi Perez"],"seasons":["seasons",""],
"SHEAN - ako ang bagyo (Official Video)":["ako ang bagyo","SHEAN"],"Skusta Clee - Nasan Ka Na Ba Saucy Island":["Nasan Ka Na Ba","Skusta Clee"],
"Tadhana":["Tadhana","Up Dharma Down"],"The Man Who Can't Be Moved":["The Man Who Can't Be Moved","The Script"],"Umaasa":["Umaasa","Calein"],"Who Knows":["Who Knows","Daniel Caesar"]};
var audio=document.getElementById('background-music'),list=document.getElementById('ly-list'),head=document.getElementById('ly-title');
var lines=[],cur=-1,key='',offset=0,token=0;
function clean(s){return (s||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function msg(t){list.innerHTML='';var p=document.createElement('p');p.textContent=t;list.appendChild(p)}
function parse(t){var out=[];t.split('\n').forEach(function(row){var m,re=/\[(\d+):(\d+(?:\.\d+)?)\]/g,times=[];while((m=re.exec(row)))times.push(m[1]*60+ +m[2]);
 var text=row.replace(/\[[^\]]*\]/g,'').trim();times.forEach(function(s){out.push({t:s,text:text||'♪'})})});return out.sort(function(a,b){return a.t-b.t})}
function show(arr){list.innerHTML='';lines=arr;cur=-1;arr.forEach(function(l){var p=document.createElement('p');p.textContent=l.text;list.appendChild(p)});list.scrollTop=0;tick()}
function duration(){return new Promise(function(ok){if(audio.duration)return ok(audio.duration);audio.preload='metadata';audio.addEventListener('loadedmetadata',function(){ok(audio.duration)},{once:true})})}
function load(){
 var file=decodeURIComponent((audio.getAttribute('src')||'').split('/').pop()).replace(/\.mp3$/i,'');
 if(!file||file===key)return;key=file;var mine=++token,s=SONGS[file]||[file,''];lines=[];
 offset=0;try{offset=+localStorage.getItem('ly:'+file)||0}catch(e){}
 head.textContent=s[0]+(s[1]?' – '+s[1]:'');msg('Loading lyrics…');
 /* your own file wins: assets/lyrics/<same name as the song>.lrc */
 fetch('assets/lyrics/'+encodeURIComponent(file)+'.lrc').then(function(r){return r.ok?r.text():null}).catch(function(){return null}).then(function(own){
  if(mine!==token)return;if(own)return show(parse(own));
  return Promise.all([fetch('https://lrclib.net/api/search?q='+encodeURIComponent(s[0]+' '+s[1])).then(function(r){return r.json()}),duration()]).then(function(v){
   if(mine!==token)return;var dur=v[1],limit=s[1]?4:2;
   var hit=v[0].filter(function(h){var a=clean(h.artistName),b=clean(s[1]);return h.syncedLyrics&&clean(h.trackName).indexOf(clean(s[0]))>-1&&(!b||a.indexOf(b)>-1)&&Math.abs(h.duration-dur)<=limit})
    .sort(function(a,b){return Math.abs(a.duration-dur)-Math.abs(b.duration-dur)})[0];
   if(!hit)return msg('No synced lyrics found for this version.');
   head.textContent=s[0]+' – '+hit.artistName;show(parse(hit.syncedLyrics));
  });
 }).catch(function(){if(mine===token){key='';msg('Couldn’t load lyrics. Press play to try again.')}});
}
function tick(){var t=audio.currentTime+offset,i=-1;while(i+1<lines.length&&lines[i+1].t<=t)i++;if(i===cur)return;
 if(list.children[cur])list.children[cur].className='';cur=i;var p=list.children[i];if(p){p.className='on';list.scrollTo({top:p.offsetTop-list.clientHeight/2+p.offsetHeight/2,behavior:'smooth'})}else list.scrollTop=0}
function nudge(d){offset+=d;try{localStorage.setItem('ly:'+key,offset)}catch(e){}cur=-2;tick()}
document.getElementById('ly-early').onclick=function(){nudge(.5)};document.getElementById('ly-late').onclick=function(){nudge(-.5)};
audio.addEventListener('timeupdate',tick);audio.addEventListener('loadstart',load);audio.addEventListener('play',load);load();
/* end the lyrics box where the YouTube line starts, so mini games line up with it */
var box=document.getElementById('lyrics'),yt=document.querySelectorAll('#lines a.line')[2];
function fit(){box.style.height=innerWidth>=1050?Math.max(220,yt.getBoundingClientRect().top-box.getBoundingClientRect().top-16)+'px':''}
addEventListener('resize',fit);document.fonts.ready.then(fit);fit();
new MutationObserver(fit).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
