const C={peer:null,reply:null,by:{},q:{}};let QZ=[],QT='test';
const ava=u=>u?.avatar_url?`<img src="${esc(u.avatar_url)}" alt="">`:esc([...(u?.name||'؟')][0]);
const tgl=()=>{if(innerWidth<=800){$('#sd').classList.toggle('open');$('#ov').classList.toggle('on')}else $('.wrap').classList.toggle('col')};
const shrink=(f,max)=>new Promise(r=>{const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(r,'image/jpeg',.85)};i.src=URL.createObjectURL(f)});
async function upl(f,max,pre){const b=await shrink(f,max),p=`${S.me.id}/${pre}-${Date.now()}.jpg`,r=await sb.storage.from('user').upload(p,b,{contentType:'image/jpeg'});return r.error?null:sb.storage.from('user').getPublicUrl(p).data.publicUrl}
const instCard=()=>`<div class="pnl ic2"><b>با ما همراه باشید</b><p class="mu" style="margin:6px 0 14px">برنامه را نصب کنید و سریع‌تر به کارگروه علمی برسید.</p><button class="btn" onclick="inst2()">نصب برنامه</button></div>`;
function inst2(){if(dp){dp.prompt();dp=null}else toast('از منوی مرورگر گزینه‌ی نصب یا Add to Home Screen را بزنید')}
function profile(){
 main(`<h2 class=ttl>پروفایل</h2><form class="pnl" id="pf"><div class="row" style="margin-bottom:14px"><div class="av big" id="pa">${ava(S.me)}</div><label class="btn">تغییر عکس<input type=file id="pi" accept="image/*" hidden></label></div><label class=mu>نام</label><input name=n value="${esc(S.me.name)}" required><label class=mu>نام کاربری</label><input value="${esc(S.me.username)}" disabled><label class=mu>شماره تلفن</label><input value="${esc(S.me.phone||'')}" disabled><button class="btn pri">ذخیره</button></form>`);
 $('#pi').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=await upl(f,256,'avatar');if(!u)return toast('آپلود عکس ناموفق بود');const{error}=await sb.from('profiles').update({avatar_url:u}).eq('id',S.me.id);if(!error){S.me.avatar_url=u;$('#pa').innerHTML=ava(S.me);$('.avh').innerHTML=ava(S.me);toast('عکس پروفایل ذخیره شد')}};
 $('#pf').onsubmit=async e=>{e.preventDefault();const n=e.target.n.value,{error}=await sb.from('profiles').update({name:n}).eq('id',S.me.id);if(!error){S.me.name=n;toast('ذخیره شد')}}
}
/* پیام‌رسان */
async function msgView(){
 main(`<h2 class=ttl>پیام‌رسان</h2><div class="chat ${C.peer?'op':''}"><div class="pnl cl"><input id="ms" placeholder="جستجوی گفتگو یا نام کاربری..."><div id="cl"></div></div><div class="pnl cw" id="cw">${empty('یک گفتگو را انتخاب کنید.')}</div></div>`);
 if(!S.ch)S.ch=sb.channel('m').on('postgres_changes',{event:'*',schema:'public',table:'messages'},()=>S.view=='msg'&&msgRefresh()).on('postgres_changes',{event:'*',schema:'public',table:'room_messages'},()=>S.view=='msg'&&msgRefresh()).subscribe();
 $('#ms').oninput=convs;convs();if(C.peer)openChat(C.peer);
}
const msgRefresh=()=>C.peer&&$('#ml')?openChat(C.peer):$('#cl')&&convs();
const crow=(u,l)=>`<div class="cr ${C.peer==u.id?'on':''}" onclick="openChat('${u.id}')"><div class="av">${ava(u)}</div><div style="flex:1;min-width:0"><b>${esc(u.name)}</b><div class="mu ell">${l?(l.last.body?esc(l.last.body):'عکس'):'@'+esc(u.username)}</div></div>${l?.un?`<span class="bdg">${l.un.toLocaleString('fa-IR')}</span>`:''}</div>`;
async function convs(){
 const rooms=await roomRows();
 const q=($('#ms')?.value||'').trim().replace(/[%,()]/g,''),me=S.me.id;
 const{data:m=[]}=await sb.from('messages').select('*').or(`from_id.eq.${me},to_id.eq.${me}`).order('created_at',{ascending:false}).limit(500);
 const L={};m.forEach(x=>{const p=x.from_id==me?x.to_id:x.from_id;(L[p]=L[p]||{last:x,un:0}).un+=(x.to_id==me&&!x.read)?1:0});
 const ids=Object.keys(L),pr={};if(ids.length){const{data=[]}=await sb.from('public_profiles').select('*').in('id',ids);data.forEach(u=>pr[u.id]=u)}
 let h=ids.filter(i=>pr[i]&&(!q||(pr[i].name+pr[i].username).toLowerCase().includes(q.toLowerCase()))).map(i=>crow(pr[i],L[i]));
 if(q){const{data=[]}=await sb.from('public_profiles').select('*').or(`username.ilike.%${q}%,name.ilike.%${q}%`).neq('id',me).limit(50);h=h.concat(data.filter(u=>!L[u.id]).map(u=>crow(u)))}
 else{const{data=[]}=await sb.from('public_profiles').select('*').neq('id',me).order('name').limit(1000);h=h.concat(data.filter(u=>!L[u.id]).map(u=>crow(u)))}
 $('#cl').innerHTML=rooms+h.join('')||empty('هنوز گفتگویی ندارید.<br>نام کاربری را جستجو کنید.');
}
const bub=(x,me)=>{const mine=x.from_id==me,r=x.reply_to&&C.by[x.reply_to];
 return`<div class="bb ${mine?'me':''}">${r?`<div class="rq">${esc((r.body||'عکس').slice(0,60))}</div>`:''}${x.image_url?`<img src="${esc(x.image_url)}" alt="" onclick="open(this.src)">`:''}${x.body?`<div class="bd">${esc(x.body)}</div>`:''}<div class="mu bm">${new Date(x.created_at).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}${mine?(x.read?' <span style="color:#4f8cff">✓✓</span>':' ✓'):''}<a onclick="setRp(${x.id})">پاسخ</a>${mine?`<a onclick="delMsg(${x.id})">حذف</a>`:''}</div></div>`};
