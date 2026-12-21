// A flexible sheet swept around the spine. Project its curved cross-section
// into the shallow perspective of the book and shade each strip by its tilt.
const paper=document.querySelector('canvas')
const ctx=paper.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function page(t){
 ctx.clearRect(0,0,900,600)
 if(t>=1||reduced.matches)return
 const p=(1-Math.cos(t*Math.PI))/2
 const lift=Math.sin(p*Math.PI)
 ctx.globalAlpha=Math.min(1,t*9,(1-t)*9)
 const edges=[{x:450,y:367},{x:450,y:535}]
 for(let j=0;j<140;j++){
  const u=j/140
  const next=edges.map(({x,y},side)=>{
   const angle=p*Math.PI+lift*(.95*(.55-u)+.18*side)
   return {x:x+Math.cos(angle)*(side?405:302)/140,
    y:y+(Math.cos(u*Math.PI)*-93*(1-lift)-Math.sin(angle)*320)/140}
  })
  const shade=Math.round(246-32*lift*(1-u)-32*Math.exp(-u*14)+8*Math.sin(6*u)*lift)
  ctx.fillStyle=ctx.strokeStyle='rgb('+shade+','+(shade-10)+','+(shade-28)+')'
  ctx.beginPath()
  for(const point of [edges[0],next[0],next[1],edges[1]])ctx.lineTo(point.x,point.y)
  ctx.closePath();ctx.stroke();ctx.fill()
  edges.splice(0,2,...next)
 }
}
function breeze(){
 const start=performance.now()
 function frame(now){
  const t=(now-start)/2100
  page(t)
  if(t<1&&!reduced.matches)requestAnimationFrame(frame)
  else setTimeout(breeze,11000+Math.random()*6500)
 }
 requestAnimationFrame(frame)
}
setTimeout(breeze,4500)
