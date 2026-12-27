'use strict';
const $=id=>document.getElementById(id);
const fmt=(n,d=1)=>n.toFixed(d).replace('.',',');
const ids=['a','b'];
function tank(id,i){
 const color=i?'#2c60b0':'#087f7c';
 let ticks='';
 for(let j=0;j<=100;j+=20) ticks+='<path stroke="#647985" d="M37 '+(220-1.6*j)+'h10"/><text x="33" y="'+(225-1.6*j)+'" text-anchor="end">'+j+'</text>';
 return `<article class="card tank ${id}"><h3>${i?'B · Bodenöffnung':'A · Pumpe'}</h3>
 <strong class="${i?'w':'x'}" id="${id}h"></strong>
 <svg viewBox="0 0 250 270" role="img" aria-label="${i?'Wasserbehälter mit Bodenöffnung':'Wasserbehälter mit Entnahmepumpe'}">
 <defs><linearGradient id="water${id}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".36"/><stop offset="1" stop-color="${color}" stop-opacity=".85"/></linearGradient></defs>
 <path d="M12 30H90V56" class="pipe"/><path id="${id}pipe" d="M12 30H90V56" class="flow"/>
 <path d="M33 18L61 42V18L33 42Z M47 30V9M37 9H57" fill="#fff1d9" stroke="#96580e" stroke-width="2"/>
 <text x="115" y="34" class="y" id="${id}in"></text>
 <rect x="47" y="60" width="172" height="160" fill="#eef5f8"/><rect id="${id}water" x="47" width="172" fill="url(#water${id})"/>
 <path id="${id}jet" stroke="#51acc2"/><path id="${id}surface" stroke="${color}" stroke-width="3"/>
 <path d="M47 140H219" stroke="#344f62" stroke-dasharray="4 5"/>${ticks}
 <path d="M47 57V220H${i?124:219} M${i?142:219} 220H219V57" fill="none" stroke="#465f6d" stroke-width="5"/>
 <path id="${id}out" d="${i?'M133 219V269':'M179 210V247H246'}" class="flow"/>
 ${i?'<path d="M123 223h-15m35 0h15" stroke="#465f6d" stroke-width="3"/>':'<circle cx="181" cy="247" r="18" stroke="#173241" fill="white" stroke-width="2"/><path d="M173 235L196 247L173 259Z" fill="#087f7c"/>'}
 </svg><p id="${id}state"></p><div class="row">Abfluss <b id="${id}q"></b></div><div class="row">Zu − Ab <b id="${id}net"></b></div></article>`;
}
$('pair').innerHTML=ids.map(tank).join('');
let t,a,b,q,mode,running,log,prev,acc;
const limit=h=>Math.max(0,Math.min(100,h));
function snapshot(){
 return {t,a,b,q,oa:a>0?5:Math.min(q,5),ob:5*Math.sqrt(b/50)};
}
function start(on){
 running=on;prev=performance.now();acc=0;
 document.body.classList.toggle('running',on);
}
function reset(){
 start(false);t=0;a=b=50;q=5;mode='ready';log=[snapshot()];
 $('reveal').open=false;$('table').hidden=true;paint();
}
function tick(){
 // One displayed sample every 0.1 s, integrated at 0.01 s.
 for(let i=0;i<10;i++){
  a=limit(a+(q-5)*.01); if(a<1e-9)a=0; if(a>100-1e-9)a=100;
  b=limit(b+(q-5*Math.sqrt(b/50))*.01);
 }
 t=Math.round(t*10+1)/10;log.push(snapshot());
 if(mode==='first'&&t===5){q=5.5;log.push(snapshot())}
 if(mode==='first'&&t===85){mode='hold';start(false)}
 if(t===165){mode='done';start(false)}
}
function frame(now){
 if(running){
  acc+=Math.max(0,Math.min(.25,(now-prev)/1000))*Number($('speed').value);
  prev=now;
  if(acc>=.1){while(acc>=.1&&running){acc-=.1;tick()}paint()}
 }
 requestAnimationFrame(frame);
}
function plot(){
 const X=s=>43+2.7*s, Y=h=>182-1.65*h, Z=v=>279-5.8*v;
 let html='<text x="5" y="211" class="y">Zulauf je Tank in l/s</text><text x="492" y="211" text-anchor="end">Zeit in s</text>';
 for(let v=0;v<=100;v+=20)html+='<path stroke="#d8e2e4" d="M43 '+Y(v)+'h445.5"/><text x="35" y="'+(Y(v)+5)+'" text-anchor="end">'+v+'</text>';
 for(let v of [0,5,10])html+='<path stroke="#d8e2e4" d="M43 '+Z(v)+'h445.5"/><text x="35" y="'+(Z(v)+5)+'" text-anchor="end">'+v+'</text>';
 for(let s of [0,5,25,45,65,85,105,125,145,165])html+='<path stroke="'+([5,85].includes(s)&&mode!=='free'?'#ad742e':'#d8e2e4')+'" stroke-dasharray="4 3" d="M'+X(s)+' 17V182M'+X(s)+' 221V279"/><text x="'+X(s)+'" y="297" text-anchor="'+(s===0?'end':'middle')+'">'+s+'</text>';
 for(let [key,scale,color] of [['a',Y,'#087f7c'],['b',Y,'#2c60b0'],['q',Z,'#a45e06']]){
  let points=log.map(p=>X(p.t).toFixed(2)+','+scale(p[key]).toFixed(2));
  html+='<polyline points="'+points.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="3" '+(key==='b'?'stroke-dasharray="7 4"':'')+'/><circle cx="'+X(t)+'" cy="'+scale(log.at(-1)[key])+'" r="4" fill="'+color+'"/>';
 }
 $('plot').innerHTML=html;
}
function paint(){
 const p=snapshot(),hold=mode==='hold',done=mode==='done',ready=mode==='ready',free=mode==='free';
 $('q').value=q;$('q').disabled=!(ready||free);$('rate').textContent=fmt(q)+' l/s';
 $('time').textContent=fmt(t)+' s';
 $('step').disabled=!(ready||hold);$('step').textContent=hold?'Auf 5 l/s zurückstellen':'Sprungversuch starten';
 $('play').disabled=hold||done;$('play').textContent=done?'Beendet':ready?'Freier Versuch':running?'Pause':'Fortsetzen';
 $('note').textContent=ready?'Erst vermuten, dann starten. Der Sprungversuch beginnt bei 5 l/s und pausiert nach 85 s.':hold?'Pause bei 85 s · Werte notieren und Rollen tauschen. Was geschieht nach dem Zurückstellen?':done?'Versuch beendet · Vergleichen Sie die Höhen und die Abflüsse in der Messwerttabelle.':free?'Freier Versuch · Der Schieberegler verändert beide Zuläufe synchron.':mode==='first'?'Teil 1 · Bei 5 s steigt der Zulauf je Behälter von 5 auf 5,5 l/s.':'Teil 2 · Ab 85 s fließen wieder 5 l/s in jeden Tank.';
 ids.forEach(id=>{
  const h=p[id],out=p['o'+id],y=220-1.6*h,net=q-out;
  $(id+'h').textContent=fmt(h)+' cm';$(id+'q').textContent=fmt(out,2)+' l/s';
  $(id+'net').textContent=(net>.005?'+':'')+fmt(Math.abs(net)<.005?0:net,2)+' l/s';
  $(id+'state').textContent=h===100&&net>0?'Überlauf':h===0&&net===0?'Leer':Math.abs(net)<.005?'Nahezu konstant':net>0?'Pegel steigt':'Pegel sinkt';
  $(id+'water').setAttribute('y',y);$(id+'water').setAttribute('height',1.6*h);
  $(id+'surface').setAttribute('d','M47 '+y+'H219');
  $(id+'in').textContent=fmt(q)+' l/s';
  $(id+'jet').setAttribute('d','M90 55V'+y);$(id+'jet').setAttribute('stroke-width',q*1.6);
  $(id+'pipe').style.opacity=q?1:0;$(id+'out').style.strokeWidth=out*1.8;
 });
 plot();
 $('data').textContent=$('table').hidden?'Messpunkte anzeigen':'Messpunkte ausblenden';
 $('data').setAttribute('aria-expanded',!$('table').hidden);
 if(!$('table').hidden){
  const rows=[...new Map(log.filter(r=>[0,5,25,45,85,105,125,165,t].includes(r.t)).map(r=>[r.t,r])).values()];
  $('table').innerHTML='<table><thead><tr><th>t (s)</th><th>Zulauf (l/s)</th><th>A (cm)</th><th>B (cm)</th><th>Abfluss A (l/s)</th><th>Abfluss B (l/s)</th></tr></thead><tbody>'+rows.map(r=>'<tr>'+Object.values({t:r.t,q:r.q,a:r.a,b:r.b,oa:r.oa,ob:r.ob}).map((n,i)=>'<td>'+fmt(n,i>=4?2:1)+'</td>').join('')+'</tr>').join('')+'</tbody></table><small>Bei einem Sprung gilt der zuletzt eingestellte Zulauf zum jeweiligen Zeitpunkt.</small>';
 }
}
$('step').onclick=()=>{if(mode==='hold'){q=5;mode='second';log.push(snapshot())}else{reset();mode='first'}start(true);paint()};
$('play').onclick=()=>{if(mode==='ready')mode='free';start(!running);paint()};
$('reset').onclick=reset;
$('q').oninput=()=>{q=Number($('q').value);if(!t)log=[];log.push(snapshot());paint()};
$('data').onclick=()=>{$('table').hidden=!$('table').hidden;paint()};
$('csv').onclick=()=>{
 const csv='Zeit_s;Hoehe_A_cm;Hoehe_B_cm;Zulauf_je_Tank_l_s;Abfluss_A_l_s;Abfluss_B_l_s\n'+log.map(p=>Object.values(p).map(n=>fmt(n,4)).join(';')).join('\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));link.download='Tankvergleich.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
$('link').onclick=()=>$('qr').showModal();$('close').onclick=()=>$('qr').close();
$('beam').onclick=()=>$('beam').setAttribute('aria-pressed',document.body.classList.toggle('project'));
function tab(id){
 start(false);paint();
 document.querySelectorAll('[data-tab]').forEach(btn=>{const on=btn.dataset.tab===id;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',on);$(btn.dataset.tab).hidden=!on});
}
document.querySelectorAll('[data-tab]').forEach(btn=>btn.onclick=()=>tab(btn.dataset.tab));
$('back').onclick=()=>tab('lab');
reset();requestAnimationFrame(frame);
const tasks=[
 ['Aufbau prüfen','Beide Tanks stehen bei 50 cm. Je 5 l/s fließen zu und ab. Welchen Unterschied erkennen Sie am Boden? Weshalb bleibt der Regler aus?','Verfolgen Sie, wohin das Sensorsignal geht.'],
 ['Verläufe vermuten','Skizzieren Sie die Pegel für einen Zulauf von 5,5 l/s ab Sekunde 5 bis zur Pause bei 85 s.','Kann sich der Abfluss ändern, obwohl niemand eingreift?'],
 ['Zulauf erhöhen','Wählen Sie „Sprungversuch starten“. Vergleichen Sie die Pegel bei 25, 45 und 85 s. Nutzen Sie „Messpunkte anzeigen“.','Vergleichen Sie den Höhengewinn in zwei gleich langen Zeitabschnitten.'],
 ['Zulauf zurückstellen','Tauschen Sie die Rollen. Skizzieren Sie Ihre Vorhersage. Wählen Sie „Auf 5 l/s zurückstellen“. Ergänzen Sie die Messwerte und die Kurven.','Wie groß sind beide Abflüsse unmittelbar nach dem Zurückstellen?'],
 ['Ergebnisse sichern','Welcher Tank erreicht bei dauerhaft verändertem Zulauf von selbst ein neues Gleichgewicht? Begründen Sie mit der Bilanz.','Ein Liter Überschuss hebt den Pegel um 1 cm. Vergleichen Sie danach die Streckenarten unter dem Diagramm.'],
 ['Auf die Röhre übertragen','Wie prüfen Sie an einer fremden Anlage, ob ein Ausgleich auftritt? Legen Sie Eingriff, Messgröße und Beobachtung fest.','Vergleichen Sie den Verlauf während des Sprungs und nach der Rückkehr.']
];
$('missions').innerHTML=tasks.map(([title,text,hint],i)=>'<article class="card"><h3>'+(i+1)+' · '+title+'</h3>'+text+'<details><summary>Hinweis</summary>'+hint+'</details></article>').join('');
const quiz=[
 ['Warum bleibt der Regler im Versuch aus?',['Damit der Sensor abschaltet.','Damit der Messwert den Zulauf nicht automatisch verändert.','Damit beide Abflüsse konstant bleiben.'],1,'Die Sensoren messen weiter. Nur der automatische Eingriff entfällt.'],
 ['Bei A fließen 5,5 l/s zu und 5 l/s ab. Wie ändert sich die Höhe in 20 s bei 50 cm Startpegel?',['Sie steigt um 10 cm.','Sie steigt um 20 cm.','Sie bleibt gleich.'],0,'0,5 l/s Überschuss ergeben in 20 s zehn zusätzliche Liter.'],
 ['Warum flacht die Kurve von B ab?',['Der Zulauf wird kleiner.','Die Pumpe startet.','Mit der Höhe wächst der Abfluss.'],2,'Der Überschuss wird kleiner, bis sich beide Ströme ausgleichen.'],
 ['Ein Pegel bleibt nach Rückkehr zum alten Zulauf deutlich erhöht. Welches Modell passt hier besser?',['A · Ohne Ausgleich','B · Mit Ausgleich'],0,'Bei A hält die ausgeglichene Bilanz die neu erreichte Höhe.']
];
function renderQuiz(){$('questions').innerHTML=quiz.map(([q,options],i)=>'<article class="card"><h3>'+(i+1)+' · '+q+'</h3>'+options.map((a,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'"> '+a+'</label>').join('')+'<p id="result'+i+'"></p></article>').join('');$('score').textContent=''}
$('grade').onclick=()=>{let total=0;quiz.forEach((q,i)=>{let choice=document.querySelector('input[name=q'+i+']:checked');let ok=choice&&+choice.value===q[2];if(ok)total++;$('result'+i).textContent=choice?(ok?'Richtig. ':'Noch einmal überlegen. ')+q[3]:'Bitte wählen Sie eine Antwort.'});$('score').textContent=total+' von '+quiz.length+' richtig.'};
$('again').onclick=renderQuiz;renderQuiz();
