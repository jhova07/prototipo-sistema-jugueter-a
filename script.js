const $=i=>document.getElementById(i), fmt=n=>'Bs '+(+n).toFixed(2), IVA=0.13;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CATS={'Muñecas':'MU','Carros y vehículos':'CA','Juegos de mesa':'JM','Construcción':'CO','Peluches':'PE','Educativos':'ED'};
const MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const P=(code,name,cat,sup,buy,sell,stock)=>({code,name,cat,sup,buy,sell,stock});
const SEED=[P('MU-001','Muñeca Fashion','Muñecas','Toys Bolivia SRL',60,95,15),P('MU-002','Muñeca Bebé Llorona','Muñecas','Toys Bolivia SRL',50,85,12),
P('CA-001','Pack Autos x5','Carros y vehículos','Importadora Juguetón',35,60,30),P('CA-002','Auto a Control Remoto','Carros y vehículos','Importadora Juguetón',110,180,8),
P('JM-001','Monopoly Clásico','Juegos de mesa','Distribuidora Lúdica',90,150,10),P('JM-002','Torre de Madera Jenga','Juegos de mesa','Distribuidora Lúdica',45,80,14),
P('CO-001','Bloques Clásicos 300 pzas','Construcción','Importadora Juguetón',140,230,6),P('CO-002','Bloques Magnéticos x60','Construcción','Toys Bolivia SRL',70,120,9),
P('PE-001','Oso de Peluche Gigante','Peluches','Peluches del Sur',80,140,5),P('ED-001','Rompecabezas 100 piezas','Educativos','Distribuidora Lúdica',20,40,25)];
let db,cart=[],pay='Efectivo',magic=null,last=null;
try{db=JSON.parse(localStorage.getItem('mm_v1'))}catch(e){}
if(!db)db={products:SEED,sales:[],inv:1};db.clients=db.clients||[];db.cmn=db.cmn||1;{const mp={};db.clients.forEach(c=>{if(/^CM-\d{4}$/.test(c.num)){const o=c.num;c.num='';c.num=mkNum(c.birth);mp[o]=c.num}});db.sales.forEach(s=>{if(s.cm&&mp[s.cm])s.cm=mp[s.cm]})}
const save=()=>{try{localStorage.setItem('mm_v1',JSON.stringify(db))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',2800)}
function modal(h){$('mBox').innerHTML=h;$('modal').style.display='flex'}
function closeM(){$('modal').style.display='none'}
const find=c=>db.products.find(p=>p.code===c);
const opts=(arr,first)=>(first?'<option value="">'+first+'</option>':'')+arr.map(a=>'<option>'+esc(a)+'</option>').join('');

/* navegación */
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('on',x===b));
 ['venta','prod','rep'].forEach(v=>$(v).classList.toggle('hide',v!==b.dataset.v));
 if(b.dataset.v==='venta')fillSaleProducts(); if(b.dataset.v==='prod')renderProducts(); if(b.dataset.v==='rep'){fillRepProducts();search()}});

/* VENTA */
function fillSaleProducts(){const cur=$('vProd').value;
 $('vProd').innerHTML='<option value="">-- Seleccione --</option>'+db.products.filter(p=>p.stock>0).map(p=>`<option value="${p.code}">${esc(p.name)}</option>`).join('');
 $('vProd').value=cur;onProd()}
function inCart(c){return cart.filter(i=>i.code===c).reduce((s,i)=>s+i.qty,0)}
function onProd(){const p=find($('vProd').value);
 $('vCod').value=p?p.code:'';$('vPre').value=p?p.sell.toFixed(2):'';$('vStk').value=p?p.stock-inCart(p.code):'';calcLine()}
function calcLine(){const p=find($('vProd').value);$('vTot').value=p?(p.sell*(+$('vCan').value||0)).toFixed(2):''}
$('vProd').onchange=onProd;$('vCan').oninput=calcLine;
$('bAdd').onclick=()=>{const p=find($('vProd').value),q=parseInt($('vCan').value);
 if(!p)return toast('Seleccione un producto');
 if(!(q>0))return toast('Cantidad inválida');
 if(q>p.stock-inCart(p.code))return toast('No hay stock suficiente');
 const ex=cart.find(i=>i.code===p.code);ex?ex.qty+=q:cart.push({code:p.code,name:p.name,cat:p.cat,qty:q,price:p.sell,cost:p.buy});
 $('vCan').value=1;renderCart();onProd()};
