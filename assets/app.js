(()=>{
const $=s=>document.querySelector(s),B=document.body,
NM={n:'Números',t:'Nomes',f:'Arquivo'},
S={tab:'n',m:null,ready:false,busy:false,shown:false,items:[],n:0,a:1,k:1,rep:false,used:new Set(),cand:[],rows:null,wb:null,txt:'',hist:[]},
el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},
tot=()=>S.m==='n'?S.n:S.items.length,
lab=i=>S.m==='n'?String(S.a+i):S.items[i],
avail=()=>S.rep?tot():tot()-S.used.size,
norm=s=>s.toLowerCase().replace(/\s+/g,' ').trim(),
isO=()=>$('#top').classList.contains('open'),
ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}},
// Seleção uniforme: rejection sampling sobre crypto.getRandomValues (sem viés de módulo)
rnd=n=>{const a=new Uint32Array(1),l=2**32-2**32%n;do crypto.getRandomValues(a);while(a[0]>=l);return a[0]%n},
kv=(m,k,v)=>new Promise((ok,no)=>{try{const o=indexedDB.open('sorteador',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onerror=no;o.onsuccess=()=>{const s=o.result.transaction('kv',m==='get'?'readonly':'readwrite').objectStore('kv'),r=m==='get'?s.get(k):m==='put'?s.put(v,k):s.delete(k);r.onsuccess=()=>ok(r.result);r.onerror=no}}catch(e){no(e)}}),
toast=m=>{const t=$('#tt');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)},
sure=(b,t,f)=>{b.textContent=t;b.onclick=()=>{if(b.dataset.a){clearTimeout(b._t);delete b.dataset.a;b.textContent=t;f()}else{b.dataset.a=1;b.textContent='Toque de novo para confirmar';b._t=setTimeout(()=>{delete b.dataset.a;b.textContent=t},3500)}}},
L=i=>{let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s},
det=t=>[',',';','\t'].map(d=>[(t.split(/\r?\n/)[0]||'').split(d).length,d]).sort((a,b)=>b[0]-a[0])[0][1],
csv=(t,d)=>{const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=h}else if(h==='"')q=true;else if(h===d){r.push(c);c=''}else if(h==='\n'||h==='\r'){if(h==='\r'&&t[i+1]==='\n')i++;r.push(c);R.push(r);r=[];c=''}else c+=h}if(c||r.length){r.push(c);R.push(r)}return R},
dedupe=(l,rm)=>{const s=new Set(),o=[];let d=0;for(const x of l){const k=norm(x);if(s.has(k)){d++;if(rm)continue}s.add(k);o.push(x)}return{o,d}};

