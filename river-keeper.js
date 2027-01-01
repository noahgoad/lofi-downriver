// Kontra 10.0.2 SpriteSheet. Each cel has its own hold and boot registration.

window.mountKeeper=function(host,shop,keeper){
 if(keeper?.shop===shop){host.append(keeper.canvas);return keeper}
 keeper?.stop();
 if(!window.KeeperSheet)return;
 const canvas=document.createElement('canvas'),image=new Image();
 canvas.width=384;canvas.height=512;
 canvas.setAttribute('aria-hidden','true');
 host.append(canvas);
 const context=canvas.getContext('2d');
 const gold=shop==='gold';
 const dx=gold?[-5,-4,0,-1,-2,-1,-5,-2]:[-2,-1,-2,-2,-2,-2,-2,-2];
 const poses=gold?[[0,720],[1,135],[2,80],[3,85],[4,120],[5,85],[6,130],[7,210],[0,1850]]:
 [[0,680],[1,145],[2,140],[3,160],[4,105],[5,175],[3,140],[2,155],[3,160],[5,150],[6,160],[7,270],[0,1380]];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let timer,clips,step=0;
 function draw(){
  clearTimeout(timer);
  if(!clips||!canvas.isConnected||keeper?.canvas!==canvas)return;
  if(reduced.matches)step=0;
  const [id,delay]=poses[step];
  context.clearRect(0,0,384,512);
  clips[id].render({context,x:dx[id],y:gold?26:-9});
  canvas.dataset.frame=id;
  if(!reduced.matches&&!document.hidden){
   step=(step+1)%poses.length;
   timer=setTimeout(draw,delay);
  }
 }
 document.addEventListener('visibilitychange',draw);
 reduced.addEventListener('change',draw);
 keeper={shop,canvas,replay(){step=0;draw()},stop(){
  clearTimeout(timer);
  document.removeEventListener('visibilitychange',draw);
  reduced.removeEventListener('change',draw);
  image.onload=null;
  keeper=null;
 }};
 image.onload=()=>{
  const animations=Object.fromEntries(Array.from({length:8},(_,i)=>[i,{frames:[i],frameRate:10}]));
  clips=KeeperSheet({image,frameWidth:384,frameHeight:512,animations}).animations;
  draw();
 };
 image.src='arte/kit/keeper-'+shop+'.png';return keeper;
}