async function openChat(id){
 if(String(id).startsWith('g:'))return openRoom(+id.slice(2));
 const keep=$('#mt')?.value||'',me=S.me.id;C.peer=id;$('.chat').classList.add('op');
 const{data:u}=await sb.from('public_profiles').select('*').eq('id',id).maybeSingle();
 const{data:m=[]}=await sb.from('messages').select('*').or(`and(from_id.eq.${me},to_id.eq.${id}),and(from_id.eq.${id},to_id.eq.${me})`).order('created_at');
 const un=m.filter(x=>x.to_id==me&&!x.read).map(x=>x.id);if(un.length)sb.from('messages').update({read:true}).in('id',un).then(()=>convs());
 C.by={};m.forEach(x=>C.by[x.id]=x);
 $('#cw').innerHTML=`<div class="ch"><button class="ib bk" onclick="C.peer=null;$('.chat').classList.remove('op');convs()">›</button><div class="av">${ava(u)}</div><div><b>${esc(u?.name||'کاربر')}</b><div class="mu">@${esc(u?.username||'')}</div></div></div><div class="ml" id="ml">${m.map(x=>bub(x,me)).join('')||empty('پیامی نیست. اولین پیام را بفرستید.')}</div><div id="rp"></div><form class="cf2" id="mf2"><label class="ib">${ico('plus')}<input type=file id="mi" accept="image/*" hidden></label><input id="mt" placeholder="پیام..." autocomplete=off><button class="btn">ارسال</button></form>`;
 $('#ml').scrollTop=1e9;$('#mt').value=keep;setRp(C.reply,1);
 $('#mf2').onsubmit=e=>{e.preventDefault();const t=$('#mt').value.trim();if(t){$('#mt').value='';send({body:t})}};
 $('#mi').onchange=async e=>{const f=e.target.files[0];if(!f)return;const g=await upl(f,1280,'chat');g?send({image_url:g}):toast('ارسال عکس ناموفق بود')};
}
function setRp(id,quiet){C.reply=id||null;const r=C.by[id];$('#rp').innerHTML=r?`<div class="rq">پاسخ به: ${esc((r.body||'عکس').slice(0,60))} <a onclick="setRp(null)" style="cursor:pointer">✕</a></div>`:'';if(r&&!quiet)$('#mt').focus()}
async function send(o){const{error}=await sb.from('messages').insert({from_id:S.me.id,to_id:C.peer,reply_to:C.reply,...o});if(error)return toast('ارسال نشد');C.reply=null;openChat(C.peer)}
async function delMsg(id){if(confirm('پیام حذف شود؟')){await sb.from('messages').delete().eq('id',id);openChat(C.peer)}}
/* آزمون */
async function quizView(){
 const{data:q=[]}=await sb.from('quizzes').select('id,title,description,type,questions').eq('published',true).order('created_at',{ascending:false});
 const{data:a=[]}=await sb.from('attempts').select('quiz_id,score,max').eq('user_id',S.me.id),A={};a.forEach(x=>A[x.quiz_id]=x);C.q=Object.fromEntries(q.map(z=>[z.id,z]));
 main(`<h2 class=ttl>آزمون</h2>`+(q.length?q.map(z=>{const t=A[z.id];return`<div class="pnl row"><div style="flex:1;min-width:160px"><b>${esc(z.title)}</b> <span class="tag">${z.type=='test'?'تستی':'تشریحی'}</span><div class="mu">${esc(z.description||'')}</div></div>${t?`<span class="tag">${t.score==null?'در انتظار تصحیح':'نمره: '+(+t.score).toLocaleString('fa-IR')+' از '+(+t.max).toLocaleString('fa-IR')}</span>`:`<button class="btn" onclick="takeQuiz(${z.id})">شروع آزمون</button>`}</div>`}).join(''):empty('هنوز آزمونی منتشر نشده است.')));
}
function takeQuiz(id){const z=C.q[id];
 main(`<h2 class=ttl>${esc(z.title)}</h2><form id="qf">${z.questions.map((q,i)=>`<div class="pnl"><b>${(i+1).toLocaleString('fa-IR')}. ${esc(q.t)}</b> <span class="mu">(${q.pts} نمره)</span>${z.type=='test'?q.o.map((o,j)=>`<label class="op2"><input type=radio name="q${i}" value="${j}" required>${esc(o)}</label>`).join(''):`<textarea name="q${i}" rows=4 required style="margin-top:10px"></textarea>`}</div>`).join('')}<button class="btn pri">پایان آزمون و ثبت پاسخ‌ها</button></form>`);
 $('#qf').onsubmit=async e=>{e.preventDefault();const d=new FormData(e.target),ans={};z.questions.forEach((_,i)=>ans[i]=z.type=='test'?+d.get('q'+i):d.get('q'+i));
  if(!confirm('پاسخ‌ها ثبت شود؟ امکان آزمون مجدد نیست.'))return;const{error}=await sb.from('attempts').insert({quiz_id:id,user_id:S.me.id,answers:ans});error?toast('ثبت نشد'):(toast('پاسخ‌ها ثبت شد'),quizView())}}
