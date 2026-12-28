let sessionKey='',summaryData,delta=0
const sessions=()=>JSON.parse(localStorage.lessons||'[]')
function clockText(t){
 if(!t)return '90 минут · до старта'
 const left=Math.ceil((t+5400000-Date.now()-delta)/1000)
 return left<=0?'Время вышло · заверши работу':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' до печати'
}
function tick(){for(const x of document.querySelectorAll('[data-clock]'))x.textContent=clockText(Number(x.dataset.clock))}
setInterval(tick,1000)
async function school(action,role){
 const stamp=epoch
 try{
 const r=await (await teamFetch({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,role,id:device,code:sessionKey})})).json()
 if(stamp!==epoch)return
 if(r.error)throw Error(r.error)
 if(r.session){
 localStorage.lessons=JSON.stringify([[r.session,Date.now(),role],...sessions()])
 return teacher(r.session)
 }
 delta=r.now-Date.now();summaryData=r
 q('network').textContent=''
 q('report').innerHTML=report(r)
 }catch(e){if(stamp===epoch)q('network').textContent='Не удалось обновить данные. '+e.message}
}
function teacher(key=''){
 room=null;history.replaceState(null,'',pageBase);state=JSON.parse(localStorage.redQuest||'{}');sessionKey=key
 draw(`<section class="inside teacherView"><button onclick="solo()">← На главную</button><div class=tag>Организатор · Занятие</div><h2>Кабинет преподавателя</h2><div id=network role=status></div>${key?`<button onclick="teacher()">← Все занятия</button><div id=report>Загружаем редакции…</div>`:`<div class=work><div class=panel><h3>Новая сессия</h3><p>Каждая команда получает отдельный код. Отправьте ученикам ссылку своей команды. Участники выбирают по одной роли.</p><form onsubmit="event.preventDefault();school('class',Number(this.teams.value))"><label>Количество команд (от 1 до 15)<input type=number inputmode=numeric min=1 max=15 required name=teams value=2></label><button class=cta>Создать занятие →</button></form></div><aside class=panel><h3>Мои занятия</h3>Доступ к отчётам сохраняется в этом браузере. Не очищайте данные сайта до выгрузки результатов.${sessions().map(([id,t,n],i)=>`<div class=rows><button onclick="teacher(sessions()[${i}][0])">${new Date(t).toLocaleString('ru')} · команд ${n} →</button></div>`).join('')}</aside></div>`}</section>`)
 if(key){school('report');timer=setInterval(()=>{if(!document.hidden)school('report')},7000)}
}
const total=list=>Math.round(list.reduce((a,x)=>a+(x.score||0),0)*100)/100
const errors=list=>list.reduce((a,x)=>a+x.n-Number(x.done),0)
function stats(t){
 const f=t.final||{},list=Object.values(f)
 const rows=data.map(([role],i)=>{
 const m=t.members[i],w=m?.work||{},a=Object.values(w)
 return [role,m?.nick||"—",!m?'Свободно':(m.live?'На связи':'Нет сигнала')+(m.pick!=null?' · передано':''),...[i,i+5,i+10].map(k=>w[k]?.done?'✓':w[k]?'Исправляет':'—'),errors(a)+errors(f[i+1]?[f[i+1]]:[]),total(a),f[i+1]?.score??'—']
 })
 return {rows,points:total([...list,...Object.values(t.members).flatMap(m=>Object.values(m.work))]),failed:errors(list)+errors(Object.values(t.members).flatMap(m=>Object.values(m.work)))}
}
const heads=['Роль','Участник','Статус','I','II','III','Ошибочные попытки','Миссии / 30','Кодекс / 3']
function report(r){
 return `<div class=toolbar><b data-clock="${r.start||0}">${clockText(r.start)}</b>${r.start?'':'<button class=cta onclick="school(\'start\')">Запустить 90 минут</button>'}<button class=pill onclick="excel()">Скачать для Excel ↓</button></div><p>Участников ${r.teams.reduce((a,t)=>a+(t.people??Object.keys(t.members).length),0)} · Активных ролей ${r.teams.reduce((a,t)=>a+Object.values(t.members).filter(m=>m.live).length,0)} · В командах ${r.teams.reduce((a,t)=>a+Object.keys(t.members).length,0)} из ${5*r.teams.length}. Активная роль — вкладка участника была открыта за последние 45 секунд. В командах — все занятые роли. Ошибки считаются по неудачным отправкам. Обновление каждые 7 секунд.</p>`+r.teams.map((t,j)=>{
 const {rows,points,failed}=stats(t)
 return `<section class=panel><div class=toolbar><h3>${j+1}. ${esc(t.name||'Редакция')} · ${t.code}</h3><button class=pill onclick="copyInvite(this,'${t.code}')">Ссылка команды ↗</button>${qrButton(t.code)}</div><p>${Object.keys(t.members).length}/5 · ${points} / 180 баллов · ошибок ${failed} · сборка ${t.final?.[0]?.score??'—'}/10 · фильтр ${t.final?.[6]?.score??'—'}/5 · ${t.final?.[6]?.done?'Номер выпущен':'В работе'}</p><div class=scroll><table><thead><tr>${heads.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(a=>'<tr>'+a.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</tbody></table></div></section>`
 }).join('')
}
async function copyInvite(b,c){const u=pageBase+'?team='+c;try{await navigator.clipboard.writeText(u);b.textContent='Скопировано ✓'}catch{prompt('Ссылка команды',u)}}
function excel(){
 const rows=[['Код','Команда',...heads,'Сборка / 10','Фильтр / 5','Баллы команды / 180','Ошибки команды','Выпуск']]
 for(const t of summaryData.teams){const s=stats(t);s.rows.forEach(r=>rows.push([t.code,t.name||'',...r,t.final?.[0]?.score??'',t.final?.[6]?.score??'',s.points,s.failed,t.final?.[6]?.done?'Готов':'В работе']))}
 const xml='<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Редакции"><Table>'+rows[0].map(()=>'<Column ss:Width="120"/>').join('')+rows.map(a=>'<Row>'+a.map(x=>'<Cell><Data ss:Type="'+(typeof x==='number'?'Number':'String')+'">'+esc(x).replace(/[\x00-\x1f]/g,' ')+'</Data></Cell>').join('')+'</Row>').join('')+'</Table></Worksheet></Workbook>'
 const b=document.createElement('a');b.href=URL.createObjectURL(new Blob([xml],{type:'application/vnd.ms-excel'}));b.download='Редакции.xml';b.click();setTimeout(()=>URL.revokeObjectURL(b.href),3000)
}
