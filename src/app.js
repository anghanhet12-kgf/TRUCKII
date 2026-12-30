const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,T=THREE;
const X=new DOMParser().parseFromString($('#data').textContent.trim(),'text/xml');
const all=t=>[...X.querySelectorAll(t)],at=(e,k)=>e.getAttribute(k),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('truckii.'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('truckii.'+k,JSON.stringify(v))}catch{}};
const admin=X.querySelector('admin'),emps=all('employee').map(e=>load(at(e,'id'),{id:at(e,'id'),name:at(e,'name'),role:at(e,'role'),phone:'',address:''}));

/* popups */
const M=$('#modal'),open=(h,c='')=>{M.className=c;M.innerHTML=h+'<button id="x">Close</button>';M.open||M.showModal();$('#x').onclick=()=>M.close()};
function login(title,user,pass,done,who){
 open(`<img src="${$('.logo img').src}" alt="TRUCKII logo"><h2>${title}</h2><p class="sub">${esc(who)}</p><label>User ID<input id="u" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Enter your user ID"></label><label>Password<input id="p" type="password" autocomplete="off" placeholder="Enter your password"></label><label><input type="checkbox" id="show">Show password</label><button id="go">Sign in</button><p id="err" role="alert"></p><p class="hint">Demo access: ${esc(user)} / ${esc(pass)}</p>`,'login');
 const go=()=>{if($('#u').value.trim().toLowerCase()===user.toLowerCase()&&$('#p').value===pass)done();else $('#err').textContent='User ID or password does not match.'};
 $('#go').onclick=go;$('#u').onkeydown=$('#p').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
 $('#show').onchange=e=>$('#p').type=e.target.checked?'text':'password';
}
const adminLogin=()=>login('Admin login',at(admin,'user'),at(admin,'pass'),()=>panel(),at(admin,'name'));
const xm=n=>X.querySelector(`module[name="${n}"]`),cols=n=>at(xm(n),'fields').split('|'),rows=n=>load('v2.'+n,[...xm(n).children].map(r=>r.textContent.split('|')));
const xe=e=>X.querySelector(`employee[id="${e.id}"]`),job=e=>load('job.'+e.id,{salary:+at(xe(e),'salary'),work:at(xe(e),'work'),done:false,leave:''});
const rs=v=>'₹'+Math.round(+v||0).toLocaleString('en-IN'),sum=(n,i)=>rows(n).reduce((a,r)=>a+(+r[i]||0),0);
const card=(h,b)=>`<article><h3>${h}</h3>${b}</article>`,grid=(h,w='')=>`<div class="cards ${w}">${h}</div>`,kpis=a=>grid(a.map(([l,v])=>`<article class="kpi"><b>${esc(v)}</b>${l}</article>`).join(''));
const table=(h,r)=>`<div class="scroll"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(q=>`<tr>${q.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||'<tr><td>No records yet.</td></tr>'}</table></div>`;
const bars=d=>{const m=Math.max(1,...d.map(x=>x[1]));return d.map(([l,v])=>`<div class="bar"><span>${esc(l)}</span><i style="width:${v/m*45}%"></i>${rs(v)}</div>`).join('')};
const editor=n=>card(n,table(cols(n),rows(n))+`<div class="add">${cols(n).map(c=>`<input data-m="${n}" placeholder="${c}">`).join('')}<button data-add="${n}">Add record</button></div>`);
const money=()=>{const rev=sum('Trips',5),fuel=sum('Fuel',3),mt=sum('Maintenance',3),ex=sum('Expenses',2);return{rev,fuel,mt,ex,profit:rev-fuel-mt-ex}};
const notices=()=>load('notices',['Safety meeting on 2 January at 10 am.']);
const kept={},lastE={};let lastA=0;
function shell(sub,items,cur,html,go){
 if(!(M.open&&M.className==='dash')){
  open(`<aside><div class="brand"><img src="${$('.logo img').src}" alt="TRUCKII logo"></div>${items.map((n,i)=>`<button data-go="${i}">${n}</button>`).join('')}</aside><div class="main"></div>`,'dash');
  $$('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))}
 const m=$('.dash .main');if(m.dataset.cur)kept[sub+m.dataset.cur]=m.scrollTop;
 m.innerHTML=`<h2>${items[cur]}</h2><p>${esc(sub)}</p>${html}`;m.dataset.cur=cur;m.scrollTop=kept[sub+cur]||0;
 $$('[data-go]').forEach((b,i)=>b.classList.toggle('on',i===cur))}

/* admin only */
function panel(i=lastA){lastA=i;
 const items=['Operations dashboard','Vehicles','Drivers','Trips','Maintenance','Fuel & expenses','Fleet digital twin','Reports','Notifications','Team & pay','Settings'],m=money(),v=rows('Vehicles'),again=()=>panel(i);
 const count=s=>v.filter(r=>r[2]===s).length,a=count('On trip')/v.length*100,b=a+count('Available')/v.length*100;
 const page=[
 ()=>kpis([['Vehicles',v.length],['On trip',count('On trip')],['Drivers',rows('Drivers').length],['Revenue',rs(m.rev)],['Running cost',rs(m.rev-m.profit)],['Profit',rs(m.profit)]])+grid(card('Revenue by trip',bars(rows('Trips').map(r=>[r[1],+r[5]||0])))+card('Vehicle status',`<div class="donut" style="background:conic-gradient(#a3151c 0 ${a}%,#64748b 0 ${b}%,#cbd5e1 0)"></div><p>Red: on trip ${count('On trip')}. Grey: available ${count('Available')}. Light grey: other ${v.length-count('On trip')-count('Available')}.</p>`)+card('Cost split',bars([['Fuel',m.fuel],['Maintenance',m.mt],['Expenses',m.ex]])),'wide'),
 ()=>editor('Vehicles'),()=>editor('Drivers'),()=>editor('Trips'),()=>editor('Maintenance'),
 ()=>card('Spend',bars([['Fuel',m.fuel],['Expenses',m.ex]]))+editor('Fuel')+editor('Expenses'),
 ()=>grid(v.map(r=>card(esc(r[0]),`<div class="road"><img src="${$('.logo img').src}" alt="" class="${r[2]==='On trip'?'run':''}"></div><p>${esc(r[1])}, ${esc(r[2])}<br>${esc(r[3])} km</p>Fuel ${esc(r[4])}%<meter min="0" max="100" low="30" high="60" optimum="90" value="${+r[4]||0}"></meter>`)).join(''),'wide'),
 ()=>kpis([['Revenue',rs(m.rev)],['Profit',rs(m.profit)]])+card('Cost by vehicle',table(['Plate','Fuel','Maintenance','Total'],v.map(r=>{const t=(n,j)=>rows(n).filter(x=>x[0]===r[0]).reduce((s,x)=>s+(+x[j]||0),0),f=t('Fuel',3),k=t('Maintenance',3);return[r[0],rs(f),rs(k),rs(f+k)]}))),
 ()=>card('Alerts',table(['Alert'],[...v.filter(r=>+r[4]<30).map(r=>[r[0]+' is low on fuel']),...rows('Maintenance').filter(r=>r[4]==='Due').map(r=>[r[0]+': '+r[1]+' due '+r[2]]),...rows('Drivers').filter(r=>(new Date(r[2])-Date.now())/864e5<60).map(r=>[r[0]+': licence expires '+r[2]]),...emps.filter(e=>job(e).leave).map(e=>[e.name+' asked for leave: '+job(e).leave])]))+card('Post a notice to employees',`<input id="note" placeholder="Notice"><button id="post">Post notice</button>`+table(['Posted'],notices().map(n=>[n]))),
 ()=>grid(emps.map(e=>{const j=job(e);return card(esc(e.name+', '+e.role),`<label>Monthly salary<input id="s${e.id}" type="number" value="${+j.salary}"></label><label>Assigned work<input id="w${e.id}" value="${esc(j.work)}"></label><p>${j.done?'Work marked done':'Work pending'}</p><button data-save="${e.id}">Save</button>`)}).join(''),'wide'),
 ()=>card('Settings',`<p>Colours follow India time, the same as the website.</p><button id="reset">Reset sample data</button>`)];
 shell('Signed in as '+at(admin,'name')+', admin',items,i,page[i](),panel);
 $$('[data-add]').forEach(x=>x.onclick=()=>{const n=x.dataset.add,q=$$(`[data-m="${n}"]`).map(y=>y.value.trim());if(q.some(Boolean)){save('v2.'+n,[...rows(n),q]);again()}});
 $$('[data-save]').forEach(x=>x.onclick=()=>{const id=x.dataset.save,e=emps.find(y=>y.id===id),j=job(e),w=$('#w'+id).value.trim();save('job.'+id,{...j,salary:+$('#s'+id).value,work:w,done:w===j.work&&j.done});again()});
 $('#post')?.addEventListener('click',()=>{const t=$('#note').value.trim();if(t){save('notices',[t,...notices()]);again()}});
 $('#reset')?.addEventListener('click',()=>{try{Object.keys(localStorage).filter(k=>/^truckii\.(v2|job|notices)/.test(k)).forEach(k=>localStorage.removeItem(k))}catch{}panel(0)});
}

/* employee: own records only */
function profile(e,i=lastE[e.id]||0){lastE[e.id]=i;
 const items=['My overview','My trips','My pay','My work','Leave request','Notices','My details'],j=job(e),name=at(xe(e),'name'),trips=rows('Trips').filter(r=>r[2]===name),km=trips.reduce((a,r)=>a+(+r[4]||0),0),extra=km*3,lic=rows('Drivers').find(r=>r[0]===name),put_=o=>{save('job.'+e.id,{...j,...o});profile(e,i)};
 const page=[
 ()=>kpis([['Trips',trips.length],['Km driven',km],['Pay this month',rs(j.salary+extra)],['Work',j.done?'Done':'Pending']])+card('Today',`<p>${esc(j.work)}</p>${lic?`<p>Licence valid until ${esc(lic[2])}</p>`:''}`),
 ()=>card('My trips',table(['From','To','Date','Km','Status'],trips.map(r=>[r[0],r[1],r[3],r[4],r[6]]))),
 ()=>card('My pay',bars([['Salary',j.salary],['Trip allowance',extra]])+`<p><b>Total ${rs(j.salary+extra)}</b>. Allowance is ₹3 for each km.</p>`),
 ()=>card('Work from admin',`<p>${esc(j.work)}</p><button id="done">${j.done?'Done':'Mark as done'}</button>`),
 ()=>card('Ask for leave',`<input id="ld" type="date"><input id="lr" placeholder="Reason"><button id="lv">Send request</button><p>${j.leave?'Sent: '+esc(j.leave):'No request sent.'}</p>`),
 ()=>card('Company notices',table(['Notice'],notices().map(n=>[n]))),
 ()=>card('My details',`<p>${esc(e.name)}, ${esc(e.id)}, ${esc(e.role)}</p><label>Phone<input id="ph" value="${esc(e.phone)}"></label><label>Address<input id="ad" value="${esc(e.address)}"></label><button id="sv">Save details</button>`)];
 shell('Signed in as '+e.name,items,i,page[i](),n=>profile(e,n));
 $('#done')?.addEventListener('click',()=>put_({done:true}));
 $('#lv')?.addEventListener('click',()=>{const d=$('#ld').value;if(d)put_({leave:d+' '+$('#lr').value.trim()})});
 $('#sv')?.addEventListener('click',()=>{e.phone=$('#ph').value.trim();e.address=$('#ad').value.trim();save(e.id,e);profile(e,i)});
}
const empLogin=e=>login('Employee login',e.id,at(X.querySelector('employees'),'pass'),()=>profile(e),e.name);

/* renderer */
const R=new T.WebGLRenderer({canvas:$('#gl'),antialias:true}),S=new T.Scene(),C=new T.PerspectiveCamera(55,1,.1,500);
R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),clamp=v=>Math.min(1,Math.max(0,v));
const truck=new T.Group();S.add(truck);
const mat=(c,m=.05,r=.8,o=1,x={})=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),metalness:m,roughness:r,transparent:o<1,opacity:o,depthWrite:o==1,...x});
const paint=mat(0xe08a00,.7,.28),chrome=mat(0xe4ebf2,1,.14),steel=mat(0x8d99a6,.85,.35),dark=mat(0x161a20,.5,.55),rubber=mat(0x0c0d0f,0,.95),glass=mat(0xaad8ff,.9,.05,.1),tint=mat(0x14222e,.9,.08),white=mat(0xf2f4f5,.1,.5),skin=mat(0xb97c55,0,.65),hair=mat(0x17100c,0,.6);
const lamp=mat(0xfff4d0,0,.3,1,{emissive:0xffe2a0}),red=mat(0x990000,0,.3,1,{emissive:0xaa0000});
const put=(g,m,x,y,z,p=truck)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=m.opacity==1;p.add(o);return o};
const box=(w,h,d,m,x,y,z,p)=>put(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(a,b,h,m,x,y,z,p,n=20)=>put(new T.CylinderGeometry(a,b,h,n),m,x,y,z,p);
const ball=(r,m,x,y,z,p)=>put(new T.SphereGeometry(r,20,14),m,x,y,z,p);
function rbox(w,h,d,m,x,y,z,p,r=.2){r=Math.min(r,w/3,h/3,d/3);const b=r/2,i=w/2-b-r,j=h/2-b-r,s=new T.Shape();
 [[i,j,0],[-i,j,1],[-i,-j,2],[i,-j,3]].forEach(([a,c,q])=>s.absarc(a,c,r,q*PI/2,(q+1)*PI/2));
 const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:4});g.center();return put(g,m,x,y,z,p)}
const spin=[];
function wheel(x,z,r,p){const w=new T.Group();w.position.set(x,r,z);p.add(w);put(new T.TorusGeometry(r-.22,.22,14,36),rubber,0,0,0,w).scale.z=1.3;
 cyl(r*.55,r*.55,.46,chrome,0,0,0,w).rotation.x=PI/2;for(let i=0;i<3;i++)box(r*.95,.1,.5,dark,0,0,0,w).rotation.z=i*PI/3;spin.push(w)}

/* truck */
box(16.6,.35,2.2,dark,-.8,1.15,0);box(13,.3,3.6,steel,-2.5,1.5,0);
[-1.8,1.8].forEach(z=>{box(13,3.35,.04,glass,-2.5,3.33,z);[1.65,5].forEach(y=>box(13,.14,.14,chrome,-2.5,y,z));for(let i=0;i<6;i++)box(.12,3.35,.12,steel,-9+i*2.6,3.33,z)});
for(let i=0;i<6;i++)box(.1,.1,3.6,steel,-9+i*2.6,5,0);box(13,.04,3.6,glass,-2.5,5,0);box(.04,3.35,3.6,glass,4,3.33,0);
const doors=[1,-1].map(s=>{const p=new T.Group();p.position.set(-9,3.33,s*1.8);truck.add(p);box(.04,3.35,1.78,glass,0,0,-s*.9,p);[-1.65,0,1.65].forEach(y=>box(.1,.12,1.78,chrome,0,y,-s*.9,p));box(.1,3.35,.1,chrome,0,0,-s*1.75,p);p.userData.s=s;return p});
/* truck art cabin */
const RED=mat(0xc8101c,.35,.18),MARI=mat(0xffb000,.3,.3),TEAL=mat(0x0f9d94,.3,.3),PINK=mat(0xe8486a,.2,.35),BLUE=mat(0x1d5fa8,.3,.3),P=['#e8486a','#0f9d94','#ffb000'];
function art(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const E=(x,y,rx,ry,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,r,0,7);g.fill()};
 const F=(x,y,s,f)=>{for(let k=0;k<8;k++){const a=k*PI/4;E(x+Math.cos(a)*s,y+Math.sin(a)*s,s*.75,s*.35,f,a)}E(x,y,s*.5,s*.5,'#fff3c4')};
 fn(g,E,F);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return mat(0xffffff,.15,.35,1,{map:t,alphaTest:.5})}
const face=(w,h,m,x,y,z=0)=>{const o=put(new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=PI/2;return o};
rbox(3.2,1.7,3.6,RED,6,2.05,0,truck,.4);rbox(3,.45,3.6,RED,5.9,4.75,0);rbox(.6,.16,3.5,MARI,7.4,4.55,0);box(.2,1.7,3.6,RED,4.5,3.7,0);
/* split windshield */
[-.83,.83].forEach(z=>{box(.04,1.65,1.55,glass,7.45,3.7,z);[2.9,4.5].forEach(y=>box(.1,.1,1.66,TEAL,7.48,y,z))});box(.12,1.7,.12,RED,7.48,3.7,0);
face(3.5,.36,art(512,64,(g,E)=>{for(let i=0;i<16;i++){E(i*32+16,8,17,48,i%2?'#ffb000':'#e8486a');E(i*32+16,30,6,6,'#fff')}g.fillStyle='#0f9d94';g.fillRect(0,0,512,14)}),7.74,4.38);
/* crown */
const dome=new T.Shape();dome.absellipse(0,0,1.95,1.8,0,PI);
const dg=new T.ExtrudeGeometry(dome,{depth:.3,bevelEnabled:false});put(dg,TEAL,6.85,4.95,0).rotation.y=PI/2;
face(3.8,1.75,art(512,256,(g,E,F)=>{[['#0f9d94',256],['#ffb000',240],['#1d5fa8',226],['#c8101c',180],['#ffb000',122],['#7c0f2b',112]].forEach(([c,r])=>E(256,256,r,r*.98,c));
 for(let i=1;i<12;i++){const a=PI+i*PI/12;F(256+Math.cos(a)*203,256+Math.sin(a)*200,11,P[i%3])}
 for(let i=-3;i<4;i++){const a=i*.42;E(256+Math.sin(a)*48,240-Math.cos(a)*48,16,48,i%2?'#fff':'#e8486a',a)}E(256,240,40,18,'#0f9d94')}),7.17,5.83);
ball(.16,MARI,7,6.85,0);
/* grille, bumper, number plate */
rbox(.14,1.55,2.3,RED,7.6,2.1,0,truck,.05);
face(2.3,1.55,art(384,256,(g,E)=>{g.fillStyle='#c8101c';g.fillRect(0,0,384,256);for(let x=16;x<384;x+=32){E(x,16,7,7,'#fff');E(x,240,7,7,'#fff')}for(let y=48;y<240;y+=32){E(16,y,7,7,'#fff');E(368,y,7,7,'#fff')}
 g.fillStyle='#ffb000';g.fillRect(44,44,296,168);g.fillStyle='#5a2a08';for(let x=60;x<320;x+=20)g.fillRect(x,58,8,140);g.fillStyle='#ffb000';g.fillRect(44,122,296,12);g.fillRect(186,44,12,168)}),7.68,2.1);
rbox(.5,.5,3.9,BLUE,7.7,1.1,0);
face(3.7,.38,art(512,52,g=>{g.fillStyle='#1d5fa8';g.fillRect(0,0,512,52);for(let i=0;i<16;i++){g.fillStyle=i%2?'#c8101c':'#ffb000';g.beginPath();g.moveTo(i*32,48);g.lineTo(i*32+16,6);g.lineTo(i*32+32,48);g.fill()}}),7.97,1.1);
box(.04,.3,1.1,white,8,1.1,0);
/* tassels */
const tg=new T.ConeGeometry(.07,.24,8),TM=[PINK,TEAL,MARI];
for(let i=-8;i<=8;i++){put(tg,TM[(i+8)%3],7.85,.73,i*.21);put(tg,TM[(i+9)%3],7.8,4.14,i*.2).scale.setScalar(.55)}
/* lights, mudguards, lanterns, posts, side paint */
const stripes=art(16,128,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#111':'#fff';g.fillRect(0,i*16,16,16)}});
const sideArt=art(512,224,(g,E,F)=>{['#ffb000','#0f9d94','#e8486a'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*171+6,8,160,208);F(i*171+86,112,34,P[(i+2)%3]);for(let x=24;x<160;x+=30){E(i*171+x,28,6,6,'#fff');E(i*171+x,196,6,6,'#fff')}})});
const guard=new T.TorusGeometry(1.05,.15,10,28,PI),rim=new T.TorusGeometry(1.2,.05,8,28,PI),ring=new T.TorusGeometry(.27,.06,10,28);
[-1,1].forEach(s=>{rbox(.4,.7,.75,RED,7.6,1.85,s*1.48);put(ring,chrome,7.84,1.85,s*1.48).rotation.y=PI/2;ball(.24,lamp,7.78,1.85,s*1.48).scale.x=.45;ball(.1,TEAL,7.9,1.85,s*1.48).scale.x=.4;
 put(guard,RED,6.4,.85,s*1.85);put(rim,MARI,6.4,.85,s*1.87);
 box(.1,.08,.55,chrome,7.45,3.2,s*2.02);cyl(.2,.2,.65,TEAL,7.45,3.55,s*2.28);cyl(.21,.21,.3,lamp,7.45,3.55,s*2.28);cyl(0,.27,.28,RED,7.45,4.02,s*2.28);ball(.09,MARI,7.45,4.22,s*2.28);
 cyl(.09,.09,1.5,stripes,7.45,4.35,s*1.92);ball(.14,RED,7.45,5.2,s*1.92);
 const q=put(new T.PlaneGeometry(2.6,1.15),sideArt,5.9,2.2,s*1.815);if(s<0)q.rotation.y=PI;
 cyl(.14,.14,3.6,chrome,4.25,3.4,s*1.65);cyl(.45,.45,2,chrome,2.5,1,s*1.45).rotation.z=PI/2;box(.1,.25,.4,red,-9.12,1.3,s*1.4)});
[-1.2,0,1.2].forEach(z=>ball(.08,lamp,7.2,5.02,z*1.4));
[6.4,3,-5.6,-7.6].forEach(x=>[-1.7,1.7].forEach(z=>wheel(x,z,.85,truck)));
put(new T.TorusGeometry(.34,.05,10,28),dark,6.65,3.05,.9).rotation.set(0,PI/2,0);

/* people */
function limb(a,b,r,m,p){const A=V(...a),d=V(...b).sub(A),c=cyl(r*.8,r,d.length(),m,0,0,0,p,12);c.position.copy(A).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());ball(r,m,...a,p);ball(r*.8,m,...b,p)}
const people=[];
function person(color,x,y,z,who){const g=new T.Group();g.position.set(x,y,z);truck.add(g);const shirt=mat(color,0,.85),pants=mat(0x25324a,0,.9);
 put(new T.LatheGeometry([[0,0],[.27,.02],[.23,.3],[.31,.66],[.26,.82],[.09,.9],[0,.91]].map(q=>new T.Vector2(...q)),24),shirt,0,0,0,g).scale.set(.75,1,1.2);
 const h=new T.Group();h.position.y=1.18;g.add(h);cyl(.09,.1,.2,skin,0,-.22,0,h);ball(.22,skin,0,0,0,h).scale.set(1,1.18,.95);
 put(new T.SphereGeometry(.237,24,14,0,7,0,1.35),hair,-.01,.05,0,h).rotation.z=.4;ball(.04,skin,.22,-.03,0,h);box(.02,.025,.1,mat(0x7a3b35),.205,-.11,0,h);
 [-1,1].forEach(s=>{ball(.035,white,.195,.04,s*.08,h);ball(.02,hair,.225,.04,s*.08,h);box(.03,.022,.09,hair,.208,.1,s*.08,h);ball(.05,skin,0,0,s*.21,h);
  limb([0,.05,s*.15],[.55,.08,s*.17],.13,pants,g);limb([.55,.08,s*.17],[.62,-.5,s*.17],.1,pants,g);rbox(.32,.13,.17,dark,.7,-.56,s*.17,g,.05);
  limb([0,.74,s*.34],[.16,.38,s*.4],.095,shirt,g);limb([.16,.38,s*.4],[.55,.36,s*.22],.07,skin,g);ball(.075,skin,.6,.36,s*.22,g)});
 g.traverse(o=>o.userData.who=who);people.push(h)}
person(0x2ec4b6,6,2.65,.9,'admin');

/* textures, road, scenery */
function tex(base,dots,rx,ry){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);
 for(let i=0;i<9000;i++){g.fillStyle=dots[i%dots.length];g.fillRect(rnd(0,256),rnd(0,256),rnd(1,3),rnd(1,3))}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const asphalt=tex('#3b3e43',['#2c2f33','#55595f','#44474c'],60,3),grass=tex('#5d8a3c',['#47722c','#74a04a','#8c8a4a'],40,30);
const ground=(w,d,map,y,z)=>{const o=put(new T.PlaneGeometry(w,d),mat(0xffffff,0,.95,1,{map}),0,y,z,S);o.rotation.x=-PI/2;o.castShadow=false};
ground(400,300,grass,-.08,0);ground(400,12,asphalt,0,2.7);
[-3,8.4].forEach(z=>box(400,.02,.15,white,0,.02,z,S));
const moving=[],group=(x,z,p=S)=>{const g=new T.Group();g.position.set(x,0,z);p.add(g);return g};
for(let i=0;i<25;i++)moving.push(box(3,.02,.18,white,i*8-100,.02,2.7,S));
const leaves=[0x2f6b32,0x3f8038,0x55903c].map(c=>mat(c,0,.9,1,{flatShading:true})),leaf=new T.IcosahedronGeometry(1,1),bark=mat(0x5c4030);
for(let i=0;i<44;i++){const g=group(i*4.6-100,i%2?rnd(-20,-6):rnd(12,26));cyl(.16,.3,2.6,bark,0,1.3,0,g,8);
 for(let j=0;j<6;j++){const s=rnd(.7,1.3);put(leaf,leaves[j%3],rnd(-.8,.8),rnd(2.6,4.4),rnd(-.8,.8),g).scale.set(s,s,s)}moving.push(g)}
for(let i=0;i<7;i++){const g=group(i*29-100,-4.3);cyl(.08,.12,6,steel,0,3,0,g);box(.08,.08,1.4,steel,0,6,.6,g);ball(.2,lamp,0,5.9,1.3,g);moving.push(g)}
for(let i=0;i<26;i++){const h=rnd(14,32);put(new T.ConeGeometry(h*1.3,h,9),mat(0x5b6e78,0,1,1,{flatShading:true}),i<8?-190:rnd(-150,150),h/2-2,i<8?i*34-120:(i%2?1:-1)*rnd(80,120),S)}
const cars=[0xb3202a,0xdfe4ea,0x1f4fa3,0x14171c,0x2b8a6e].map((c,i)=>{const g=group(i*36-80,5.5),m=mat(c,.75,.25);
 rbox(4.2,.75,1.9,m,0,.85,0,g,.35);rbox(2.3,.75,1.75,tint,.3,1.45,0,g,.35);rbox(1.5,.14,1.78,m,.4,1.86,0,g,.06);
 [-1,1].forEach(s=>{[-1.35,1.35].forEach(x=>wheel(x,s*.9,.48,g));ball(.14,lamp,-2.1,.9,s*.6,g).scale.x=.4;box(.06,.15,.35,red,2.11,.95,s*.6,g)});g.userData.v=24+i%3*3;return g});

/* sky, sun, moon, clouds, stars */
const sky={a:{value:new T.Color()},b:{value:new T.Color()}};
const skyMat=new T.ShaderMaterial({uniforms:sky,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying vec3 d;void main(){gl_FragColor=vec4(mix(b,a,pow(max(d.y,0.),.55)),1.);}'});
S.add(new T.Mesh(new T.SphereGeometry(300,32,16),skyMat));const envS=new T.Scene();envS.add(new T.Mesh(new T.SphereGeometry(50,32,16),skyMat));
const pm=new T.PMREMGenerator(R);let env;
const orb=(c,r)=>{const o=new T.Mesh(new T.SphereGeometry(r,24,16),new T.MeshBasicMaterial({color:c,fog:false}));S.add(o);return o},sunBall=orb(0xfff1b8,7),moon=orb(0xdfe8ff,4);
const pc=document.createElement('canvas');pc.width=256;pc.height=128;const cg=pc.getContext('2d');
for(let i=0;i<40;i++){const x=rnd(55,200),y=rnd(50,82),r=rnd(18,42),q=cg.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');cg.fillStyle=q;cg.fillRect(0,0,256,128)}
const cloudMat=new T.SpriteMaterial({map:new T.CanvasTexture(pc),depthWrite:false,fog:false});
const clouds=Array.from({length:22},()=>{const s=new T.Sprite(cloudMat);s.position.set(rnd(-200,100),rnd(30,70),rnd(-130,130));s.scale.set(rnd(35,65),rnd(14,24),1);S.add(s);return s});
const sp=[];for(let i=0;i<900;i++){const v=V(rnd(-1,1),rnd(.06,1),rnd(-1,1)).setLength(280);sp.push(v.x,v.y,v.z)}
const starMat=new T.PointsMaterial({size:1.3,transparent:true,fog:false});S.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(sp,3)),starMat));

/* light follows India time */
const hemi=new T.HemisphereLight(0xbfdcff,0x4a4030,.6),sun=new T.DirectionalLight(0xffffff,1.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:100});S.add(hemi,sun);
const heads=[-1.3,1.3].map(z=>{const l=new T.SpotLight(0xfff0c8,0,60,.45,.5);l.position.set(7.9,1.9,z);l.target.position.set(30,0,z);S.add(l,l.target);return l});
const cabin=new T.PointLight(0xffe6bb,0,14),cab=new T.PointLight(0xffe6bb,0,5);cabin.position.set(-2,4.7,0);cab.position.set(6.8,4.3,.3);S.add(cabin,cab);
S.fog=new T.Fog(0,60,230);
const col=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);let minute;
function tick(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date()),[H,M2,s]=p.split(':').map(Number),h=H+M2/60+s/3600;
 const day=clamp((h-5.5)/2)*clamp((19.5-h)/2),dusk=Math.max(0,1-Math.abs(h-6.5),1-Math.abs(h-18.5)),n=1-day,a=(h-6)/12*PI;
 sky.a.value.copy(col(0x030918,0x2f7fd6,day));sky.b.value.copy(col(0x152342,0xcbe6fb,day).lerp(new T.Color(0xff8f4e),dusk*.8));S.fog.color.copy(sky.b.value);
 sunBall.position.set(-240,Math.sin(a)*110,Math.cos(a)*110);moon.position.set(-240,-Math.sin(a)*100,-Math.cos(a)*100);sunBall.visible=sunBall.position.y>-5;moon.visible=moon.position.y>-5;
 sun.position.set(14,8+22*Math.abs(Math.sin(a)),16*Math.cos(a)+5);sun.color.copy(col(0x8fa8ff,0xfff4e0,day).lerp(new T.Color(0xff9a55),dusk*.7));sun.intensity=.25+1.6*day;hemi.intensity=.2+.55*day;
 starMat.opacity=n;cloudMat.color.copy(col(0x2a3450,0xffffff,day));lamp.emissiveIntensity=.1+1.5*n;heads.forEach(l=>l.intensity=3*n);cabin.intensity=cab.intensity=.2+n;
 if(minute!==M2){minute=M2;env?.dispose();env=pm.fromScene(envS);S.environment=env.texture}
 root.dataset.theme=day>.5?'light':'dark';$('#clock').textContent=`India time ${p}, ${day>.5?'day':dusk>.2?'twilight':'night'}`}
tick();setInterval(tick,1000);

/* labels, seats, taps */
const tags=[];
function tag(text,x,y,z,from,to,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;$('#labels').append(b);tags.push({b,p:V(x,y,z),from,to});return b}
tag('Admin\n'+at(admin,'name'),6,4.25,.9,.5,1.5,adminLogin);
const gap=Math.min(2.4,7.5/Math.ceil(emps.length/2));
emps.forEach((e,i)=>{const row=i>>1,x=.6-row*gap,z=i%2?1.1:-1.1;rbox(.85,.22,.85,dark,x,2.12,z,truck,.08);rbox(.2,1.3,.85,dark,x-.42,2.8,z,truck,.08);cyl(.09,.2,.45,chrome,x,1.85,z);
 person([0xe08a00,0xc8453a,0x4a68d8][i%3],x,2.3,z,i);e.tag=tag(e.name+'\n'+e.role,x,3.95+row*.12,z,1.6,2.4,()=>empLogin(e))});
const ray=new T.Raycaster();
addEventListener('click',ev=>{if(ev.target.closest('button,dialog,.card,.solid,header'))return;ray.setFromCamera({x:ev.clientX/innerWidth*2-1,y:1-ev.clientY/innerHeight*2},C);
 const w=ray.intersectObjects(truck.children,true).find(h=>h.object.userData.who!==undefined)?.object.userData.who,t=scrollY/innerHeight;
 if(w==='admin'&&t<1.5)adminLogin();else if(typeof w==='number'&&t>1.6&&t<2.4)empLogin(emps[w])});

/* page content and bubble toggles */
const items=(t,f)=>all(t).map(e=>f(at(e,'name'),e.textContent)).join('');
$('#chips').innerHTML=items('service',n=>`<span data-motion="float">${n}</span>`);
$('#services').innerHTML=items('service',(n,d)=>`<div data-motion="pop"><h3>${n}</h3>${d}</div>`);
$('#policies').innerHTML=items('policy',(n,d)=>`<p data-motion="rise"><b>${n}.</b> ${d}</p>`);
const secs=$$('section'),navs=secs.map(s=>{const b=document.createElement('button');b.textContent=s.dataset.name;$('#dots').append(b);b.onclick=()=>scrollTo({top:s.offsetTop,behavior:'smooth'});return b});
addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.closest('.dash,.login'))return;const host=b.closest('dialog')||document.body,{clientX:x,clientY:y}=e;
 setTimeout(()=>{const o=document.createElement('span');o.className='burst';o.style.cssText=`left:${x}px;top:${y}px`;o.onanimationend=()=>o.remove();host.append(o)})},true);
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)));$$('[data-motion]').forEach(e=>io.observe(e));

/* camera drives down the centre line */
const K=[[V(21,3.6,0),V(0,3,0)],[V(11.5,3.9,.7),V(6,3.4,.7)],[V(3.7,4.7,0),V(-3,2.5,0)],[V(-4.5,3.8,0),V(-22,2.2,0)]];
const look=V(),pos=V();let mx=0,my=0,last=0;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
function frame(now){const d=Math.min(.05,(now-last)/1000);last=now;
 const t=scrollY/innerHeight,i=Math.max(0,Math.min(2,Math.floor(t)));let f=clamp(t-i);f=f*f*(3-2*f);
 pos.lerpVectors(K[i][0],K[i+1][0],f);look.lerpVectors(K[i][1],K[i+1][1],f);pos.z+=mx*.5;pos.y+=-my*.3+Math.sin(now/900)*.04;C.position.copy(pos);C.lookAt(look);
 doors.forEach(p=>p.rotation.y=p.userData.s*clamp((t-2.2)/.6)*2.1);
 asphalt.offset.x+=14*d*60/400;grass.offset.x+=14*d*40/400;
 moving.forEach(o=>{o.position.x-=14*d;if(o.position.x<-100)o.position.x+=200});
 cars.forEach(c=>{c.position.x-=c.userData.v*d;if(c.position.x<-90)c.position.x+=180});
 clouds.forEach(c=>{c.position.x-=2*d;if(c.position.x<-200)c.position.x=100});
 spin.forEach(w=>w.rotation.z+=(w.parent===truck?-14:14)*d);
 truck.position.y=Math.sin(now/95)*.012;people.forEach((h,j)=>h.rotation.y=Math.sin(now/1400+j*2)*.18);
 tags.forEach(o=>{const v=o.p.clone().project(C),on=t>o.from&&t<o.to&&v.z<1;o.b.style.display=on?'':'none';o.b.style.left=(v.x+1)*innerWidth/2+'px';o.b.style.top=(1-v.y)*innerHeight/2+'px'});
 navs.forEach((b,j)=>b.classList.toggle('on',j===Math.round(Math.min(t,secs.length-1))));
 if(secs[4].getBoundingClientRect().top>0)R.render(S,C);requestAnimationFrame(frame)}
const size=()=>{R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.fov=C.aspect<1?80:55;C.updateProjectionMatrix()};
addEventListener('resize',size);size();requestAnimationFrame(frame);
