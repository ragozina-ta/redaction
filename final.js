function scorePanel(f){
 const roleScore=i=>[i,i+5,i+10].reduce((v,j)=>v+(state[j]?.score||0),0)
 const sum=data.reduce((a,_,i)=>a+roleScore(i),0)+Object.values(f).reduce((a,x)=>a+x.score,0)
 const scores=data.map(([role],i)=>`<div class=rows>${role} · ${roleScore(i).toFixed(1)} / 30<br><small>${f[i+1]?.done?'✓ Правила приняты':'Правила ожидаются'} · ${f[i+1]?.score??'—'} / 3</small></div>`).join('')
return `<small>Результаты редакции</small><h3>${+sum.toFixed(2)} / 180 баллов</h3>${scores}<p>Сборка · ${f[0]?.score??'—'} / 10<br>Фильтр · ${f[6]?.score??'—'} / 5</p>`
}
const rules=[["При пересказе чужой мысли", ["скрой исходный текст", "замени порядок слов", "укажи источник"]], ["При дословном цитировании", ["убери кавычки", "оформи цитату и укажи автора и источник", "укажи только сайт"]], ["При подготовке своего текста", ["не присваивай чужой текст", "подпиши чужой текст своим именем", "скрой заимствования"]], ["Перед использованием изображения", ["проверь число просмотров", "удали водяной знак", "проверь лицензию"]], ["При использовании CC BY", ["укажи только поисковик", "укажи авторство", "скрой имя автора"]], ["Перед публикацией переработки", ["проверь ограничения лицензии", "игнорируй ND", "считай любые изменения разрешёнными"]], ["Перед добавлением музыки", ["проверь только длительность", "уменьши громкость", "проверь права на композицию и запись"]], ["В титрах", ["укажи только редакцию", "укажи требуемые сведения об источниках", "скрой чужие материалы"]], ["Для монтажа", ["используй материалы с правовым основанием", "бери любые короткие фрагменты", "считай подписку разрешением"]], ["При использовании произведения", ["замени имя автора", "присвой авторство", "уважай право авторства"]], ["Перед публикацией", ["считай интернет общественным достоянием", "проверь правовое основание", "проверь популярность"]], ["Если нет иного законного основания", ["получи разрешение правообладателя", "считай запрос согласием", "ограничься именем автора"]], ["Перед публикацией данных", ["придумай недостающие данные", "доверься оформлению", "проверь факты"]], ["При указании авторов", ["укажи только редактора", "честно отрази вклад", "исключи соавторов без оснований"]], ["При использовании ИИ", ["соблюдай регламент и проверяй результат", "скрой существенную помощь", "не проверяй ссылки"]]]
const myths=["Указывай автора используемого произведения.", "Любую музыку можно использовать до 10 секунд.", "Проверяй достоверность источников.", "Указание автора всегда заменяет разрешение.", "Замена слов синонимами устраняет плагиат.", "Соблюдай условия открытых лицензий.", "Любые изображения из поисковика свободны для использования.", "Честно отражай вклад соавторов.", "Проверяй информацию, полученную от ИИ.", "Некоммерческая публикация автоматически разрешает любые заимствования."]
const topics=['Тексты','Изображения','Музыка и видео','Авторское право','Добросовестность']
const parts=['Основной текст','Обложка и заголовок','Видеоролик','Сведения об авторах и источниках','Вступление']
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function readyFinal(){return room?data.every((_,i)=>room.members[i]?.pick!=null):count()===15}
function paper(){return room||JSON.parse(localStorage.soloFinal||'{}')}
function phase(f){
 if(!f[0]?.done)return 0
 return [1,2,3,4,5].find(j=>!f[j]?.done)||6
}
function booklet(){
 return `<section id=booklet><div class=tag>Редакция · Памятка для печати</div><h2>Редакционный кодекс</h2>${topics.map((t,i)=>`<section><h3>0${i+1} / ${t}</h3>${rules.slice(i*3,i*3+3).map(([a,b],j)=>`<div>□ &nbsp;${a} ${b[2-j]}.</div>`).join('')}</section>`).join('')}<p>Копировать нельзя цитировать · 10–11 классы</p></section>`
}
function finalForm(k){
 let fields=''
 if(k===0)fields=`<p>Обсудите, что пришлось исправить в каждом материале. Проверь макет и укажи порядок блоков по шаблону редакции.</p><blockquote>Обложка и заголовок → вступление → основной текст → видеоролик → сведения об авторах и источниках.</blockquote><label>Название редакции (без имён участников)<input name=title maxlength=36 value="${esc(paper().name||'')}" placeholder="Редакция ${room?.code||'№ 01'}"></label>`+[1,2,3,4,5].map(n=>`<label>Позиция ${n}<select name=p required><option value="">Выбери блок</option>${[2,1,3,0,4].map(i=>`<option value="${i}">${parts[i]}</option>`).join('')}</select></label>`).join('')
 else if(k===6)fields='<p>Обсудите рекомендации. Отметь ровно пять ошибочных утверждений, которые нужно исключить из памятки.</p>'+myths.map((m,i)=>`<label class=piece><input name=m type=checkbox value=${i}><span>${m}</span></label>`).join('')
 else fields=`<p>Открой блокнот и восстанови три правила раздела «${topics[k-1]}». За каждое верное продолжение с первой попытки начисляется один балл.</p><details><summary>Источники твоего отдела</summary>${[k-1,k+4,k+9].map(j=>sourcesFor(j)).join('')}</details>`+rules.slice(k*3-3,k*3).map(([a,b],j)=>`<fieldset><legend>${a} …</legend>${[0,1,2].map(n=>(n+j+k)%3).map(n=>`<label class=piece><input required type=radio value=${n} name=r${j}><span>${b[n]}</span></label>`).join('')}</fieldset>`).join('')
 return `<form id=publishForm class=desk>${fields}<p role=status id=notice></p><button class=cta>${k===0?'Проверить и утвердить выпуск':k===6?'Проверить и выпустить номер':'Передать правила в кодекс'} →</button></form>`
}
function printPart(which){document.body.dataset.sheet=which;window.print()}
function finale(){
 const p=paper(),f=p.final||{},step=phase(f),k=room&&step>0&&step<6?(room.mine??-1)+1:step
 const nextRole=room&&(step===0||step===6?ownRoles().find(i=>i===4):ownRoles().find(i=>!f[i+1]?.done))
 const done=f[6]?.done,active=!done&&(!room||(step===0||step===6?room.mine===4:room.mine!==null&&!f[k]?.done))
 const title=done?'Номер вышел в печать!':!step?'Собери выпуск':step===6?'Последний фильтр редакции':'Редакционный кодекс'
 const name=esc(p.name||('Редакция '+(room?.code||'№ 01')))
 draw(`<section class="inside ending ${done?'released':''}"><div class=tag>${name} · ${room?'Команда '+room.code:'Индивидуальный выпуск'}</div><h2>${title}</h2>${done?'<div class=machine aria-hidden=true><b>РЕДАКЦИЯ</b><i></i></div>':''}<div id=network role=status></div><div class=work><div>
 ${done?'<p>Все материалы согласованы. Сохрани газету, памятку и диплом по отдельности через окно печати.</p><button class=cta onclick="printPart(1)">Газета · Печать / PDF</button> <button class=cta onclick="printPart(2)">Памятка · Печать / PDF</button> <button class=cta onclick="printPart(3)">Диплом · Печать / PDF</button>':`<p>${!step?'Главный редактор утверждает порядок пяти блоков. За каждую верную позицию — 2 балла.':step===6?'Решение команды отправляет главный редактор. За каждое верное исключение — 1 балл.':'Каждый отдел отвечает за три правила. Затем вся редакция проверит список вместе.'}</p><p>Баллы фиксируются при первой проверке. Исправь все ошибки, чтобы продолжить.</p>${!active&&nextRole!=null?`<button class=cta onclick="changeRole(${nextRole})">Продолжить как ${data[nextRole][0].toLowerCase()} →</button>`:active?finalForm(k):'<p class=receipt>Ждём '+(step===6||!step?'решения главного редактора.':'правил остальных отделов.')+' Страница обновится автоматически.</p>'}`}
 </div><aside class=panel>${scorePanel(f)}</aside></div>
 <article id=newspaper><div class=tag>${name} · ${done?'В печать':'Макет'}</div>${spread()}</article>${done?booklet()+diploma(name,f)+reflection():''}
 ${!room?'<button onclick="roles()">К заданиям</button> <button onclick="if(confirm(\'Очистить результаты индивидуальной игры?\')){localStorage.removeItem(\'redQuest\');localStorage.removeItem(\'soloAuthor\');clearPads();localStorage.removeItem(\'soloFinal\');solo()}">Начать заново</button>':''}</section>`)
 if(active)q('publishForm').onsubmit=e=>{e.preventDefault();submitFinal(k,e.currentTarget)}
 if(room&&!done){
 roomScreen='final'
 timer=setInterval(async()=>{
 if(q('publishForm')?.querySelector('button')?.disabled||document.hidden||roomScreen!=='final')return
 const rev=room.revision
 if(await request('read')&&roomScreen==='final'){
 q('network').textContent=''
 if(room.revision!==rev){
 if(active&&step>0&&step<6&&!room.final?.[k]?.done){document.querySelector('.ending aside').innerHTML=scorePanel(room.final||{})}
 else finale()
 }
 }
 },4000)
 }
}
async function submitFinal(k,form){
 const d=new FormData(form),name=d.get('title')||'',msg=q('notice')
 const answer=k===0?d.getAll('p').join(''):k===6?myths.map((_,i)=>+d.getAll('m').includes(String(i))).join(''):[0,1,2].map(i=>d.get('r'+i)).join('')
 if(!k&&new Set(answer).size!==5){msg.textContent='Используй каждый блок один раз.';return}
 if(k===6&&d.getAll('m').length!==5){msg.textContent='Отметь ровно пять утверждений.';return}
 const key=!k?'14023':k===6?'0101101001':'210'
 const misses=[...key].map((v,j)=>v!==answer[j]&&(k!==6||v==='1')?j:-1).filter(j=>j>=0)
 if(room){
 form.querySelector('button').disabled=true
 const ok=await request('final',{stage:k,answer,name,revision:room.revision})
 form.querySelector('button').disabled=false
 if(!ok)return
 }else{
 const p=paper(),f=p.final??={},w=f[k]??={score:(!k?10:k===6?5:3)-misses.length*(k===0?2:1),n:0}
 w.done=!misses.length;w.n++;if(!k)p.name=name.trim()
 localStorage.soloFinal=JSON.stringify(p)
 }
 const w=paper().final[k]
 if(w.done)return finale()
 msg.textContent='Осталось исправить — '+misses.length+'. '+(w.n===1?'Сверься с материалами.':!k?'Сравни позиции с шаблоном сверху.':k===6?(w.n===2?'Проверь советы о секундах, авторстве, пересказе, поиске и прибыли.':'Исключи пункты 2, 4, 5, 7, 10.'):misses.map(j=>rules[(k-1)*3+j][1][2-j]).join(' · '))
}