function setOpen(o){$('#top').classList.toggle('open',o);$('#bar').setAttribute('aria-expanded',o);$('#cfg').inert=!o;upd()}
function upd(){
 const t=tot(),a=S.ready?avail():0,can=S.ready&&!S.busy&&!isO()&&(S.rep?t>0:a>=S.k);
 $('#go').disabled=!can;
 $('#sum').textContent=isO()?'Configuração do sorteio':!S.ready?'Configuração pendente, toque para revisar':`${NM[S.m]}: ${a?a+(a===1?' item disponível':' itens disponíveis'):'lista esgotada'}, ${S.k} ${S.k===1?'ganhador':'ganhadores'}`;
 if(!S.shown)$('#res').replaceChildren(el('span','ph',!S.ready?'Configure o sorteio':can||isO()?'Pronto para sortear':'Lista esgotada'));
}
function tab(t){S.tab=t;document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));$('#pn').hidden=t!=='n';$('#pt').hidden=t!=='t';$('#pf').hidden=t!=='f';$('#pl').hidden=t==='n'}
const vis=()=>{const l=$('#fm').value==='l';$('#cow').hidden=l;$('#spw').hidden=!l;$('#scw').hidden=$('#sp').value!=='c'};
function lst(){
 if(S.tab==='t')return{list:$('#tx').value.split(/[,\n\r]+/).map(s=>s.trim()).filter(Boolean),e:0};
 if(!S.rows)return{list:[],e:0};
 const l=[],ln=$('#fm').value==='l',c=+$('#co').value,sp=$('#sp').value==='c'?$('#sc').value:$('#sp').value;let e=0;
 for(const w of S.rows.slice($('#hd').checked?1:0)){const v=ln?w.map(x=>String(x??'').trim()).filter(Boolean).join(sp):String(w[c]??'').trim();v?l.push(v):e++}
 return{list:l,e}
}
function val(){
 const k=$('#ik').value.trim();let msg='',n=0;
 if(S.tab==='n'){const a=$('#ia').value.trim(),b=$('#ib').value.trim();
  if(!/^-?\d+$/.test(a)||!/^-?\d+$/.test(b))msg='Informe números inteiros válidos.';
  else{const A=+a,Z=+b;if(!Number.isSafeInteger(A)||!Number.isSafeInteger(Z))msg='Número fora do limite permitido.';else if(A>Z)msg='O número inicial deve ser menor ou igual ao final.';else if(Z-A+1>1e6)msg='O intervalo pode ter no máximo 1.000.000 de números.';else n=Z-A+1}
 }else{n=S.cand.length;if(!n)msg=S.tab==='t'?'Adicione ao menos um participante.':S.rows?'Nenhum registro válido com esta seleção.':'Selecione um arquivo CSV, XLS ou XLSX.'}
 if(!msg){if(!/^\d+$/.test(k)||+k<1||+k>1000)msg='Ganhadores: informe um inteiro de 1 a 1.000.';else if(!$('#ir').checked&&+k>n)msg=`Ganhadores (${k}) excede os itens disponíveis (${n}).`}
 return{msg,n}
}
function chg(){
 S.ready=false;
 if(S.tab!=='n'){
  const q=lst(),d=dedupe(q.list,$('#rmd').checked);S.cand=d.o;
  $('#in').textContent=`Válidos: ${q.list.length}${q.e?`, vazios ignorados: ${q.e}`:''}${d.d?`, duplicados: ${d.d}`:''}`;
  $('#dw').hidden=!d.d;$('#dt').textContent=`Remover ${d.d} ${d.d===1?'duplicado':'duplicados'} (se mantidos, cada ocorrência tem chance própria)`;
  $('#pv').replaceChildren(...(S.tab==='f'?d.o.slice(0,5).map(t=>el('li',0,t)):[]));
 }
 const v=val();$('#msg').textContent=v.msg;$('#ok').disabled=!!v.msg;upd();
}
function cols(){
 const s=$('#co'),v=s.value,R=S.rows||[],nc=R.reduce((m,r)=>Math.max(m,r.length),0),f=R[0]||[];
 s.replaceChildren(...Array.from({length:nc},(_,i)=>new Option(`Coluna ${L(i)}${f[i]?' - '+String(f[i]).slice(0,18):''}`,i)));
 if(v&&+v<nc)s.value=v;$('#fo').hidden=!S.rows;
}
function fail(m){S.rows=null;S.wb=null;$('#fn').textContent='';$('#fe').textContent=m;$('#fi').value='';cols();chg()}
function load(){
 try{S.rows=S.wb?XLSX.utils.sheet_to_json(S.wb.Sheets[$('#sh').value],{header:1,raw:false,defval:'',blankrows:true}):csv(S.txt,$('#dl').value==='a'?det(S.txt):$('#dl').value)}catch(e){return fail('Não foi possível interpretar o arquivo.')}
 $('#fe').textContent=S.rows.some(r=>r.some(c=>String(c).trim()))?'':'Nenhum dado encontrado neste arquivo ou planilha.';
 cols();vis();chg();
}
async function openF(f){
 if(!f)return;
 const x=(f.name.split('.').pop()||'').toLowerCase();
 if(!['csv','xls','xlsx'].includes(x))return fail('Formato não suportado. Use CSV, XLS ou XLSX.');
 if(!f.size)return fail('O arquivo está vazio.');
 if(f.size>5*2**20)return fail('Arquivo muito grande. O limite é 5 MB.');
 $('#fe').textContent='';$('#fn').textContent='Lendo arquivo…';
 try{
  const buf=await f.arrayBuffer();
  if(x==='csv'){let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){t=new TextDecoder('windows-1252').decode(buf)}S.txt=t.replace(/^\uFEFF/,'');S.wb=null}
  else{if(!window.XLSX)return fail('A biblioteca de planilhas não carregou. Verifique a conexão ou use CSV.');S.wb=XLSX.read(buf,{type:'array'});$('#sh').replaceChildren(...S.wb.SheetNames.map(n=>new Option(n,n)))}
  $('#shw').hidden=!S.wb;$('#dlw').hidden=!!S.wb;
  $('#fn').textContent=`${f.name} (${f.size>1048576?(f.size/1048576).toFixed(1)+' MB':Math.ceil(f.size/1024)+' KB'})`;
  load();
 }catch(e){fail('Não foi possível ler o arquivo. Ele pode estar corrompido ou protegido.')}
}
function onc(e){const i=e.target.id;if(i==='fi'||i==='lg')return;if(i==='sh'||i==='dl')load();else{vis();chg()}}
function draw(){
 if($('#go').disabled)return;
 S.busy=true;S.shown=true;B.classList.add('pres');upd();
 const n=tot(),k=S.k,ix=[];
 if(S.rep)for(let i=0;i<k;i++)ix.push(rnd(n));
 else{const v=[];for(let i=0;i<n;i++)if(!S.used.has(i))v.push(i);for(let i=0;i<k;i++){const j=i+rnd(v.length-i);[v[i],v[j]]=[v[j],v[i]];ix.push(v[i])}}
 // Resultado já definido aqui; a animação abaixo apenas o exibe
 const r=ix.map(lab);ix.forEach(i=>S.used.add(i));
 S.hist.unshift({t:Date.now(),m:NM[S.m],n,k,rep:S.rep,r});S.hist.length=Math.min(S.hist.length,500);ls('sd.h',S.hist);
 const R=$('#res');R.dataset.s=k>6?'m':k>1?'f':'o';
 R.replaceChildren(...r.map((t,i)=>{const d=el('div','w',(k>1?`${i+1}. `:'')+t);d.style.setProperty('--i',Math.min(i,12));return d}));
 R.scrollTop=0;
 setTimeout(()=>{S.busy=false;B.classList.remove('pres');upd()},900+Math.min(k,12)*180);
}
function expCsv(st){
 const q=s=>{s=String(s);return'"'+(/^[=+@]|^-\D/.test(s)?"'":'')+s.replace(/"/g,'""')+'"'},
 rows=[['Data','Horário','Modalidade','Participantes','Ganhadores','Repetição','Resultado']].concat(S.hist.map(e=>{const d=new Date(e.t);return[d.toLocaleDateString('pt-BR'),d.toLocaleTimeString('pt-BR'),e.m,e.n,e.k,e.rep?'Sim':'Não',e.r.join(' | ')]})),
 t='\uFEFF'+rows.map(r=>r.map(q).join(';')).join('\r\n');
 try{const a=el('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download='historico-sorteios.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}catch(e){}
 st.textContent='CSV gerado. Se o download não iniciar, copie o texto abaixo.';
 let ta=$('#csv');if(!ta){ta=el('textarea');ta.id='csv';ta.readOnly=true;ta.setAttribute('aria-label','CSV do histórico');st.after(ta)}
 ta.value=t;ta.select();
}
function P(k){
 const b=$('#pb'),T={h:'Histórico',tut:'Tutorial',l:'Lista',tr:'Transparência'},btn=(t)=>{const x=el('button','btn',t);x.type='button';return x};
 b.replaceChildren();$('#pth').textContent=T[k];
 if(k==='h'){
  const tb=el('div','tb'),x=btn('Exportar CSV'),pr=btn('Imprimir / PDF'),c=btn(''),st=el('p','note');
  tb.append(x,pr,c);b.append(tb,st);pr.onclick=()=>window.print();
  if(!S.hist.length)b.append(el('p','note','Nenhum sorteio realizado ainda.'));
  for(const e of S.hist){const d=new Date(e.t),i=el('div','it');i.append(el('b',0,e.r.join(' | ')),el('small',0,`${d.toLocaleDateString('pt-BR')} ${d.toLocaleTimeString('pt-BR')}, ${e.m}, ${e.n} participantes, ${e.k} ${e.k===1?'ganhador':'ganhadores'}, repetição ${e.rep?'permitida':'desativada'}`));b.append(i)}
  x.onclick=()=>expCsv(st);sure(c,'Limpar histórico',()=>{S.hist=[];ls('sd.h',null);P('h')});
 }else if(k==='l'){
  if(!S.ready){b.append(el('p','note','Nenhuma lista confirmada. Configure o sorteio e confirme.'))}
  else{
   const q=el('input'),f=el('select'),r=btn(''),box=el('div'),info=el('p','note'),tb=el('div','tb');
   q.type='search';q.setAttribute('aria-label','Pesquisar na lista');q.placeholder='Pesquisar na lista';
   f.setAttribute('aria-label','Filtro');[['t','Todos'],['d','Ainda não sorteados'],['s','Já sorteados']].forEach(([v,t])=>f.add(new Option(t,v)));
   info.textContent=`Total: ${tot()}, já sorteados: ${S.used.size}, disponíveis: ${avail()}`;
   const fill=()=>{const s=S.m==='n'?q.value.trim():norm(q.value),o=[];let more=false;
    for(let i=0;i<tot();i++){const u=S.used.has(i);if(f.value==='d'&&u||f.value==='s'&&!u)continue;const t=lab(i);if(s&&!(S.m==='n'?t:norm(t)).includes(s))continue;if(o.length===300){more=true;break}o.push(el('div','it'+(u?' used':''),t))}
    box.replaceChildren(...o);if(more)box.append(el('p','note','Mostrando os primeiros 300. Use a pesquisa para filtrar.'));if(!o.length)box.append(el('p','note','Nenhum item encontrado.'))};
   q.oninput=f.onchange=fill;sure(r,'Reiniciar lista',()=>{S.used.clear();upd();P('l')});
   tb.append(r);b.append(info,q,f,tb,box);q.style.marginBottom=f.style.marginBottom='8px';fill();
  }
 }else{
  const s=$(k==='tut'?'#how':'#tr').cloneNode(true);s.removeAttribute('id');s.querySelector('h2').remove();b.append(s);
  const x=btn('');
  if(k==='tut'){x.textContent='Ver Transparência';x.onclick=()=>P('tr');b.append(x)}
  else{const p=el('p','note');p.style.marginTop='10px';sure(x,'Apagar dados locais (histórico, logomarca, configuração)',()=>{ls('sd.cfg',null);ls('sd.h',null);S.hist=[];setLogo(null);kv('del','logo').catch(()=>{});p.textContent='Dados locais apagados.'});b.append(x,p)}
 }
 if(!$('#pnl').open)$('#pnl').showModal();
}
function setLogo(u){const i=$('#logo');if(u){i.src=u;i.hidden=false}else{i.removeAttribute('src');i.hidden=true}$('#lgx').hidden=!u}

$('#bar').onclick=()=>setOpen(!isO());
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{tab(b.dataset.t);chg()});
$('#cfg').addEventListener('input',onc);$('#cfg').addEventListener('change',onc);
$('#fi').onchange=e=>openF(e.target.files[0]);
$('#dz').ondrop=e=>{e.preventDefault();openF(e.dataTransfer.files[0])};
['dragover','drop'].forEach(n=>addEventListener(n,e=>e.preventDefault()));
$('#fx').onclick=()=>fail('');
$('#ok').onclick=()=>{
 const v=val();if(v.msg)return;
 Object.assign(S,{m:S.tab,k:+$('#ik').value,rep:$('#ir').checked,used:new Set(),shown:false,ready:true});
 if(S.tab==='n'){S.a=+$('#ia').value;S.n=v.n;S.items=[]}else S.items=S.cand.slice();
 ls('sd.cfg',{tab:S.tab,a:$('#ia').value,b:$('#ib').value,k:S.k,rep:S.rep,tx:$('#tx').value});
 setOpen(false);toast('Configuração confirmada');
};
$('#go').onclick=draw;
$('#lg').onchange=e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>2*2**20)return toast('Logomarca: use PNG, JPG ou WebP de até 2 MB.');
 const r=new FileReader();r.onload=()=>{setLogo(r.result);kv('put','logo',r.result).catch(()=>toast('Não foi possível salvar a logomarca neste navegador.'))};r.readAsDataURL(f);
};
$('#lgx').onclick=()=>{setLogo(null);kv('del','logo').catch(()=>{})};
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>P(b.dataset.p));
$('#cl').onclick=()=>$('#pnl').close();
$('#pnl').addEventListener('click',e=>{if(e.target.id==='pnl')$('#pnl').close()});
$('#bf').onclick=()=>{
 const d=document,e=d.documentElement;
 if(d.fullscreenElement)return d.exitFullscreen();
 if(B.classList.contains('focus'))return B.classList.remove('focus');
 try{e.requestFullscreen?e.requestFullscreen().catch(()=>B.classList.add('focus')):B.classList.add('focus')}catch(x){B.classList.add('focus')}
};
addEventListener('keydown',e=>{if(e.key==='Escape')B.classList.remove('focus')});

const c=ls('sd.cfg');
if(c){$('#ia').value=c.a??1;$('#ib').value=c.b??100;$('#ik').value=c.k??1;$('#ir').checked=!!c.rep;$('#tx').value=c.tx||'';tab(c.tab||'n')}else tab('n');
S.hist=Array.isArray(ls('sd.h'))?ls('sd.h'):[];
kv('get','logo').then(v=>v&&setLogo(v)).catch(()=>{});
vis();chg();setOpen(true);
})();