const gross=()=>cart.reduce((s,i)=>s+i.qty*i.price,0),total=()=>gross()*(magic?0.9:1);
function renderCart(){
 $('cartB').innerHTML=cart.length?cart.map((i,n)=>`<tr><td>${i.code}</td><td>${esc(i.name)}</td><td>${i.qty}</td><td>${fmt(i.price)}</td><td>${fmt(i.qty*i.price)}</td><td><button class="b r s" data-d="${n}">✕</button></td></tr>`).join(''):'<tr><td colspan="6" style="opacity:.6">El carrito está vacío</td></tr>';
 const t=total(),sub=t/(1+IVA);
 $('cDes').textContent='-'+fmt(gross()-t);$('cDesW').classList.toggle('hide',!magic);$('cSub').textContent=fmt(sub);$('cIva').textContent=fmt(t-sub);$('cTot').textContent=fmt(t);
 ['eMon','tMon','qMon'].forEach(i=>{$(i).value!==undefined&&($(i).value=fmt(t));$(i).textContent=fmt(t)});
 $('eMon').value=fmt(t);calcChange();drawQR()}
$('cartB').onclick=e=>{const n=e.target.dataset.d;if(n!==undefined){cart.splice(n,1);renderCart();onProd()}};
$('bClear').onclick=()=>{cart=[];renderCart();onProd()};
function calcChange(){const r=+$('eRec').value,t=total();$('eCam').value=r>=t&&t>0?fmt(r-t):fmt(0)}
$('eRec').oninput=calcChange;
document.querySelectorAll('[name=pg]').forEach(r=>r.onchange=()=>{pay=r.value;$('pEfe').classList.toggle('hide',pay!=='Efectivo');$('pTar').classList.toggle('hide',pay!=='Tarjeta');$('pQr').classList.toggle('hide',pay!=='QR');drawQR()});
$('tNum').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim()};
$('tExp').oninput=e=>{let v=e.target.value.replace(/\D/g,'').slice(0,4);e.target.value=v.length>2?v.slice(0,2)+'/'+v.slice(2):v};
function drawQR(){const c=$('qr'),x=c.getContext('2d'),n=25,s=7;x.fillStyle='#fff';x.fillRect(0,0,175,175);x.fillStyle='#000';
 let seed=Math.round(total()*100)+7;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
 const fin=(i,j)=>{for(let a=0;a<7;a++)for(let b=0;b<7;b++){const edge=a==0||a==6||b==0||b==6,mid=a>1&&a<5&&b>1&&b<5;if(edge||mid)x.fillRect((i+a)*s,(j+b)*s,s,s)}};
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const inF=(i<8&&j<8)||(i>16&&j<8)||(i<8&&j>16);if(!inF&&rnd()>.5)x.fillRect(i*s,j*s,s,s)}
 fin(0,0);fin(18,0);fin(0,18)}
$('bConf').onclick=()=>{if(document.querySelector('[name=cm]:checked').value==='Si'&&!magic)return askMagic();const t=total();
 if(!cart.length)return toast('Agregue productos al carrito');
 if(pay==='Efectivo'&&!(+$('eRec').value>=t))return toast('El monto recibido es menor al total');
 if(pay==='Tarjeta'){
  if($('tNum').value.replace(/\s/g,'').length!==16)return toast('Número de tarjeta inválido (16 dígitos)');
  if(!$('tNom').value.trim())return toast('Ingrese el titular');
  if(!/^(0[1-9]|1[0-2])\/\d\d$/.test($('tExp').value))return toast('Vencimiento inválido (MM/AA)');
  if($('tCvv').value.length!==3)return toast('CVV inválido')}
 modal(`<h3 style="margin-top:0;color:var(--pri)">¿Generar factura?</h3><p>Total a cobrar: <b>${fmt(t)}</b> (incluye IVA 13%).</p><div class="row"><button class="b g" onclick="finish(true)">Sí, con factura</button><button class="b" onclick="finish(false)">No, solo registrar</button></div>`)};