const nq=()=>({t:'',pts:1,o:['','','',''],c:-1});
function aQuiz(){QZ=[nq()];QT='test';
 $('#at').innerHTML=`<form class="pnl" id="qd"><select onchange="QT=this.value;qs()"><option value="test">آزمون تستی</option><option value="essay">آزمون تشریحی</option></select><input name=title placeholder="عنوان آزمون" required><textarea name=desc rows=2 placeholder="توضیحات"></textarea><div id="qlist"></div><button type=button class="btn" id="qadd">+ سؤال جدید</button> <button class="btn pri" style="margin-top:12px">انتشار آزمون</button></form>`;qs();$('#qd').onsubmit=pubQuiz;$('#qadd').onclick=()=>{QZ.push(nq());qs()}}
function qs(){$('#qlist').innerHTML=QZ.map((q,i)=>`<div class="pnl"><div class="row"><b>سؤال ${i+1}</b><span style="flex:1"></span><button type=button class="btn dg" onclick="QZ.splice(${i},1);qs()">حذف</button></div>${QT=='test'?'<div class="mu" style="margin:8px 0">کنار گزینه‌ی درست «صحیح» را بزنید.</div>':''}<textarea rows=2 placeholder="متن سؤال" oninput="QZ[${i}].t=this.value" required>${esc(q.t)}</textarea><input type=number min=0 step="any" value="${q.pts}" oninput="QZ[${i}].pts=+this.value" placeholder="نمره">${QT=='test'?q.o.map((o,j)=>`<div class="row" style="flex-wrap:nowrap"><label class="ok"><input type=radio name="c${i}" required ${q.c==j?'checked':''} onchange="QZ[${i}].c=${j}" style="width:auto;margin:0">صحیح</label><input value="${esc(o)}" placeholder="گزینه ${j+1}" oninput="QZ[${i}].o[${j}]=this.value" required></div>`).join(''):''}</div>`).join('')}
async function pubQuiz(e){e.preventDefault();const f=e.target;if(!QZ.length)return toast('حداقل یک سؤال لازم است');
 const{data,error}=await sb.from('quizzes').insert({type:QT,title:f.title.value,description:f.desc.value,questions:QZ.map(q=>({t:q.t,pts:q.pts||0,...(QT=='test'?{o:q.o}:{})})),published:true}).select('id').single();
 if(error)return alert('انتشار نشد: '+error.message);if(QT=='test'){const k=await sb.from('quiz_keys').insert({quiz_id:data.id,keys:QZ.map(q=>q.c)});if(k.error){await sb.from('quizzes').delete().eq('id',data.id);return alert('کلید آزمون ذخیره نشد: '+k.error.message)}}toast('آزمون منتشر شد');aQuiz()}
