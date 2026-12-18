'use strict';
const canvas=document.querySelector('#lane'),ctx=canvas.getContext('2d');
const reel=document.querySelector('.reel'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pending=false;
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
function draw(){
 pending=false;if(!ctx)return;
 const box=canvas.getBoundingClientRect(),w=box.width,h=box.height;if(!w||!h)return;
 const d=Math.min(devicePixelRatio||1,2),pw=Math.round(w*d),ph=Math.round(h*d);
 if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
 ctx.setTransform(d,0,0,d,0,0);
 const total=reel.offsetHeight-canvas.offsetHeight;
 const p=reduced.matches?0:clamp((74-reel.getBoundingClientRect().top)/Math.max(total,1));
 const t=clamp(p/.72),impact=clamp((p-.72)/.25),mob=w<720,cx=w*(mob?.59:.75),hy=h*(mob?.32:.42),base=h*.995,near=w*(mob?.72:.69),far=w*(mob?.095:.08);
 const glow=ctx.createRadialGradient(cx,hy,5,cx,hy,w*.58);glow.addColorStop(0,'#784a4b');glow.addColorStop(.38,'#352337');glow.addColorStop(1,'#14121a');
 ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 function shape(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
 const floor=ctx.createLinearGradient(0,hy,0,base);floor.addColorStop(0,'#ebaa75');floor.addColorStop(.26,'#875741');floor.addColorStop(1,'#36222d');
 shape([[cx-far*1.22,hy],[cx+far*1.22,hy],[cx+near*1.05,base],[cx-near*1.05,base]],'#24202c');
 shape([[cx-far,hy],[cx+far,hy],[cx+near,base],[cx-near,base]],floor);
 ctx.strokeStyle='#ffcb8666';ctx.lineWidth=1;
 for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(cx+far*i/8,hy);ctx.lineTo(cx+near*i/8,base);ctx.stroke()}
 for(let i=-2;i<=2;i++){const y=hy+(base-hy)*.57,x=cx+i*near*.064;shape([[x-3,y+10],[x,y],[x+3,y+10]],'#ffddae99')}
 ctx.strokeStyle='#ffa969a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-far*1.6,hy-13);ctx.lineTo(cx+far*1.6,hy-13);ctx.stroke();
 function pin(x,y,scale,angle,alpha){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
   const g=ctx.createLinearGradient(-7,0,7,0);g.addColorStop(0,'#c2afbd');g.addColorStop(.43,'#fff5df');g.addColorStop(1,'#e1cbc4');
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-5,0);ctx.bezierCurveTo(-10,-8,-6,-16,-3,-22);ctx.bezierCurveTo(-2,-24,-5,-29,-3,-32);ctx.quadraticCurveTo(0,-37,3,-32);ctx.bezierCurveTo(5,-29,2,-24,3,-22);ctx.bezierCurveTo(6,-16,10,-8,5,0);ctx.closePath();ctx.fill();
   ctx.fillStyle='#be304c';ctx.fillRect(-3,-25,6,2);ctx.fillRect(-3,-21,6,2);ctx.restore();
 }
 const unit=clamp(w/870,.59,1.35);
 for(let row=3;row>=0;row--)for(let i=0;i<=row;i++){
   const off=i-row/2, direction=off===0?(row%2?1:-1):Math.sign(off), scatter=impact*(31+9*row+12*Math.abs(off))*direction;
   pin(cx+(off*(18-row))*unit+scatter,hy+(28-row*6)*unit+impact*(12+row*3),unit*(1-row*.075),impact*direction*(1.2+row*.18),1-impact*.72);
 }
 const depth=(1-t)**1.5, y=hy+14+(base-hy)*(mob?.28:.67)*depth,r=Math.max(2,(10+(mob?33:47)*depth)*unit)*(1-impact*.45),x=cx+Math.sin((1-t)*Math.PI*1.4)*12*depth;
 if(impact<.93){
   ctx.save();ctx.globalAlpha=1-impact*.8;ctx.fillStyle='#24122288';ctx.beginPath();ctx.ellipse(x,y+r*.73,r*1.16,r*.25,0,0,Math.PI*2);ctx.fill();
   const g=ctx.createRadialGradient(x-r*.35,y-r*.47,r*.09,x,y,r);g.addColorStop(0,'#ffc397');g.addColorStop(.38,'#c15769');g.addColorStop(.77,'#761e4c');g.addColorStop(1,'#2f1332');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
   for(const [a,b] of [[-.31,-.27],[.02,-.35],[-.13,.01]]){ctx.fillStyle='#2c142b';ctx.beginPath();ctx.arc(x+r*a,y+r*b,r*.087,0,Math.PI*2);ctx.fill()}ctx.restore();
 }
 canvas.dataset.phase=impact>.15?'strike':t>.1?'roll':'ready';
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(draw)}}
addEventListener('resize',schedule);addEventListener('scroll',schedule,{passive:true});reduced.addEventListener('change',schedule);schedule();
const modal=document.querySelector('#booking'),form=document.querySelector('#form'),stage=document.querySelector('#step'),title=document.querySelector('#modal-title');
const longDate=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}),shortDate=new Intl.DateTimeFormat('fr-FR',{weekday:'short',day:'numeric',month:'numeric'});
const now=()=>{const n=new Date();n.setHours(12,0,0,0);return n};
const dateAt=n=>{const d=now();d.setDate(d.getDate()+n);return d};
let s,trigger;
const slotTimes=['14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00'];
const safeStatus=(msg)=>{const p=document.createElement('p');p.className='error';p.setAttribute('role','alert');p.textContent=msg;stage.append(p)};
const render=()=>{
 title.textContent=s.mode==='lane'?'Réserver une piste':'Organiser un événement';
 if(s.page==='done'){stage.innerHTML='<p role="status"></p><button type="button" data-action="close">Fermer</button>';stage.querySelector('p').textContent=s.mode==='lane'?'Simulation : aucune piste n’a été réservée.':'Simulation : aucune demande envoyée.';stage.querySelector('button').focus();return}
 if(s.page==='review'){
  stage.innerHTML='<h3>Récapitulatif</h3><dl></dl><div class="actions"><button type="button" class="secondary" data-action="back">Modifier</button><button type="submit">Simuler l’envoi</button></div>';
  const entries=s.mode==='lane'?[['Date',longDate.format(dateAt(s.day))],['Heure',s.slot.replace(':',' h ')],['Joueurs',s.players]]:[['Événement',s.kind],['Organisateur',s.org],['Contact',s.contact],['Date',s.date],['Participants',s.people],['Formule',s.option]];
  for(const [key,val] of entries){const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=val;div.append(dt,dd);stage.querySelector('dl').append(div)}stage.querySelector('h3').tabIndex=-1;stage.querySelector('h3').focus();return;
 }
 if(s.mode==='lane'){
 stage.innerHTML='<label for="players">Nombre de joueurs</label><select id="players" name="players">'+Array.from({length:8},(_,i)=>'<option>'+(i+1)+'</option>').join('')+'</select><h3 id="date-label">Calendrier des créneaux fictifs</h3><div class="dates" role="group" aria-labelledby="date-label"></div><div class="actions"><button type="button" class="secondary" data-action="prev" aria-label="Semaine précédente">←</button><button type="button" class="secondary" data-action="next" aria-label="Semaine suivante">→</button></div><h3 id="time-label">Choisir une heure</h3><div class="slots" role="group" aria-labelledby="time-label"></div><div class="actions"><button type="submit">Vérifier ma demande</button></div>';
 stage.querySelector('select').value=s.players;
 stage.querySelector('[data-action=prev]').disabled=!s.week;
 stage.querySelector('[data-action=next]').disabled=s.week===7;
 for(let n=s.week*7;n<s.week*7+7;n++){const b=document.createElement('button');b.type='button';b.className='secondary';b.dataset.day=n;b.setAttribute('aria-pressed',String(n===s.day));b.textContent=shortDate.format(dateAt(n));b.setAttribute('aria-label',longDate.format(dateAt(n)));stage.querySelector('.dates').append(b)}
 slotTimes.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=v;b.dataset.slot=v;b.disabled=(i+s.day)%5===0;b.setAttribute('aria-pressed',String(v===s.slot));if(b.disabled)b.setAttribute('aria-label',v+' indisponible en simulation');stage.querySelector('.slots').append(b)});
 }else{
 stage.innerHTML='<label>Événement<select name="kind"><option>Entreprise</option><option>Anniversaire</option><option>Tournoi</option></select></label><label>Organisateur (fictif)<input maxlength="80" name="org" required placeholder="Ex. Équipe Démo"></label><label>Contact (fictif)<input type="email" name="contact" maxlength="120" required placeholder="demo@example.com"></label><label>Date souhaitée<input type="date" name="date" required></label><label>Nombre de participants<input type="number" name="people" min="1" max="200" required></label><label>Formule<select name="option"><option>À définir</option><option>Bowling seul</option><option>Bowling et repas</option></select></label><div class="actions"><button type="submit">Vérifier ma demande</button></div>';
 for(const name of ['kind','org','contact','date','people','option'])if(s[name])form.elements.namedItem(name).value=s[name];
 }
};
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{s={mode:b.dataset.open,page:'edit',week:0,day:0,players:'4',slot:'',kind:b.dataset.kind||'Entreprise'};trigger=b;render();modal.showModal();document.querySelector('#close').focus()}));
document.querySelector('#close').onclick=()=>modal.close();
modal.addEventListener('close',()=>{stage.replaceChildren();s=null;trigger?.focus()});
form.addEventListener('change',e=>{if(e.target.name==='players')s.players=e.target.value});
form.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.action==='close'){modal.close();return}
 if(b.dataset.action==='back'){s.page='edit';render();stage.querySelector('select')?.focus();return}
 if(b.dataset.day!==undefined){s.day=+b.dataset.day;s.slot='';render();stage.querySelector('[data-day="'+s.day+'"]').focus()}
 if(b.dataset.slot){s.slot=b.dataset.slot;render();stage.querySelector('[aria-pressed=true][data-slot]').focus()}
 if(b.dataset.action==='next'||b.dataset.action==='prev'){s.week+=b.dataset.action==='next'?1:-1;s.day=s.week*7;s.slot='';render();stage.querySelector('[aria-pressed=true][data-day]').focus()}
});
form.addEventListener('submit',e=>{
 e.preventDefault();
 if(s.page==='review'){s.page='done';render();return}
 stage.querySelector('.error')?.remove();
 if(s.mode==='lane'&&!s.slot){safeStatus('Choisissez d’abord un créneau fictif.');return}
 if(s.mode==='group')for(const [k,v] of new FormData(form))s[k]=String(v).trim();
 s.page='review';render();
});
