const $=s=>document.querySelector(s), modal=$('dialog'), panel=$('article')
const opts=JSON.parse(localStorage.room||'[0,0,0,0]')
const choices=[['壁纸','奶油米','浅粉','浅蓝','酒红','墨绿'],['花艺','白瓷 · 粉百合','象牙瓷 · 铁线莲','粉陶 · 玫瑰','黑釉 · 牡丹','青陶 · 水仙','蓝瓷 · 樱花','米陶 · 郁金香'],['饮品','咖啡','珍珠奶茶','清水','冰抹茶拿铁','柠檬茶','卡布奇诺','西柚气泡水'],['光线','跟随本地时间','清晨','白天','傍晚','夜晚']]

// Blend adjacent views for 40 minutes around each local time boundary.
function daylight(minutes,manual){
 const weights=[0,0,0,0]
 if(manual){weights[manual-1]=1;return weights}
 const starts=[301,421,961,1081]
 let active=3
 for(const [i,start] of starts.entries()){
  const t=(minutes-start+20)/40
  if(t>=0&&t<=1){
   weights[i]=t*t*(3-2*t)
   weights[(i+3)%4]=1-weights[i]
   return weights
  }
  if(t>1)active=i
 }
 weights[active]=1
 return weights
}
function render(){
 const d=new Date()
 const weights=daylight(d.getHours()*60+d.getMinutes()+d.getSeconds()/60,opts[3])
 const [dawn,day,sunset,night]=weights
 const css=document.body.style
 document.querySelectorAll('.sky i').forEach((el,i)=>el.style.opacity=weights[i])
 css.setProperty('--night',night)
 css.setProperty('--dawn',dawn)
 css.setProperty('--paint',['transparent','#ffd6e1','#cae3ff','#853846','#366156'][opts[0]])
 css.setProperty('--light','brightness('+(1-.35*night-.13*dawn-.08*sunset)+') sepia('+(.45*night+.34*sunset)+') saturate('+(1+.35*night+.48*sunset)+')')
 document.body.classList.toggle('dark',opts[0]>2||night>.6)
 $('#flowers').src='assets/'+[0,'ceramic0','ceramic1',9,10,'ceramic2','ceramic3'][opts[1]]+'.webp'
 $('#cup').src='assets/'+[5,6,7,13,14,15,16][opts[2]]+'.webp'
 $('#cup').classList.toggle('tall',[1,2,3,6].includes(opts[2]))
 $('time').textContent=d.toTimeString().slice(0,5)
 $('#dateLine').textContent=d.toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'}).toUpperCase()
}
render();setInterval(render,10000)
function move(up){
 document.body.classList.toggle('up',up)
 $('#desk').inert=up
 $('#enter').inert=up
 $('#wall').inert=!up
 $(up?'#back':'#enter').focus({preventScroll:true})
}
$('#enter').onclick=()=>move(true)
$('#back').onclick=()=>move(false)
$('#closeBtn').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
$('#settings').onclick=()=>{
 panel.innerHTML='<h2>布置房间</h2>'+choices.map(([name,...values],i)=>'<label>'+name+'<select>'+values.map((v,j)=>'<option '+(opts[i]===j?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')
 panel.querySelectorAll('select').forEach((el,i)=>el.onchange=()=>{opts[i]=el.selectedIndex;localStorage.room=JSON.stringify(opts);render()})
 modal.showModal()
}
let audio,timer
$('#music').onclick=async function(){
 if(timer){clearInterval(timer);timer=null;await audio.suspend();this.ariaPressed='false';return}
 audio??=new AudioContext();await audio.resume();this.ariaPressed='true'
 let n=0
 function note(){
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.value=[293.66,440,554,659,370,440,554,493.88,246.94,370,440,554,220,329.63,440,370][n++%16]
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.045,t+.07);gain.gain.exponentialRampToValueAtTime(.0001,t+3)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+3)
 }
 note();timer=setInterval(note,780)
}
const names=['记账','待办清单','三餐记录','截止日期','阅读 / 观影','睡眠记录']
names.forEach((name,i)=>{
 const b=document.createElement('button')
 b.style.left=[8,35.5,62.5][i%3]+'%';b.style.top=i<3?'12%':'56%'
 b.innerHTML='<span>'+name+'</span>'
 function photo(){
 if(!localStorage['photo'+i])return
 const img=b.querySelector('img')||document.createElement('img')
 img.src=localStorage['photo'+i];img.style.rotate=[6,-2,-7][i]+'deg';img.style.left=[26,25,24][i]+'%';b.prepend(img)
 }
 photo();b.onclick=()=>openPage(i,photo);$('#board').append(b)
})
function openPage(i,photo){
 const key='entries'+i, entries=JSON.parse(localStorage[key]||'[]')
 const fields=['<select><option>支出</option><option>收入</option></select><input required type="number" min=".01" step=".01" placeholder="金额">','','<select><option>早餐</option><option>午餐</option><option>晚餐</option></select>','','<select><option>阅读</option><option>观影</option></select>','<label>入睡<input required type="time"></label><label>醒来<input required type="time"></label>']
 panel.innerHTML='<h2>'+names[i]+'</h2><form><input required type="date">'+fields[i]+'<input maxlength="120" '+(i===5?'':'required')+' placeholder="'+['用途','要做的事','吃了什么','事项','作品名称','睡眠感受'][i]+'"><button>添加记录</button></form><ul></ul>'+(i<3?'<label>更换拍立得<input style="width:58%" type="file" accept="image/*"></label>':'')+'<small>仅保存在此浏览器</small>'
 const form=$('form'),d=new Date()
 form.elements[0].valueAsDate=new Date(d-d.getTimezoneOffset()*60000)
 function list(){
 $('ul').replaceChildren()
 entries.forEach((entry,j)=>{
 const row=document.createElement('li'),del=document.createElement('button')
 if(i===1){
 const check=document.createElement('input');check.type='checkbox';check.checked=entry.done
 check.onchange=()=>{entry.done=check.checked;save()};row.append(check)
 }
 const text=document.createElement('span');text.textContent=entry.text
 if(entry.done)text.style.textDecoration='line-through'
 del.textContent='删除';del.onclick=()=>{entries.splice(j,1);save()}
 row.append(text,del);$('ul').append(row)
 })
 }
 function save(){localStorage[key]=JSON.stringify(entries);list()}
 form.onsubmit=e=>{e.preventDefault();entries.unshift({text:Array.from(form.querySelectorAll('input,select'),x=>x.value).join(' · ')});save();form.querySelector('input:not([type])').value=''}
 if(i<3)$('input[type=file]').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
 const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas'),s=Math.min(bitmap.width,bitmap.height)
 canvas.width=canvas.height=512
 canvas.getContext('2d').drawImage(bitmap,(bitmap.width-s)/2,(bitmap.height-s)/2,s,s,0,0,512,512)
 localStorage['photo'+i]=canvas.toDataURL('image/jpeg',.85);photo();modal.close()
 }catch{alert('图片无法保存，请检查格式和浏览器空间。')}
 }
 list();modal.showModal()
}

$('.book').onclick=()=>{
 const now=new Date()
 const today=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 panel.innerHTML='<h2>今日记录</h2><small></small>'
 panel.querySelector('small').textContent=today
 let count=0
 names.forEach((name,i)=>{
  const entries=JSON.parse(localStorage['entries'+i]||'[]')
    .filter(entry=>entry.text.startsWith(today+' · '))
  if(!entries.length)return
  count+=entries.length
  const heading=document.createElement('h3')
  heading.textContent=name
  const list=document.createElement('ul')
  for(const entry of entries){
   const row=document.createElement('li')
   const status=i===1?(entry.done?'已完成 · ':'待办 · '):''
   row.textContent=status+entry.text.slice(13).replace(/ · $/,'')
   list.append(row)
  }
  panel.append(heading,list)
 })
 if(!count){
  const empty=document.createElement('p')
  empty.textContent='今天还没有记录。点击毛毡板，写下第一条吧。'
  panel.append(empty)
 }
 modal.showModal()
}
