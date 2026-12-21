const $=s=>document.querySelector(s), modal=$('dialog'), panel=$('article')
const opts=JSON.parse(localStorage.room||'[0,0,0,0]')
const choices=[['壁纸','奶油米','浅粉','浅蓝','酒红','墨绿'],['花艺','白瓷 · 粉百合','玻璃 · 铁线莲','彩瓷 · 玫瑰'],['饮品','咖啡','珍珠奶茶','清水'],['光线','跟随本地时间','清晨','白天','傍晚','夜晚']]
function render(){
 const d=new Date(),m=d.getHours()*60+d.getMinutes()
 const phase=opts[3]||(m<=300?4:m<=420?1:m<=960?2:m<=1080?3:4)
 const css=document.body.style
 css.setProperty('--lamp',phase===4?'radial-gradient(ellipse at 40% 60%,#ffbf6266,transparent 64%),linear-gradient(90deg,#34190855,transparent 55%,#14102977)':phase===1?'radial-gradient(at 30% 20%,#fff6db44,transparent)':'transparent')
 css.setProperty('--paint',['transparent','#ffd6e1','#cae3ff','#853846','#366156'][opts[0]])
 css.setProperty('--light',['','brightness(.88)','none','sepia(.38) saturate(1.55) brightness(.94)','brightness(.68) sepia(.45) saturate(1.65)'][phase])
 css.setProperty('--sky',['','linear-gradient(#afd5fa,#ffcb96)','linear-gradient(#80bdfa99,transparent)','linear-gradient(#d76d68,#ffaf49)','radial-gradient(white 1px, transparent 1.5px) 0 0/37px 59px,linear-gradient(#0b1533,#354567)'][phase])
 document.body.classList.toggle('dark',opts[0]>2||phase===4)
 $('#flowers').src='assets/'+[0,3,4][opts[1]]+'.webp'
 $('#cup').src='assets/'+(5+opts[2])+'.webp'
 $('#cup').classList.toggle('tall',opts[2]>0)
 $('time').textContent=d.toTimeString().slice(0,5)
 $('#dateLine').textContent=d.toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'}).toUpperCase()
}
render();setInterval(render,10000)
function move(up){
 document.body.classList.toggle('up',up)
 $('#desk').inert=up;$('#wall').inert=!up
}
$('#desk').onclick=()=>move(true)
$('#desk').onkeydown=e=>{if(['Enter',' '].includes(e.key))move(true)}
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
 b.style.left=[4,35,66][i%3]+'%';b.style.top=i<3?'7%':'56%'
 b.innerHTML='<span>'+name+'</span>'
 function photo(){
 if(!localStorage['photo'+i])return
 const img=b.querySelector('img')||document.createElement('img')
 img.src=localStorage['photo'+i];img.style.rotate=[7,0,-8][i]+'deg';b.prepend(img)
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
document.body.addEventListener('click',e=>{if(e.target===document.body&&!modal.open)move(true)})