async function aScores(){
 const{data=[]}=await sb.from('attempts').select('*,u:profiles(name,username),qz:quizzes(title,type,questions)').order('score',{ascending:false,nullsFirst:false});
 $('#at').innerHTML=data.length?data.map((a,i)=>`<div class="pnl"><div class="row"><span class="tag">رتبه ${(i+1).toLocaleString('fa-IR')}</span><b style="flex:1">${esc(a.u?.name)} <span class="mu">@${esc(a.u?.username)}</span></b><span class="mu">${esc(a.qz?.title)} · ${fmt(a.created_at)}</span><b>${a.score==null?'تصحیح نشده':a.score+' از '+a.max}</b></div>${a.qz?.type=='essay'?`<div style="margin-top:10px">${a.qz.questions.map((q,j)=>`<div class="mu">${esc(q.t)}</div><div class="bd" style="margin-bottom:8px">${esc(a.answers[j])}</div>`).join('')}<div class="row"><input type=number step="any" id="g${a.id}" value="${a.score??''}" placeholder="نمره از ${a.max}" style="width:150px;margin:0"><button class="btn" onclick="grade(${a.id})">ثبت نمره</button></div></div>`:''}</div>`).join(''):empty('هنوز کسی در آزمونی شرکت نکرده است.');
}
async function grade(id){const v=$('#g'+id).value;if(v==='')return;await sb.from('attempts').update({score:+v}).eq('id',id);aScores()}
/* گروه و کانال */
async function roomRows(){const{data,error}=await sb.from('rooms').select('*').order('is_channel',{ascending:false}).order('id');
 if(error)return'';return`<button class="btn" style="width:100%;margin-bottom:8px" onclick="newRoom()">+ ساخت گروه</button>`+data.map(r=>`<div class="cr ${C.peer=='g:'+r.id?'on':''}" onclick="openChat('g:${r.id}')"><div class="av">${ico(r.is_channel?'mega':'user')}</div><div><b>${esc(r.name)}</b><div class="mu">${r.is_channel?'کانال اصلی':'گروه'}</div></div></div>`).join('')}
async function addMembers(room,text){const n=text.split(/[\s,،@]+/).filter(Boolean);if(!n.length)return;
 const{data=[]}=await sb.from('public_profiles').select('id').in('username',n);
 if(data.length){const{error}=await sb.from('room_members').upsert(data.map(u=>({room_id:room,user_id:u.id})),{ignoreDuplicates:true});if(error)return toast('افزودن عضو ناموفق بود')}
 toast(data.length<n.length?'بعضی نام‌های کاربری پیدا نشد':'اعضا اضافه شدند')}