function finish(fact){
 const t=total(),sale={n:db.sales.length+1,fecha:$('vFecha').value||today(),cli:$('vCli').value.trim()||'Sin nombre',nit:$('vNit').value.trim()||'0',
  items:cart.map(i=>({...i})),f:magic?0.9:1,desc:gross()-t,cm:magic?magic.num:null,total:t,pago:pay,fact,rec:pay==='Efectivo'?+$('eRec').value:t,inv:fact?db.inv++:null};
 sale.items.forEach(i=>{find(i.code).stock-=i.qty});db.sales.push(sale);save();
 cart=[];['vCli','vNit','eRec','tNum','tNom','tExp','tCvv'].forEach(i=>$(i).value='');$('vProd').value='';last=sale;resetMagic();
 renderCart();fillSaleProducts();
 if(fact)showInvoice(sale);else{closeM();toast('Venta registrada correctamente');offerMagic()}}
function showInvoice(s){const sub=s.total/(1+IVA);
 modal(`<div style="text-align:center"><h3 style="margin:0;color:var(--pri)">🧸 Mundo Mágico</h3><small>La Paz, Bolivia</small><h4>FACTURA Nº ${String(s.inv).padStart(5,'0')}</h4></div>
 <p style="font-size:14px">Fecha: ${s.fecha}<br>Cliente: ${esc(s.cli)}<br>NIT/CI: ${esc(s.nit)}</p>
 <table><thead><tr><th>Producto</th><th>Cant.</th><th>Subtotal</th></tr></thead><tbody>${s.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${fmt(i.qty*i.price)}</td></tr>`).join('')}</tbody></table>
 <p style="text-align:right;margin:10px 0">${s.desc>0?`Descuento cliente mágico ${s.cm} (10%): -${fmt(s.desc)}<br>`:''}Subtotal: ${fmt(sub)}<br>IVA 13%: ${fmt(s.total-sub)}<br><b class="big">TOTAL: ${fmt(s.total)}</b></p>
 <p style="font-size:13px">Pago: ${s.pago}${s.pago==='Efectivo'?` · Recibido ${fmt(s.rec)} · Cambio ${fmt(s.rec-s.total)}`:''}</p>
 <div class="row"><button class="b" onclick="closeM();offerMagic()">Continuar</button></div>`)}

/* PRODUCTOS */
function nextCode(cat){const pre=CATS[cat];const m=db.products.filter(p=>p.code.startsWith(pre+'-')).reduce((a,p)=>Math.max(a,+p.code.slice(3)),0);return pre+'-'+String(m+1).padStart(3,'0')}
$('pCat').onchange=()=>$('pCod').value=nextCode($('pCat').value);
function renderProducts(){$('pCod').value=nextCode($('pCat').value);
 $('pBody').innerHTML=db.products.map(p=>{const e=p.stock<=0?['Agotado','var(--bad)']:p.stock<=5?['Stock bajo','var(--warn)']:['Hay stock','var(--ok)'];
 return `<tr><td>${p.code}</td><td>${esc(p.name)}</td><td>${esc(p.cat)}</td><td>${esc(p.sup)}</td><td>${fmt(p.buy)}</td><td>${fmt(p.sell)}</td><td>${p.stock}</td><td><span class="tag" style="background:${e[1]}">${e[0]}</span></td><td style="white-space:nowrap"><button class="b s" data-e="${p.code}">Editar</button><button class="b g s" data-s="${p.code}">+ Stock</button></td></tr>`}).join('')}
$('bSave').onclick=()=>{const n=$('pNom').value.trim(),sup=$('pSup').value.trim(),buy=parseFloat($('pBuy').value),sell=parseFloat($('pSell').value),stk=parseInt($('pStk').value);
 if(!n||!sup)return toast('Complete nombre y proveedor');
 if(!(buy>=0)||!(sell>0)||!(stk>=0))return toast('Revise precios y cantidad');
 if(sell<buy)return toast('El precio de venta es menor al de compra');
 db.products.push(P($('pCod').value,n,$('pCat').value,sup,buy,sell,stk));save();
 ['pNom','pSup','pBuy','pSell','pStk'].forEach(i=>$(i).value='');renderProducts();toast('Producto registrado')};
$('pBody').onclick=e=>{const t=e.target;
 if(t.dataset.e){const p=find(t.dataset.e);
  modal(`<h3 style="margin-top:0;color:var(--pri)">Editar ${p.code}</h3><div class="grid" style="grid-template-columns:1fr"><div><label>Nombre</label><input id="mN" value="${esc(p.name)}"></div><div><label>Proveedor</label><input id="mS" value="${esc(p.sup)}"></div><div><label>Precio de compra (Bs)</label><input type="number" id="mB" value="${p.buy}" step="0.5"></div><div><label>Precio de venta (Bs)</label><input type="number" id="mV" value="${p.sell}" step="0.5"></div></div><div class="row"><button class="b g" id="mOk">Guardar</button><button class="b r" onclick="closeM()">Cancelar</button></div>`);
  $('mOk').onclick=()=>{const b=parseFloat($('mB').value),v=parseFloat($('mV').value);if(!$('mN').value.trim()||!(b>=0)||!(v>0))return toast('Datos inválidos');
   Object.assign(p,{name:$('mN').value.trim(),sup:$('mS').value.trim(),buy:b,sell:v});save();closeM();renderProducts();toast('Producto actualizado')}}
 if(t.dataset.s){const p=find(t.dataset.s);
  modal(`<h3 style="margin-top:0;color:var(--pri)">Agregar stock</h3><p>${esc(p.name)} · stock actual: <b>${p.stock}</b></p><label>Cantidad a agregar</label><input type="number" id="mQ" min="1" value="10"><div class="row"><button class="b g" id="mOk">Agregar</button><button class="b r" onclick="closeM()">Cancelar</button></div>`);
  $('mOk').onclick=()=>{const q=parseInt($('mQ').value);if(!(q>0))return toast('Cantidad inválida');p.stock+=q;save();closeM();renderProducts();toast('Stock actualizado')}}};

/* REPORTE */
function fillRepProducts(){const c=$('fCat').value;$('fProd').innerHTML='<option value="">Todos los productos</option>'+db.products.filter(p=>!c||p.cat===c).map(p=>`<option value="${p.code}">${esc(p.name)}</option>`).join('')}
$('fCat').onchange=()=>{fillRepProducts();};
$('fModo').onchange=()=>$('fMesW').classList.toggle('hide',$('fModo').value==='Solo año');
function search(){const y=$('fAnio').value,m=String($('fMes').selectedIndex+1).padStart(2,'0'),mo=$('fModo').value==='Mes y año',c=$('fCat').value,pr=$('fProd').value;let rows=[];
 db.sales.forEach(s=>{if(s.fecha.slice(0,4)!==String(y)||(mo&&s.fecha.slice(5,7)!==m))return;
  s.items.forEach(i=>{if((c&&i.cat!==c)||(pr&&i.code!==pr))return;rows.push({f:s.fecha,c:s.cli,p:i.name,q:i.qty,t:i.qty*i.price*(s.f||1),pg:s.pago,u:i.qty*(i.price*(s.f||1)-i.cost)})})});
 $('rBody').innerHTML=rows.length?rows.map(r=>`<tr><td>${r.f}</td><td>${esc(r.c)}</td><td>${esc(r.p)}</td><td>${r.q}</td><td>${fmt(r.t)}</td><td>${r.pg}</td><td>${fmt(r.u)}</td></tr>`).join(''):'<tr><td colspan="7" style="opacity:.6">Sin ventas registradas para este filtro</td></tr>';
 const T=rows.reduce((a,r)=>a+r.t,0);$('rU').textContent=rows.reduce((a,r)=>a+r.q,0);$('rT').textContent=fmt(T);$('rI').textContent=fmt(T-T/(1+IVA));$('rUt').textContent=fmt(rows.reduce((a,r)=>a+r.u,0))}
$('bBus').onclick=search;
$('bLim').onclick=()=>{const d=new Date();$('fModo').value='Mes y año';$('fMesW').classList.remove('hide');$('fMes').selectedIndex=d.getMonth();$('fAnio').value=d.getFullYear();$('fCat').value='';fillRepProducts();search()};

/* inicio */
$('vFecha').value=today();$('pCat').innerHTML=opts(Object.keys(CATS));$('fCat').innerHTML=opts(Object.keys(CATS),'Todas las categorías');
$('fMes').innerHTML=opts(MESES);$('modal').onclick=e=>{if(e.target.id==='modal')closeM()};
$('bLim').click();fillSaleProducts();renderCart();

/* navegación por tarjetas, login */
function go(v){$('resumen').classList.toggle('hide',v!=='home');['home','venta','prod','rep','cli'].forEach(x=>$(x).classList.toggle('hide',x!==v));$('bBack').classList.toggle('hide',v==='home');
 if(v==='home'){$('svTxt').textContent=fmt(db.products.reduce((a,p)=>a+p.stock*p.buy,0))+' a costo';renderSummary()}
 if(v==='venta')fillSaleProducts();if(v==='prod')renderProducts();if(v==='rep'){fillRepProducts();search()}if(v==='cli')renderClients()}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$('bBack').onclick=()=>go('home');
$('hoy').textContent=new Date().toLocaleDateString('es-BO',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
/* CUENTAS DE ACCESO: se guardan localmente en este navegador */
let accounts=[];
try{accounts=JSON.parse(localStorage.getItem('mm_accounts_v1'))||[]}catch(e){accounts=[]}
if(!accounts.some(a=>a.username==='admin'))accounts.unshift({username:'admin',password:'1234'});
const saveAccounts=()=>{try{localStorage.setItem('mm_accounts_v1',JSON.stringify(accounts))}catch(e){toast('No se pudieron guardar las cuentas')}};
saveAccounts();
let currentUser='admin';
function renderAccountChoices(){
 const box=$('accountChoices');
 box.innerHTML=accounts.map(a=>`<button class="account-choice" type="button" data-account="${esc(a.username)}"><span class="account-avatar">${esc(a.username.charAt(0).toUpperCase())}</span><span class="account-name">${esc(a.username)}</span><span class="account-arrow">›</span></button>`).join('');
 box.querySelectorAll('[data-account]').forEach(b=>b.onclick=()=>{$('lUser').value=b.dataset.account;$('lPass').focus()});
}
function openAccountManager(){
 modal(`<h3 style="margin-top:0;color:var(--pri)">Administrar cuentas</h3>
 <p style="font-size:13px">Agrega una cuenta nueva o cambia la contraseña de una cuenta existente.</p>
 <h4 style="margin-bottom:8px">＋ Agregar cuenta</h4>
 <label>Nuevo usuario</label><input id="newAccountUser" autocomplete="off" placeholder="Ej. vendedor2">
 <label style="margin-top:8px">Contraseña</label><input id="newAccountPass" type="password" placeholder="Crea una contraseña">
 <button class="b g" id="createAccount" style="width:100%;margin-top:10px">Crear cuenta</button>
 <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
 <h4 style="margin-bottom:8px">Cambiar contraseña</h4>
 <label>Cuenta</label><select id="changeAccountUser">${accounts.map(a=>`<option value="${esc(a.username)}">${esc(a.username)}</option>`).join('')}</select>
 <label style="margin-top:8px">Contraseña actual</label><input id="oldAccountPass" type="password" placeholder="Contraseña actual">
 <label style="margin-top:8px">Nueva contraseña</label><input id="newAccountPass2" type="password" placeholder="Nueva contraseña">
 <div class="row"><button class="b" id="changeAccountPassword">Guardar contraseña</button><button class="b r" onclick="closeM()">Cerrar</button></div>`);
 $('createAccount').onclick=()=>{
  const username=$('newAccountUser').value.trim(),password=$('newAccountPass').value;
  if(!/^[a-zA-Z0-9._-]{3,20}$/.test(username))return toast('El usuario debe tener 3 a 20 caracteres (letras, números, punto, guion o guion bajo)');
  if(password.length<4)return toast('La contraseña debe tener al menos 4 caracteres');
  if(accounts.some(a=>a.username.toLowerCase()===username.toLowerCase()))return toast('Ese nombre de usuario ya existe');
  accounts.push({username,password});saveAccounts();renderAccountChoices();closeM();$('lUser').value=username;$('lPass').value='';toast('Cuenta creada correctamente');
 };
 $('changeAccountPassword').onclick=()=>{
  const a=accounts.find(x=>x.username===$('changeAccountUser').value),old=$('oldAccountPass').value,nw=$('newAccountPass2').value;
  if(!a||a.password!==old)return toast('La contraseña actual es incorrecta');
  if(nw.length<4)return toast('La nueva contraseña debe tener al menos 4 caracteres');
  a.password=nw;saveAccounts();closeM();toast('Contraseña actualizada correctamente');
 };
}
renderAccountChoices();
$('bAccounts').onclick=openAccountManager;
$('bLog').onclick=()=>{const username=$('lUser').value.trim(),password=$('lPass').value,a=accounts.find(x=>x.username.toLowerCase()===username.toLowerCase()&&x.password===password);
 if(a){currentUser=a.username;$('currentUserLabel').textContent=currentUser;$('login').style.display='none';$('lPass').value='';go('home')}
 else toast('Usuario o contraseña incorrectos')};
$('lPass').onkeydown=e=>{if(e.key==='Enter')$('bLog').click()};
$('bOut').onclick=()=>{$('login').style.display='flex';$('lPass').value='';renderAccountChoices()};
/* stock valorizado */
$('cSV').onclick=()=>{const by={};let tu=0,tc=0,tv=0;db.products.forEach(p=>{const r=by[p.cat]=by[p.cat]||{u:0,c:0,v:0};r.u+=p.stock;r.c+=p.stock*p.buy;r.v+=p.stock*p.sell;tu+=p.stock;tc+=p.stock*p.buy;tv+=p.stock*p.sell});
 modal(`<h3 style="margin-top:0;color:var(--pri)">Stock valorizado</h3><div class="wrap"><table><thead><tr><th>Categoría</th><th>Unid.</th><th>A costo</th><th>A venta</th></tr></thead><tbody>${Object.keys(by).map(k=>`<tr><td>${esc(k)}</td><td>${by[k].u}</td><td>${fmt(by[k].c)}</td><td>${fmt(by[k].v)}</td></tr>`).join('')}<tr><th>TOTAL</th><th>${tu}</th><th>${fmt(tc)}</th><th>${fmt(tv)}</th></tr></tbody></table></div><p style="font-size:13px">Ganancia potencial: <b>${fmt(tv-tc)}</b></p><div class="row"><button class="b" onclick="closeM()">Cerrar</button></div>`)};
/* cliente mágico en la venta */
function resetMagic(){magic=null;document.querySelector('[name=cm][value=No]').checked=true;$('vCli').readOnly=$('vNit').readOnly=false;$('cmInfo').classList.add('hide')}
document.querySelectorAll('[name=cm]').forEach(r=>r.onchange=()=>{if(r.value==='No'){const was=magic;resetMagic();if(was){$('vCli').value=$('vNit').value=''}renderCart()}else askMagic()});
function askMagic(){modal(`<h3 style="margin-top:0;color:var(--pri)">Cliente mágico ✨</h3><label>Número de cliente mágico (CM + fecha de nacimiento DDMMAAAA)</label><input id="mNum" placeholder="CM-12012004"><div class="row"><button class="b g" id="mOk">Buscar</button><button class="b r" onclick="closeM();resetMagic();renderCart()">Cancelar</button></div>`);
 $('mOk').onclick=()=>{const q=nrm($('mNum').value),c=db.clients.find(x=>nrm(x.num)===q);if(!c)return toast('Número de cliente mágico no encontrado');
  magic=c;$('vCli').value=c.name;$('vNit').value=c.nit;$('vCli').readOnly=$('vNit').readOnly=true;$('cmInfo').textContent='✨ '+c.num+' · '+c.name+' · 10% de descuento aplicado';$('cmInfo').classList.remove('hide');closeM();renderCart()}}
function offerMagic(){const s=last;if(!s||s.cm)return;
 modal(`<h3 style="margin-top:0;color:var(--pri)">¿Desea ser cliente mágico? ✨</h3><p>Obtenga <b>10% de descuento</b> en todas sus próximas compras.</p><div class="row"><button class="b g" id="mY">Sí, quiero</button><button class="b r" onclick="closeM()">No, gracias</button></div>`);
 $('mY').onclick=()=>regForm(s.cli==='Sin nombre'?'':s.cli,s.nit==='0'?'':s.nit,s)}
function regForm(n,nit,sale){
 modal(`<h3 style="margin-top:0;color:var(--pri)">Registro de cliente mágico ✨</h3><div class="grid" style="grid-template-columns:1fr"><div><label>Nombre completo</label><input id="kN" value="${esc(n)}"></div><div><label>NIT/CI</label><input id="kI" value="${esc(nit)}"></div><div><label>Fecha de nacimiento (será su número: CM-DDMMAAAA)</label><input type="date" id="kB" max="${today()}"></div></div><div class="row"><button class="b g" id="mOk">Registrar</button><button class="b r" onclick="closeM()">Cancelar</button></div>`);
 $('mOk').onclick=()=>{const nm=$('kN').value.trim(),id=$('kI').value.trim(),b=$('kB').value;
  if(!nm||!id||!b)return toast('Complete nombre, NIT/CI y fecha de nacimiento');
  const ex=db.clients.find(c=>c.nit===id);if(ex)return toast('Ese NIT/CI ya es cliente mágico: '+ex.num);
  const c={num:mkNum(b),name:nm,nit:id,birth:b,since:today()};db.clients.push(c);
  if(sale){sale.cm=c.num;sale.cli=nm;sale.nit=id}save();
  modal(`<div style="text-align:center"><h3 style="margin-top:0;color:var(--pri)">¡Bienvenido a Mundo Mágico! ✨</h3><p>Su número de cliente mágico (CM + fecha de nacimiento) es</p><div class="big" style="font-size:30px">${c.num}</div><p style="font-size:13px">Preséntelo en su próxima compra para recibir 10% de descuento.</p><button class="b" onclick="closeM();renderClients()">Listo</button></div>`)}}
$('bNewC').onclick=()=>regForm('','',null);
/* historial de clientes */
const keyOf=s=>s.cm?'M'+s.cm:'C'+s.cli+'|'+s.nit;
function renderClients(){const f=$('cFil').value,map={};
 db.clients.forEach(c=>map['M'+c.num]={tipo:'Mágico',num:c.num,name:c.name,nit:c.nit,birth:c.birth,k:'M'+c.num,n:0,t:0,last:'—'});
 db.sales.forEach(s=>{const k=keyOf(s);const r=map[k]=map[k]||{tipo:'Casual',num:'—',name:s.cli,nit:s.nit,birth:'—',k,n:0,t:0,last:'—'};r.n++;r.t+=s.total;if(r.last==='—'||s.fecha>r.last)r.last=s.fecha});
 const rows=Object.values(map).filter(r=>f==='Todos'||r.tipo===f);
 $('cBody').innerHTML=rows.length?rows.map(r=>`<tr><td>${r.num}</td><td><span class="tag" style="background:${r.tipo==='Mágico'?'var(--pri)':'var(--warn)'}">${r.tipo}</span></td><td>${esc(r.name)}</td><td>${esc(r.nit)}</td><td>${r.birth}</td><td>${r.n}</td><td>${fmt(r.t)}</td><td>${r.last}</td><td><button class="b s" data-h="${esc(r.k)}">Historial</button></td></tr>`).join(''):'<tr><td colspan="9" style="opacity:.6">Aún no hay clientes</td></tr>'}
$('cFil').onchange=renderClients;
function mkNum(b){const base='CM-'+b.slice(8,10)+b.slice(5,7)+b.slice(0,4);let n=base,k=2;while(db.clients.some(c=>c.num===n))n=base+'-'+k++;return n}
const nrm=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^CM/,'');
function renderSummary(){const t=today(),S=db.sales,P=db.products,sum=a=>a.reduce((x,s)=>x+s.total,0);
 const hoy=S.filter(s=>s.fecha===t),mes=S.filter(s=>s.fecha.slice(0,7)===t.slice(0,7));
 const ut=mes.reduce((a,s)=>a+s.items.reduce((b,i)=>b+i.qty*(i.price*(s.f||1)-i.cost),0),0);
 const k=[['Ventas de hoy',fmt(sum(hoy)),hoy.length+' operaciones'],['Ventas del mes',fmt(sum(mes)),mes.length+' operaciones'],['Utilidad del mes',fmt(ut),'estimada'],['IVA del mes (13%)',fmt(sum(mes)*IVA/(1+IVA)),'incluido en precios'],
 ['Productos activos',P.length,P.reduce((a,p)=>a+p.stock,0)+' unidades en stock'],['Stock valorizado',fmt(P.reduce((a,p)=>a+p.stock*p.buy,0)),'a venta: '+fmt(P.reduce((a,p)=>a+p.stock*p.sell,0))],
 ['Clientes mágicos',db.clients.length,'10% de descuento'],['Clientes casuales',new Set(S.filter(s=>!s.cm).map(keyOf)).size,S.length+' ventas en total']];
 $('kpis').innerHTML=k.map(x=>`<div class="card" style="text-align:center;margin:0"><div style="font-size:13px">${x[0]}</div><div class="big">${x[1]}</div><div style="font-size:12px;opacity:.7">${x[2]}</div></div>`).join('');
 $('sUlt').innerHTML=S.length?S.slice(-5).reverse().map(s=>`<tr><td>${s.fecha}</td><td>${esc(s.cli)}</td><td>${s.pago}</td><td><b>${fmt(s.total)}</b></td></tr>`).join(''):'<tr><td style="opacity:.6">Sin ventas aún</td></tr>';
 const top={};S.forEach(s=>s.items.forEach(i=>top[i.name]=(top[i.name]||0)+i.qty));
 const tl=Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('sTop').innerHTML=tl.length?tl.map(x=>`<tr><td>${esc(x[0])}</td><td><b>${x[1]} uds.</b></td></tr>`).join(''):'<tr><td style="opacity:.6">Sin ventas aún</td></tr>';
 const al=P.filter(p=>p.stock<=5);
 $('sAl').innerHTML=al.length?al.map(p=>`<div style="padding:4px 0"><span class="tag" style="background:${p.stock?'var(--warn)':'var(--bad)'}">${p.stock?'Stock bajo':'Agotado'}</span> ${esc(p.name)} (${p.stock})</div>`).join(''):'<div style="color:var(--ok)">✓ Todos los productos tienen existencias suficientes</div>'}
$('cBody').onclick=e=>{const k=e.target.dataset.h;if(!k)return;const ss=db.sales.filter(s=>keyOf(s)===k);
 modal(`<h3 style="margin-top:0;color:var(--pri)">Historial de compras</h3>${ss.length?`<div class="wrap"><table><thead><tr><th>Fecha</th><th>Detalle</th><th>Total</th></tr></thead><tbody>${ss.map(s=>`<tr><td>${s.fecha}</td><td>${s.items.map(i=>i.qty+' x '+esc(i.name)).join(', ')}${s.desc>0?' (-10%)':''}</td><td>${fmt(s.total)}</td></tr>`).join('')}</tbody></table></div>`:'<p>Sin compras registradas.</p>'}<div class="row"><button class="b" onclick="closeM()">Cerrar</button></div>`)};
