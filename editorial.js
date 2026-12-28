const ownRoles=()=>room?.owned??(room?.mine!=null?[room.mine]:[])
const teamURL=c=>pageBase+'?team='+encodeURIComponent(c)
function inviteQR(code){
 if(!/^[A-Z2-9]{7}$/.test(code))return
 const qr=new PressQR(-1,0),u=teamURL(code)
 qr.addData(u);qr.make()
 const n=qr.getModuleCount(),w=n+8
 let dots=''
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))dots+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+w+'" width="'+w*14+'" height="'+w*14+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+dots+'"/></svg>'
 const d=document.createElement('dialog')
 d.className='qrSheet'
 d.innerHTML='<form method=dialog><button class=pill>Закрыть ×</button></form><small>Вход в редакцию</small><h3>'+code+'</h3>'+svg+'<p>Наведи камеру на код и выбери свободную роль.</p><a download="team-'+code+'.svg" href="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'">Скачать QR-код</a>'
 document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
function qrButton(c){return '<button class="pill qrBtn" onclick="inviteQR(\''+c+'\')">QR-код</button>'}
function identity(){
 const me=room.members[room.mine]
 return `<div class=byline><label>Имя или псевдоним<input id=nick maxlength=24 autocomplete=off placeholder="Например, Тася" value="${esc(me?.nick||'')}"></label>
 ${!room.name||me&&room.canName?'<label>Название редакции<input id=deskName maxlength=36 placeholder="Например, Перемена" value="'+esc(room.name||'')+'"></label>':''}
 ${me?'<button class=pill onclick="renameDesk()">Сохранить</button>':''}</div><small>Без фамилий и контактов. Подпись видна коллегам и преподавателю.</small>`
}
function profileData(){return {nick:q('nick')?.value.trim(),deskName:q('deskName')?.value.trim()}}
async function renameDesk(){
 if(await request('profile',profileData()))lobby()
}
async function takeRole(i){
 if(!room)return mission(i)
 if(ownRoles().includes(i))return changeRole(i)
 if(room.members[i])return
 const info=profileData()
 if(!info.nick&&!ownRoles().length){q('nick')?.focus();return alertError('Впиши имя или псевдоним перед выбором роли.')}
 if(ownRoles().length&&!confirm('Добавить роль «'+data[i][0]+'»? Текущая роль и её баллы сохранятся.'))return
 if(await request('join',{...info,role:i}))lobby()
}
async function changeRole(i,k){
 if(!ownRoles().includes(i))return
 if(room.mine!==i&&!await request('read',{active:i}))return
 if(readyFinal())return finale()
 if(k!=null)return [mission,desk,third][k](i)
 lobby()
}
function roleTabs(){
 if(ownRoles().length<2)return ''
 return '<div class=roleTabs><small>Мои роли</small>'+ownRoles().map(i=>`<button aria-pressed="${room.mine===i}" onclick="changeRole(${i})">${data[i][0]}${room.final?.[i+1]?.done?' ✓':''}</button>`).join('')+'</div>'
}
function vacancies(){
 const open=data.flatMap(([role],i)=>room.members[i]?[]:[`<div class=rows><button class=pill onclick="takeRole(${i})">${role} →</button> ${staff[i][0]}</div>`]).join('')
 if(room.mine!=null)return open?'<details><summary>Совместить роли</summary>'+open+'</details>':''
 return open?'<h3>Выбери свободную роль</h3>'+open:'<p>Все роли заняты.</p>'
}
function showTeam(){
 const i=room.mine,m=room.members[i]
 draw(`<section class=inside id=lobbyChoice>${topbar()}<div class=invite><strong>${room.code}</strong>${qrButton(room.code)}<button class=pill onclick="shareRoom(this)">Ссылка команды</button><button onclick="gate()">Другая команда →</button></div>
 <h2 id=edition>${esc(room.name||'Новая редакция')}</h2>${m?'<details><summary>Изменить подпись и данные редакции</summary>'+identity()+'</details>':identity()}
 <div id=roster>${vacancies()}</div>
 <button class=pill onclick="issue()">Наш выпуск →</button>
 ${m?`<div class=work><div><h3>${data[i][0]}</h3>${profile(i)}${[0,1,2].map(j=>`<div class=rows><button ${progress(i)<j?'disabled':''} onclick="changeRole(${i},${j})">0${j+1} · ${jobs[i+j*5][0]} ${progress(i)>j?'✓':'→'}</button></div>`).join('')}</div>
 <aside class=panel><small>${labels[i]}</small>${progress(i)<3?'<p>Пройди три станции, чтобы выбрать материал для общей полосы.</p>':blocks[i].map((txt,j)=>`<button class=slot onclick="sendPick(${j})">${txt}<br><b>${m.pick===j?'✓ В номере':'Передать в номер →'}</b></button>`).join('')}</aside></div>`:data.map(([r],j)=>'<details><summary>'+r+' · обязанности</summary>'+profile(j)+'</details>').join('')}</section>`)
 watch('lobby')
}
function gameTray(i,s){
 const list=data[i][4].split('|'),bin=bins[i]
 if(!bin){
 const sub=i===0?'Маркер корректуры · нажимай на предложения, чтобы подчеркнуть их. Повторный щелчок убирает пометку.':'Монтажная лента · выбери секунду для просмотра. Нажимай на фрагменты под монитором, чтобы пометить их для замены.'
 return `<div class=playHint>${sub}</div>${i===2?'<div class=monitor><output id=playFrame></output><input aria-label="Секунда просмотра" type=range min=0 max=29 value=0 oninput="seekClip(+this.value)"></div>':''}${tray(i,s)}<div class=marked id=marked aria-live=polite></div>`
 }
 const hint=i===1?'Перетащи снимок в папку или нажми на её название.':i===3?'Поставь штамп на дело. Для следующего дела архив откроется сам.':'Перетащи записку в дело или выбери дело нажатием.'
 return `<div class=playHint>${hint} Вернуться к карточке можно по её номеру.</div>
 <div id=cardDeck class="cardDeck t${i}"><div class=strip>${list.map((_,j)=>`<button type=button onclick="flipCard(${j})">${j+1}</button>`).join('')}</div>
 ${list.map((t,j)=>`<div class=caseCard draggable="${!s.done}" ondragstart="event.dataTransfer.setData('text/plain','case-${j}')"><small>${['','Снимок','','Дело','Записка'][i]} № ${j+1} / ${list.length}</small>${i===1?photo(j):''}<h3>${esc(t)}</h3>${bin[0].split('|').map((_,n)=>`<input hidden type=radio name=c${j} value="${n}" ${(s.done?bin[1][j]:s.picks?.[j])==n?'checked':''}>`).join('')}</div>`).join('')}
 <div class=sortTargets>${bin[0].split('|').map((t,n)=>`<button ${s.done?'disabled':''} ondragover="event.preventDefault()" ondrop="event.preventDefault();if(event.dataTransfer.getData('text/plain')==='case-'+cardNow)fileCard(${n})" onclick="fileCard(${n})">${t}<small></small></button>`).join('')}</div><div class=marked id=marked aria-live=polite></div></div>`
}
let cardNow=0
function flipCard(j){
 cardNow=j
 const arr=picks(current),deck=q('cardDeck')
 deck.querySelectorAll('.caseCard').forEach((x,k)=>x.hidden=k!==j)
 deck.querySelectorAll('.strip button').forEach((x,k)=>{x.setAttribute('aria-pressed',k===j);x.textContent=(k+1)+(arr[k]!=null?' ✓':'')})
 deck.querySelectorAll('.sortTargets button').forEach((x,k)=>{x.setAttribute('aria-pressed',arr[j]==k);x.querySelector('small').textContent='Карточки · '+(arr.flatMap((v,n)=>v==k?[n+1]:[]).join(', ')||'—')})
 q('marked').textContent='Разобрано '+arr.filter(x=>x!=null).length+' из '+arr.length+(arr[j]!=null?' · '+bins[current][0].split('|')[arr[j]]:'')
}
function fileCard(k){
 if(state[current]?.done)return
 q('cardDeck').querySelector('input[name=c'+cardNow+'][value="'+k+'"]').checked=true
 remember(current)
 const a=picks(current),n=a.findIndex((x,j)=>j>cardNow&&x==null)
 flipCard(n>=0?n:a.includes(null)?a.indexOf(null):cardNow)
}
function seekClip(t){
 let labels=data[2][4].split('|')
 q('playFrame').textContent='00:'+String(t).padStart(2,'0')+'  /  '+labels[Math.floor(t/10)].split(' · ')[1]+'  •  Звук: голос и музыка'
}
function updateMarks(i){
 if(!q('marked')||bins[i])return
 const a=picks(i).flatMap((v,k)=>v?[k+1]:[])
 q('marked').textContent=(i===0?'В корректуру · предложения ':'Под замену · фрагменты ')+(a.join(', ')||'пока нет пометок')
}
function initTray(i){
 if(bins[i])return flipCard(0)
 if(i===2)seekClip(0)
 updateMarks(i)
}
