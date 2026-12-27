const $=id=>document.getElementById(id),fmt=(x,n=1)=>x.toFixed(n).replace('.',','),clamp=(x,m=100)=>Math.min(m,Math.max(0,x));
let t,h,w,u,z,auto,run,trial,log,base,prev,acc;
const opening=()=>auto?clamp(50+5*(w-h)):u;
function sample(){
 let y=opening(),q=y/10,a=h<=0?Math.min(q,z):z;
 log.push({t,h,w,y,q,z,a,auto});
}
function start(v){run=v;prev=performance.now();document.body.classList.toggle('running',v);$('play').textContent=v?'Ⅱ Pause':'▶ Start'}
function reset(){t=0;h=w=u=50;z=5;auto=trial=false;log=[];base=acc=0;start(false);sample();paint()}
function step(){
 let k=log.at(-1);h=clamp(h+(k.q-k.a)*.05);t=+(t+.05).toFixed(2);
 if(trial&&[3,13,20].includes(t)){
 sample();if(t===3)u=70;if(t===13)u=50;if(t===20){trial=false;start(false)}
 }
 sample()
}
function frame(now){
 if(run){acc+=Math.min(.5,(now-prev)/1000);prev=now;let changed=false;while(acc>=.05&&run){step();acc-=.05;changed=true}if(changed)paint()}
 requestAnimationFrame(frame)
}
function plot(id,max,keys,colors,unit){
 let end=base+Math.max(20,Math.ceil((t-base)/5)*5),begin=end-20;
 let X=v=>45+(v-begin)*19,Y=v=>142-116*v/max;
 let s='<text x="4" y="15">'+unit+'</text>';
 for(let i=0;i<=4;i++){
 let v=i*max/4,x=X(begin+i*5),y=Y(v);
 s+='<path stroke="#d3dfe2" d="M45 '+y+'H425 M'+x+' 26V142"/><text x="36" text-anchor="end" y="'+(y+5)+'">'+fmt(v,v%1?1:0)+'</text><text x="'+x+'" y="162" text-anchor="middle">'+fmt(begin+i*5,Number.isInteger(begin)?0:2)+'</text>'
 }
 s+='<text x="445" y="162">s</text>';
 let j=log.length-1;while(j>0&&log[j-1].t>=begin)j--;
 let data=log.slice(j);
 keys.forEach((key,i)=>{
 let points=data.map(k=>X(k.t).toFixed(1)+','+Y(k[key]).toFixed(2)).join(' ');
 s+='<polyline fill="none" stroke="'+colors[i]+'" stroke-width="'+(i?2.4:3.6)+'" stroke-dasharray="'+(i?'7 5':'none')+'" points="'+points+'"/><circle fill="'+colors[i]+'" cx="'+X(t)+'" cy="'+Y(data.at(-1)[key])+'" r="'+(i?3:5)+'"/>'
 });$(id).innerHTML=s
}
function diagram(){
 let s='<defs><marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#284855"/></marker></defs>';
 function txt(x,y,l){s+='<text text-anchor="middle" x="'+x+'" y="'+y+'">'+l+'</text>'}
 function block(x,y,l){s+='<rect x="'+(x-79)+'" y="'+(y-24)+'" width="158" height="48" rx="6" fill="#e1f1ef" stroke="#38716f"/>';txt(x,y+6,l)}
 function a(d){s+='<path fill="none" stroke="#284855" stroke-width="2" marker-end="url(#tip)" d="'+d+'"/>'}
 if(auto){txt(42,59,'w');a('M20 78H108');s+='<circle cx="128" cy="78" r="20" fill="white" stroke="#173241"/>';txt(128,84,'Σ');txt(101,68,'+');txt(149,116,'−');txt(184,67,'e');a('M148 78H221');block(300,78,'P-Regler')}
 else block(300,78,'Handvorgabe');
 a('M379 78H471');txt(425,65,'y');block(550,78,'Zulaufventil');a('M629 78H751');txt(690,65,'Zulauf');block(830,78,'Behälter');a('M909 78H1030');txt(980,66,'x · Höhe');txt(830,18,'z · Entnahme');a('M830 25V54');a('M958 78V161H629');block(550,161,'Sensor');
 if(auto)a('M471 161H128V98');else{a('M471 161H379');block(300,161,'Anzeige')}
 $('diagram').innerHTML=s;$('loopNote').textContent=auto?'Der Regler vergleicht Soll- und Isthöhe. Die gemessene Höhe wird am Vergleich abgezogen.':'Der Sensor zeigt die Höhe an. Die Messung verändert die Ventilstellung nicht automatisch.'
}
function paint(){
 let k=log.at(-1),y=308-h*2.2,b=308-w*2.2;
 $('level').setAttribute('y',y);$('level').setAttribute('height',308-y);$('surface').setAttribute('d','M92 '+y+'H341');$('jet').setAttribute('d','M170 79V'+y);$('jet').setAttribute('stroke-width',k.q*1.35);
 $('pipe').style.opacity=k.q?1:0;$('outpipe').style.opacity=k.a?1:0;
 $('sensor').setAttribute('d','M297 88V'+y);$('target').setAttribute('d','M92 '+b+'H350');$('targetLabel').setAttribute('y',b+5);
 for(let [id,val] of Object.entries({wm:w+' cm',xm:fmt(h)+' cm',em:fmt(w-h)+' cm',uy:fmt(k.y,auto?1:0)+' %',zo:fmt(z)+' l/s',wo:w+' cm',inText:fmt(k.q)+' l/s',time:fmt(t)+' s',status:h>=100&&k.q>z?'Überlauf':h<=0&&z>k.q?'Leer · Entnahme begrenzt':trial?(t<3?'Vorlauf':t<13?'Sprung':'Nachlauf'):(run?'Läuft':'Pausiert')}))$(id).textContent=val;
 $('u').value=k.y;$('z').value=z;$('w').value=w;
 $('u').disabled=auto||trial;for(let id of ['z','w','manual','auto','clear'])$(id).disabled=trial;
 $('auto').setAttribute('aria-pressed',auto);$('manual').setAttribute('aria-pressed',!auto);
 $('modeHint').textContent=auto?'Der P-Regler stellt das Ventil anhand der Abweichung w − x.':'Sie stellen das Ventil selbst. Der Sollwert dient als Markierung.';
 $('step').textContent=trial?'Versuch abbrechen':'Stellgrößensprung starten';
 $('stepHint').textContent='Neuer Versuch im Handbetrieb ab 50 cm. Nach 3 s öffnet das Ventil von 50 auf 70 %, nach weiteren 10 s zurück auf 50 %. Ende bei 20 s.';
 plot('heightPlot',100,['h','w'],['#087f7c','#2c60b0'],'cm');plot('ratePlot',10,['q','a'],['#a45e06','#604591'],'l/s');
}
$('ticks').innerHTML=Array.from({length:11},(_,i)=>'<path d="M77 '+(308-i*22)+'h10" stroke="#456"/><text text-anchor="end" x="70" y="'+(313-i*22)+'">'+i*10+'</text>').join('')+'<text x="46" y="66">cm</text>';
function change(){sample();diagram();paint()}
$('play').onclick=()=>{start(!run);paint()};$('reset').onclick=()=>{reset();diagram()};
$('manual').onclick=()=>{if(auto)u=Math.round(opening());auto=false;change()};$('auto').onclick=()=>{auto=true;change()};
$('u').oninput=e=>{u=+e.target.value;change()};$('w').oninput=e=>{w=+e.target.value;change()};$('z').oninput=e=>{z=+e.target.value;change()};
$('clear').onclick=()=>{log=[];base=t;sample();paint()};
$('step').onclick=()=>{if(trial){trial=false;start(false);paint();return}reset();trial=true;diagram();start(true);paint()};
$('csv').onclick=()=>{let data=['Zeit_s;Hoehe_cm;Soll_cm;Ventil_Prozent;Zulauf_l_s;Entnahme_Soll_l_s;Entnahme_Ist_l_s;Betrieb',...log.map(k=>[k.t,k.h,k.w,k.y,k.q,k.z,k.a].map(v=>fmt(v,3)).join(';')+';'+(k.auto?'Automatik':'Hand'))];let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+data.join('\r\n')],{type:'text/csv'}));a.download='FTS_Fuellstand.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('link').onclick=()=>$('qr').showModal();$('close').onclick=()=>$('qr').close();$('beam').onclick=()=>{$('beam').setAttribute('aria-pressed',document.body.classList.toggle('project'))};
function tab(id){if(id!=='lab'){start(false);paint()}for(let btn of document.querySelectorAll('[data-tab]')){let on=id===btn.dataset.tab;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',on);$(btn.dataset.tab).hidden=!on}}
document.querySelectorAll('[data-tab]').forEach(btn=>btn.onclick=()=>tab(btn.dataset.tab));
reset();diagram();requestAnimationFrame(frame);
const jobs=[
['Bauteile zuordnen','Ordnen Sie w, x, y und z der Anlage zu. Zeichnen Sie den Signalweg im Handbetrieb. Prüfen Sie Ihre Skizze anschließend mit dem Signalflussplan.','Wo endet das Sensorsignal?','w ist die Sollhöhe, x die gemessene Höhe, y die Ventilöffnung und z die Entnahme. Im Handbetrieb endet der Messweg an der Anzeige.'],
['Pegel halten','Starten Sie den Handbetrieb. Erhöhen Sie die Entnahme auf 7 l/s. Halten Sie zuerst den Pegel an und bringen Sie ihn dann wieder auf 50 cm. Notieren Sie die Ventilstellungen.','Vergleichen Sie beide Durchflüsse.','70 % halten die aktuelle Höhe. Zum Anheben brauchen Sie vorübergehend mehr als 70 %. Kehren Sie bei 50 cm auf 70 % zurück.'],
['Stellgrößensprung untersuchen','Skizzieren Sie die erwartete Höhe vor dem Start. Beobachten Sie den Sprung von 50 auf 70 % und zurück. Lesen Sie die Höhen bei 3, 13 und 20 s ab. Begründen Sie die Steigung.','Ein Liter bewirkt einen Zentimeter Höhenänderung.','50 cm, 70 cm, 70 cm. Zehn Sekunden lang fließen netto 2 l/s zu. Danach sind beide Ströme wieder gleich. Die Strecke zeigt im Arbeitsbereich I-Verhalten.'],
['Rückführung schließen','Starten Sie in Automatik. Ändern Sie die Entnahme von 5 auf 7 l/s. Wie reagieren Höhe und Ventil? Vergleichen Sie die beiden Signalflusspläne. Erreicht der Pegel wieder genau 50 cm?','Welche Abweichung braucht der P-Regler, um das Ventil dauerhaft weiter zu öffnen?','Die Höhe fällt, die positive Abweichung öffnet das Ventil weiter. Bei 46 cm liefert der Regler 70 %. Es bleiben 4 cm Abweichung.']
];
$('missions').innerHTML=jobs.map(([name,task,hint,answer],i)=>'<article class="card"><h3>0'+(i+1)+' · '+name+'</h3><p>'+task+'</p><button class="primary" data-job="'+i+'">'+(i===2?'Sprungversuch starten':'Versuch vorbereiten')+'</button><details><summary>Hinweis</summary>'+hint+'</details><details><summary>Nach dem Versuch vergleichen</summary>'+answer+'</details></article>').join('');
document.querySelectorAll('[data-job]').forEach(btn=>btn.onclick=()=>{let i=+btn.dataset.job;tab('lab');$('reset').click();$('loop').open=false;if(i===2)$('step').click();if(i===3)$('auto').click();window.scrollTo(0,0)});
const quiz=[
['Was ist die Stellgröße in diesem Modell?',['Die Höhe','Die Ventilöffnung','Die Entnahme'],1,'Der Regler oder die Bedienperson stellt das Zulaufventil.'],
['Der Pegel liegt bei 35 cm. Zu- und Ablauf betragen je 6 l/s. Was folgt?',['Die Höhe bleibt bei 35 cm.','Die Höhe steigt auf 50 cm.','Der Behälter läuft leer.'],0,'Die Volumenbilanz ist null.'],
['Bei 40 cm fließen 8 l/s zu und 5 l/s ab. Welche Höhe wird nach 4 s erreicht?',['43 cm','48 cm','52 cm'],2,'3 l/s Überschuss ergeben in vier Sekunden 12 Liter zusätzlich.'],
['Welche Änderung ist eine Störung der Füllstandsregelung?',['Sollhöhe erhöhen','Entnahme erhöhen','Regler öffnet das Ventil'],1,'Die Entnahme wirkt von außen auf die Strecke.'],
['Wie untersuchen Sie die Strecke unabhängig vom Regler?',['Im Handbetrieb die Ventilöffnung sprunghaft ändern und die Höhe messen.','In Automatik die Sollhöhe erhöhen.','Im Handbetrieb nur die Sollmarkierung verschieben.'],0,'Beim Stellgrößensprung bleibt der automatische Eingriff ausgeschaltet. Die Messung läuft weiter.']
];
function renderQuiz(){$('questions').innerHTML=quiz.map(([q,options],i)=>'<article class="card"><h3>'+(i+1)+' · '+q+'</h3>'+options.map((a,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'"> '+a+'</label>').join('')+'<p id="result'+i+'"></p></article>').join('');$('score').textContent=''}
$('grade').onclick=()=>{let total=0;quiz.forEach((q,i)=>{let choice=document.querySelector('input[name=q'+i+']:checked');let ok=choice&&+choice.value===q[2];if(ok)total++;$('result'+i).textContent=choice?(ok?'Richtig. ':'Noch einmal überlegen. ')+q[3]:'Bitte wählen Sie eine Antwort.'});$('score').textContent=total+' von '+quiz.length+' richtig.'};
$('again').onclick=renderQuiz;renderQuiz();