async function newRoom(){const{data=[]}=await sb.from('public_profiles').select('*').neq('id',S.me.id).order('name').limit(1000);
 const d=document.createElement('div');d.className='mo';d.innerHTML=`<form class="md pn"><h3>ساخت گروه</h3><input name=n placeholder="نام گروه" required><div style="max-height:45vh;overflow-y:auto;text-align:start">${data.map(u=>`<label class="op2"><input type=checkbox value="${u.id}">${esc(u.name)} <span class="mu">@${esc(u.username)}</span></label>`).join('')}</div><button class="btn pri" style="margin-top:10px">ساخت</button></form>`;
 document.body.append(d);d.onclick=e=>e.target==d&&d.remove();
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.target,ids=[...f.querySelectorAll(':checked')].map(x=>x.value);
  const{data:r,error}=await sb.from('rooms').insert({name:f.n.value.trim(),owner:S.me.id}).select('id').single();if(error)return alert('ساخت گروه ناموفق: '+error.message);
  const m=await sb.from('room_members').insert([S.me.id,...ids].map(u=>({room_id:r.id,user_id:u})));if(m.error)toast('افزودن اعضا ناموفق بود');d.remove();C.peer='g:'+r.id;msgView()}}
async function openRoom(id){const key='g:'+id,keep=C.peer==key?$('#mt')?.value||'':'';C.peer=key;$('.chat').classList.add('op');
 const{data:r}=await sb.from('rooms').select('*').eq('id',id).single();
 const{data:m=[]}=await sb.from('room_messages').select('*').eq('room_id',id).order('created_at',{ascending:false}).limit(200);m.reverse();
 const ids=[...new Set(m.map(x=>x.user_id))],N={};if(ids.length){const{data=[]}=await sb.from('public_profiles').select('id,name').in('id',ids);data.forEach(u=>N[u.id]=u.name)}
 if(C.peer!=key||!r)return;
 $('#cw').innerHTML=`<div class="ch"><button class="ib bk" onclick="C.peer=null;$('.chat').classList.remove('op');convs()">›</button><b style="flex:1">${esc(r.name)}</b>${r.owner==S.me.id?'<button class="btn" id="am">+ عضو</button>':''}</div><div class="ml" id="ml">${m.map(x=>`<div class="bb ${x.user_id==S.me.id?'me':''}"><div class="mu">${esc(N[x.user_id]||'کاربر')}</div><div class="bd">${esc(x.body)}</div></div>`).join('')||empty('هنوز پیامی نیست.')}</div>${!r.is_channel||adm()?'<form class="cf2" id="mf2"><input id="mt" placeholder="پیام..." autocomplete=off><button class="btn">ارسال</button></form>':'<div class="mu">فقط مدیریت می‌تواند در این کانال پیام بگذارد.</div>'}`;
 $('#ml').scrollTop=1e9;if($('#am'))$('#am').onclick=()=>addMembers(id,prompt('نام کاربری:')||'');
 const f=$('#mf2');if(f){$('#mt').value=keep;f.onsubmit=async e=>{e.preventDefault();const body=$('#mt').value.trim();if(!body)return;const{error}=await sb.from('room_messages').insert({room_id:id,user_id:S.me.id,body});if(error)return toast('ارسال نشد');$('#mt').value='';openRoom(id)}}}
/* اعلانات و صفحه کاربر */
function aNews(){const c=S.cats.find(c=>c.name=='اعلامیه');if(!c)return $('#at').innerHTML=empty('ابتدا دسته‌ی «اعلامیه» را بسازید.');
 $('#at').innerHTML=`<form class="pnl" id="nf"><input name=h placeholder="عنوان اعلان" required><textarea name=b rows=4 placeholder="متن"></textarea><button class="btn pri">ثبت اعلان</button></form>`;
 $('#nf').onsubmit=async e=>{e.preventDefault();const f=e.target,{error}=await sb.from('posts').insert({category_id:c.id,body:f.h.value+'\n'+f.b.value,author_id:S.me.id});error?toast('ثبت نشد'):(toast('اعلان ثبت شد'),f.reset())}}
async function userPage(id){const{data:u}=await sb.from('profiles').select('*').eq('id',id).single();if(!u)return toast('کاربر پیدا نشد');
 $('#at').innerHTML=`<button class="btn" onclick="aUsers()" style="margin-bottom:12px">بازگشت</button><h2 class=ttl>پروفایل</h2><div class="pnl"><div class="av big" style="margin-bottom:14px">${ava(u)}</div><label class=mu>نام</label><input value="${esc(u.name)}" disabled><label class=mu>نام کاربری</label><input value="${esc(u.username)}" disabled><label class=mu>شماره تلفن</label><input value="${esc(u.phone||'')}" disabled></div>`}
