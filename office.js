const guide=[
 'Сверь исходник и черновик. Отметь и буквальное совпадение, и пересказ чужой мысли. В пересказе кавычки не нужны, источник нужен.',
 'В карточке выясни, кто автор, где разрешена публикация и можно ли менять снимок. В лицензии CC BY открой раздел об указании авторства, в BY-ND — об изменениях.',
 'Проверь видео и звук отдельно. У произведения, исполнения и записи могут быть разные правообладатели. Сверь статьи 1317 и 1324.',
 'Разложи материалы на произведения, идеи и официальные документы. Для исключений открой пункты 5 и 6 статьи 1259.',
 'По регламенту редакции присвоение чужого текста — плагиат, выдуманные данные — фабрикация. Проверь также подпись соавторов и характер помощи.',
 'Сначала ищи совпадение слов, затем указание автора и источника. Сравни пересказ с оформленной прямой цитатой.',
 'Ключ к обзору лицензий — Attribution (авторство), NonCommercial (некоммерческое использование), ShareAlike (та же лицензия), NoDerivatives (ограничение переработок). CC0 смотри отдельно.',
 'Проверь в разделе о мифах утверждение о нескольких секундах музыки. Длительность и отсутствие прибыли сами по себе не подтверждают право на монтаж.',
 'Сопоставь три вопроса с заголовками статей. Способ использования — 1270, имя автора — 1265, условия цитирования — 1274.',
 'По регламенту газеты допустима вычитка. Существенную помощь раскрывают, ссылки проверяют. Выдавать сгенерированную статью за свою нельзя.',
 'Открой заметку Орловой. Оставь только подтверждённый вывод. Раздели автора исходника и составителя статьи.',
 'Убедись, что разрешено распространить переработку. Проверь имя, источник, лицензию и описание изменений в подписи.',
 'Для каждого фрагмента найди основание использования. Проверь права на запись и композицию. Заверши монтаж титрами.',
 'В статье 1235 найди условия о предмете и способах использования. Сопоставь печать и размещение в интернете, дождись ответа.',
 'Проверь пять отметок регламента — текст, подпись, видео, согласие и раскрытие помощи ИИ. Отправленный запрос ещё не подтверждает согласие.'
]
function dictionary(){return `<details class=dict><summary>Словарь редакции</summary><dl>${['Плагиат|Присвоение чужого текста или идеи, представленных как свои.','Парафраз|Пересказ своими словами с сохранением смысла.','Цитата|Дословный фрагмент с указанием автора и источника.','Атрибуция|Указание автора и других требуемых сведений о материале.','Лицензия|Условия, на которых правообладатель разрешает использовать материал.','Фабрикация|Представление выдуманных данных как настоящих.','Правообладатель|Тот, кому принадлежит исключительное право на произведение.'].map(x=>{let [a,b]=x.split('|');return '<dt>'+a+'</dt><dd>'+b+'</dd>'}).join('')}</dl></details>`}
function privatePad(key,label){const id='pad-'+(room?.code||'solo')+'-'+key;return `<label>${label}<textarea rows=4 maxlength=2000 oninput="localStorage.setItem('${id}',this.value)">${esc(localStorage.getItem(id)||'')}</textarea></label>`}
function notebook(){return `<details class=pad><summary>Блокнот сотрудника</summary><p>Записи видны только в этом браузере и сохраняются автоматически. Баллы за них не начисляются.</p>${data.map(([role],i)=>room&&!ownRoles().includes(i)?'':privatePad(i,role+' · Что обнаружено, где проверено и что исправлено?')).join('')}</details>`}
function reflection(){return '<section class=pad><h3>После выпуска</h3><p>Запиши выводы для себя. Ответы останутся в этом браузере без оценки.</p>'+['Что сегодня оказалось неожиданным?','Какое правило ты применишь в следующем проекте?','Какая ошибка сильнее всего повлияла бы на доверие читателей и почему?'].map((t,i)=>privatePad('end'+i,t)).join('')+'</section>'}
function photo(n){return `<div class=snapshot role=img aria-label="Учебная иллюстрация № ${n+1}" style="background-position:${n%3*50}% ${n>2?100:0}%"></div>`}
function blocked(k){if(k<5||state[k-5]?.done)return false; alert('Сначала заверши станцию '+Math.floor(k/5)+' этой роли.');return true}
function officeButtons(){
 return data.map(([role],i)=>`<div class=rows><b>${role}</b> · ${room&&!room.members[i]?'Свободно':room?.members[i]?.pick!=null?'Передано':progress(i)+'/3'}<div class=steps>${[i,i+5,i+10].map((k,n)=>`<button ${room&&!ownRoles().includes(i)||n&&!state[k-5]?.done?'disabled':''} onclick="changeRole(${i},${n})">${n+1} ${state[k]?.done?'✓':n&&!state[k-5]?.done?'закрыто':'→'}</button>`).join('')}</div></div>`).join('')
}
function mailbox(){
 const btn=room.mine===1&&state[1]?.done&&!room.ask?'Запросить у юриста права на IMG-05':room.mine===3&&room.ask&&!room.sent&&state[13]?.done?'Передать ответ дизайнеру':''
 return `<h3>Редакционная почта</h3>${room.ask&&!room.sent?'<p>Запрос IMG-05 у юриста. Ответ можно отправить после третьей станции юриста.</p>':''}${btn?`<button class=cta onclick="sendMail()">${btn} →</button>`:''}${(room.events||[]).slice().reverse().map(([t,m])=>`<div class=rows><small>${new Date(t).toLocaleTimeString('ru')}</small> ${esc(m)}</div>`).join('')||'<p>Здесь появятся сообщения коллег.</p>'}`
}
async function sendMail(){if(await request('mail'))headquarters()}
function boardBody(){return `<div class=work><section class=panel><h3>Готовность отделов</h3>${officeButtons()}<button class=cta onclick="roles()">К своему столу →</button></section><aside class=panel>${mailbox()}</aside></div><article id=newspaper>${spread()}</article>`}
function headquarters(){
 if(!room)return roles()
 if(readyFinal())return finale()
 draw(`<section class=inside>${topbar()}<h2>Штаб редакции</h2><div id=boardBody>${boardBody()}</div></section>`)
 watch('board')
}
function clockButton(){return room.owner&&!room.start?`<button onclick="beginClock()">Начать отсчёт · 90 минут</button>`:'<b data-clock="'+(room.start||0)+'">'+clockText(room.start)+'</b>'}
async function beginClock(){if(await request('clock'))q('clockBox').innerHTML=clockButton()}
let pingAt=0,pingTeam=''
function signal(){
 if(!room?.lesson||room.mine==null||document.hidden||pingTeam===room.code&&Date.now()-pingAt<18000)return
 pingAt=Date.now();pingTeam=room.code
 teamFetch({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'heartbeat',code:room.code,id:device})}).catch(()=>{pingAt=0})
}
setInterval(signal,10000)
function decorate(){
 const inside=app.querySelector('.inside')
 if(!inside||!inside.querySelector('.reading,.ending, #publishForm')&&!inside.matches('.ending')&&!room)return
 const bar=document.createElement('div');bar.className='office'
 bar.innerHTML=(room?'<div class=toolbar><button onclick="headquarters()">Штаб и почта →</button><span id=clockBox>'+clockButton()+'</span></div><div id=bulletin role=status></div>':'')+(room?roleTabs():'')+notebook()+dictionary()
 inside.prepend(bar)
 if(room)refreshBulletin(room)
}
function refreshBulletin(r){
 if(!q('bulletin'))return
 const last=r.events?.at(-1)
 q('bulletin').textContent=(r.ask&&room.mine===3&&!r.sent?'Письмо от дизайнера · открой штаб. ':r.sent&&room.mine===1?'Ответ юриста в штабе. ':'')+(last?last[1]:'')
 if(q('clockBox'))q('clockBox').innerHTML=clockButton()
}
setInterval(async()=>{
 if(!room||document.hidden||!q('bulletin')||roomScreen)return
 const stamp=epoch
 try{
 const r=await(await teamFetch({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'read',id:device,code:room.code})})).json()
 if(epoch===stamp&&!r.error&&room&&r.revision>=room.revision){room.start=r.start;delta=r.now-Date.now();refreshBulletin(r)}
 }catch{}
},6000)
function clearPads(){for(const k of Object.keys(localStorage))if(k.startsWith('pad-solo-'))localStorage.removeItem(k)}
function diploma(name,f){
 const result=total([...Object.values(state),...Object.values(f)])
 return `<section id=diploma><small>Школьная газета · Специальный выпуск</small><h2>Диплом</h2><p>${room?'Команда':'Автор выпуска'}</p><h3>${!room&&localStorage.soloAuthor?esc(localStorage.soloAuthor):name}</h3>${!room&&localStorage.soloAuthor?'<p>'+name+'</p>':''}<p>за подготовку номера «Телефон перед сном» и прохождение веб-квеста «Копировать нельзя цитировать»</p><strong>${result} / 180 баллов</strong><hr>${data.map(([r],i)=>`<div>${r}${room?.members[i]?.nick?" · "+esc(room.members[i].nick):""} · ${total([state[i],state[i+5],state[i+10]])} / 30</div>`).join('')}<p>✦</p><small>15 миссий · Редакционный кодекс · Общий выпуск</small></section>`
}
