const staff=[
['Проверяет текст и возвращает цитатам авторов.','Сравни черновик с оригиналом и разбери пять вырезок.','Основной текст статьи'],
['Отбирает снимки и оформляет обложку.','Разбери фототеку и расшифруй условия лицензий.','Заголовок и обложка'],
['Отвечает за видеоряд и звук.','Отметь спорные фрагменты ролика и проверь советы из монтажной.','Раскадровка ролика'],
['Решает, какие материалы можно публиковать.','Разбери архив и подбери статью закона для каждого из трёх дел.','Сведения об авторах и источниках'],
['Проверяет факты и работу с нейросетями.','Разберись в записках сотрудников и реши, какие материалы вернуть на доработку.','Вступление к статье']
]
function profile(i){return `<div class=profile>${staff[i][1]} Третья миссия — «${finalTasks[i][0]}».<p><i>В выпуске</i> · ${staff[i][2]}</p></div>`}
const device=localStorage.editorKey ||=crypto.randomUUID()
let room=null,roomScreen='',timer,epoch=0
const q=id=>document.getElementById(id)
function leaveScreen(){clearInterval(timer);roomScreen='';epoch++}
function persist(){localStorage.setItem(room?'paper-'+room.code:'redQuest',JSON.stringify(state))}
function solo(){room=null;state=JSON.parse(localStorage.redQuest||'{}');history.replaceState(null,'',pageBase);home()}
function alertError(msg){const target=q('network')||q('note');if(target)target.textContent=msg;else alert(msg)}
async function request(action,opts={}){
 const ticket=epoch
 try{
 const res=await teamFetch({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id:device,code:room?.code,...opts})})
 const next=await res.json()
 if(epoch!==ticket)return false
 if(next.error){alertError(next.error);return false}
 if(room?.code===next.code&&room.revision>next.revision)return false
 room=next;signal();delta=next.now-Date.now()
 const cache=JSON.parse(localStorage.getItem('paper-'+room.code)||'{}')
 state={}
 for(let m of Object.values(room.members))for(let [key,v] of Object.entries(m.work))state[key]={...cache[key],...v}
 if(room.mine!==null)for(let k of [room.mine,room.mine+5,room.mine+10])if(!state[k]&&cache[k])state[k]=cache[k]
 persist()
 return true
 }catch{if(epoch===ticket)alertError('Нет связи с редакцией. Проверь интернет и повтори действие.');return false}
}
async function connect(code){
 const id=code?.trim().toUpperCase()
 if(await request(id?'read':'new',{code:id})){localStorage.lastNews=room.code;history.replaceState(null,'',pageBase+'?team='+room.code);lobby()}
}
function gate(){
 draw(`<section class=inside><div class=tag>Групповой режим · 5 мест в редакции</div><h2>Соберите редакцию</h2><div class=work><div><h3>Есть код команды?</h3><form onsubmit="event.preventDefault();connect(q('code').value)"><input aria-label="Код команды" id=code pattern="[a-zA-Z2-9]{7}" maxlength=7 required placeholder="Код из 7 знаков" autocomplete=off><button class=cta>Войти →</button></form><p>Каждый участник открывает сайт в своём браузере и занимает одну роль. Имя и регистрация не нужны.</p><p id=network role=status></p>${/^[A-Z2-9]{7}$/.test(localStorage.lastNews)?'<button onclick="connect(localStorage.lastNews)">Вернуться в редакцию '+localStorage.lastNews+' →</button>':''}</div><aside class=panel><small>Организатору</small><p>Создай отдельную комнату для каждой команды. Передай её код или ссылку только этим пяти участникам.</p><button class=cta onclick="connect()">Создать команду +</button><p><button onclick="teacher()">Кабинет преподавателя →</button></p><p><button onclick="solo();roles()">Индивидуальный режим →</button></p></aside></div></section>`)
}
const blocks=[
['По наблюдению М. Орловой, уведомления могут отвлекать от подготовки ко сну. Попробуйте неделю записывать свои вечерние привычки.','М. Орлова предлагает заранее решить, когда отложить телефон. Что изменится, если выбрать это время самому?'],
['Телефон перед сном','После последнего сообщения'],
['План видео · Телефон на столе → сигнал уведомления → выключенный экран. Собственная съёмка и анимация с разрешения автора.','План видео · Часы → дневник наблюдений → запись в блокноте. Съёмка редакции и согласованная анимация.'],
['Источник пересказа — М. Орлова, «Вечерние привычки» (учебная заметка). Обложка по карточке IMG-02.','Снимок для обложки — А. Волкова. В основе текста — учебная заметка М. Орловой «Вечерние привычки».'],
['Кому вы отправили последнее сообщение вчера вечером? Сегодня мы разбираемся, с чего начинается подготовка ко сну.','Телефон уже лежит на столе, но экран снова загорелся. Мы решили присмотреться к привычкам, с которыми заканчивается наш день.']]
const labels=['Основной текст','Заголовок к обложке','Раскадровка','Выходные сведения','Вступление']
function progress(i){return [i,i+5,i+10].filter(k=>state[k]?.done).length}
function htmlBoard(){if(room.mine===null&&q("lobbyChoice"))return data.map((d,i)=>`<div class=card><small>0${i+1} · ${room.members[i]?'Занято':'Свободно'}</small><h3>${d[0]}</h3>${profile(i)}${room.members[i]?`<i>${progress(i)} из 3 поручений</i>`:`<button class=cta onclick="claim(${i})">Выбрать роль →</button>`}</div>`).join('')
return data.map((d,i)=>`<div class=rows><b>${d[0]}</b> ${i===room.mine?'· вы':''}<br>${!room.members[i]?room.mine===null?`<button onclick="lobby()">Посмотреть роли →</button>`:'Свободно':room.members[i].pick!=null?'✓ В номере':progress(i)+'/3 · '+(progress(i)==3?'Выбирает материал':'В работе')}</div>`).join('')}
function spread(){
 let r=room?room.members:Object.fromEntries(data.map((_,i)=>[i,{pick:0}])), ready=Object.values(r).filter(x=>x.pick!=null).length
 return `<small>Спецвыпуск · ${ready===5?'Номер собран':ready+' из 5 материалов'}</small>`+[1,4,0,2,3].map(i=>{
 let v=r[i]?.pick,txt=!room&&i===0?finalTasks[0][8]:blocks[i][v]
 return v==null?`<div class=slot>${labels[i]} · ${data[i][0]} ${i===room.mine?'<button onclick="lobby()">Подготовить →</button>':'— ожидается'}</div>`:(i===1?`<h2>${txt}</h2><div class="cover">${photo(1)}<strong>${txt}</strong></div>`:i===4?`<p class=intro>${txt}</p>`:i===2?`<blockquote>${txt}</blockquote>`:`<p>${txt}</p>`)+([1,2,3].includes(i)?`<p>${finalTasks[i][8]}</p>`:"")
 }).join('')
}
function statusLine(){return count()+' из 15 миссий · '+Math.round(Object.values(state).reduce((s,v)=>s+(v.score||0),0)*100)/100+' из 150 баллов'}
function watch(view){
 roomScreen=view
 timer=setInterval(async()=>{
 if(document.hidden)return
 const last=room.revision
 if(!await request('read')||roomScreen!==view)return
 q('network').textContent=''
 refreshBulletin(room)
 if(readyFinal())return finale();if(room.revision!==last){
 if(view==='board'){q('boardBody').innerHTML=boardBody();q('teamScore').textContent=statusLine();counter.textContent=count()+' / 15 миссий';return}
 q('roster').innerHTML=htmlBoard();q('teamScore').textContent=statusLine();counter.textContent=count()+' / 15 миссий'
 if(q('spread'))q('spread').innerHTML=spread()
 }
 },4000)
}
function topbar(){return `<div class=tag>Команда · ${room.code}</div><p id=teamScore>${statusLine()}</p><div role=status id=network></div>`}
async function claim(i){if(await request('join',{role:i}))lobby()}
async function sendPick(i){if(await request('pick',{pick:i}))teamIssue()}
function lobby(){if(readyFinal())return finale();
 let i=room.mine
 if(i===null){
 draw(`<section class=inside id=lobbyChoice>${topbar()}<h2>Кем ты будешь в редакции?</h2><div class=invite><div>Код команды <strong>${room.code}</strong></div><button class=pill onclick="shareRoom(this)">Скопировать ссылку</button><button onclick="gate()">Другая команда →</button></div><p>Выбери свободную роль. Она закрепится за этим браузером. Организатор может наблюдать за выпуском без роли.</p><div class=grid id=roster></div><button onclick="teamIssue()">Смотреть общий выпуск →</button></section>`)
 q('roster').innerHTML=htmlBoard();watch('lobby');return
 }
 draw(`<section class=inside>${topbar()}<h2>${i===null?'Вакансии редакции':data[i][0]}</h2><div class=work><div><small>Код для коллег</small><div class=code>${room.code}</div><button class=pill onclick="shareRoom(this)">Скопировать ссылку</button>
 ${i===null?'<p>Прочитай описания и выбери свободную роль. Она закрепится за этим браузером. Организатор может наблюдать за выпуском без роли.</p>':`<p>${staff[i][1]} Третья миссия — «${finalTasks[i][0]}». Твоя роль закреплена за этим браузером. Заверши три поручения и выбери материал для общего выпуска.</p>${[i,i+5,i+10].map((k,j)=>`<div class=rows><button ${j&&!state[k-5]?.done?'disabled':''} onclick="${['mission','desk','third'][j]}(${i})">0${j+1} · ${jobs[k][0]} ${state[k]?.done?'✓':'→'}</button></div>`).join('')}${progress(i)==3?`<h3>${labels[i]}</h3>Выбери вариант для общей полосы. Его увидит вся команда.${blocks[i].map((txt,j)=>`<button class=slot onclick="sendPick(${j})">${txt}<br><b>${room.members[i].pick===j?'✓ В номере':'Передать в номер →'}</b></button>`).join('')}`:''}`}
 <p><button class=cta onclick="teamIssue()">Наш выпуск →</button></p><button onclick="gate()">Другая команда →</button></div><aside class=panel><small>Состав команды</small><div id=roster>${htmlBoard()}</div></aside></div></section>`)
 watch('lobby')
}
async function shareRoom(b){try{await navigator.clipboard.writeText(pageBase+'?team='+room.code);b.textContent='Ссылка скопирована'}catch{b.textContent=pageBase+'?team='+room.code}}
function teamIssue(){if(readyFinal())return finale();
 draw(`<section class="inside shared">${topbar()}<button onclick="lobby()">← В редакцию</button><div class=work><article id=spread>${spread()}</article><aside class=panel><small>Состав команды</small><div id=roster>${htmlBoard()}</div></aside></div></section>`)
 watch('issue')
}
function start(){let c=new URLSearchParams(location.search).get('team');if(c){gate();connect(c)}else home()}