/* واکنش و دیدگاه */
const EMO=[...'👍👎❤🔥👏😂🤣😊😍🥰😎🤩🥳😮😯🤔🤨😐😢😭😡🤯😱🙏🤝💪👌✌🫡👀💯✅❌❓❗⭐🌟✨🎉🏆🥇🎯💡📚🧠🔬🧪⚛📐🚀🌍💔💙💚💛💜🌹☕'];
let RX={},CM={},NM={};
async function extras(ids){if(!ids.length)return;
 const[r,c]=await Promise.all([sb.from('reactions').select('*').in('post_id',ids),sb.from('comments').select('*').in('post_id',ids).order('created_at')]);
 RX={};CM={};ids.forEach(i=>{RX[i]=[];CM[i]=[]});(r.data||[]).forEach(x=>RX[x.post_id]?.push(x));(c.data||[]).forEach(x=>CM[x.post_id]?.push(x));
 const u=[...new Set((c.data||[]).map(x=>x.user_id))];if(u.length){const{data=[]}=await sb.from('public_profiles').select('id,name').in('id',u);data.forEach(x=>NM[x.id]=x.name)}
 ids.forEach(i=>{drawRx(i);drawCm(i)})}
function drawRx(p){const el=$('#rx'+p);if(!el)return;const n={};let mine;RX[p].forEach(x=>{n[x.emoji]=(n[x.emoji]||0)+1;if(x.user_id==S.me.id)mine=x.emoji});
 el.innerHTML=Object.entries(n).map(([e,k])=>`<button class="btn ${mine==e?'pri':''}" style="width:auto" onclick="react(${p},'${esc(e)}')">${esc(e)} ${k.toLocaleString('fa-IR')}</button>`).join('')+`<button class="btn" onclick="picker(${p})" aria-label="واکنش">😊+</button>`}
function picker(p){const el=$('#pk'+p);el.innerHTML=EMO.map(e=>`<button class="btn" onclick="react(${p},'${e}')">${e}</button>`).join('');el.classList.toggle('on')}
async function react(p,e){const me=S.me.id,old=RX[p].find(x=>x.user_id==me);
 const{error}=old?.emoji==e?await sb.from('reactions').delete().match({post_id:p,user_id:me}):await sb.from('reactions').upsert({post_id:p,user_id:me,emoji:e});
 if(error)return toast('ثبت واکنش ناموفق بود');RX[p]=RX[p].filter(x=>x.user_id!=me);if(old?.emoji!=e)RX[p].push({user_id:me,emoji:e});$('#pk'+p).classList.remove('on');drawRx(p)}
function drawCm(p,open){const el=$('#cm'+p);if(!el)return;open=open??el.dataset.open=='1';el.dataset.open=open?'1':'';
 el.innerHTML=`<button class="btn" onclick="drawCm(${p},${!open})">💬 دیدگاه‌ها (${CM[p].length.toLocaleString('fa-IR')})</button>`+(open?CM[p].map(x=>`<div style="padding:10px 0;border-bottom:1px solid var(--bd)"><b>${esc(NM[x.user_id]||'کاربر')}</b> <span class="mu">${fmt(x.created_at)}</span>${x.user_id==S.me.id||adm()?` <a class="mu dg" style="cursor:pointer" onclick="delCm(${p},${x.id})">حذف</a>`:''}<div class="bd">${esc(x.body)}</div></div>`).join('')+`<form class="cf2" style="margin-top:10px" onsubmit="addCm(event,${p})"><input name=b placeholder="دیدگاه شما..." required maxlength=1000 style="margin:0"><button class="btn">ارسال</button></form>`:'')}
async function addCm(ev,p){ev.preventDefault();const body=ev.target.b.value.trim();if(!body)return;
 const{data,error}=await sb.from('comments').insert({post_id:p,user_id:S.me.id,body}).select().single();if(error)return toast('ثبت دیدگاه ناموفق بود');NM[S.me.id]=S.me.name;CM[p].push(data);drawCm(p,true)}
async function delCm(p,id){if(!confirm('دیدگاه حذف شود؟'))return;const{error}=await sb.from('comments').delete().eq('id',id);if(error)return toast('حذف نشد');CM[p]=CM[p].filter(x=>x.id!=id);drawCm(p,true)}
