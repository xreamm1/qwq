import {clamp,luma,hex,palettes,nearest} from './core.js';

const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const random=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n);};
const color=c=>`rgb(${c.join(',')})`;
export function thermalColor(v){
 const stops=[[6,0,24],[38,16,112],[146,19,151],[237,47,63],[255,166,35],[255,248,184]];
 const p=clamp(v)/255*(stops.length-1),i=Math.min(stops.length-2,Math.floor(p)),f=p-i;
 return stops[i].map((n,k)=>Math.round(n+(stops[i+1][k]-n)*f));
}
export function sortPixelRuns(data,width,height,threshold=35){
 const result=new Uint8ClampedArray(data);
 for(let y=0;y<height;y++){
  let start=0;
  while(start<width){
   while(start<width&&luma(...data.slice((y*width+start)*4,(y*width+start)*4+3))<threshold)start++;
   let end=start;
   while(end<width&&luma(...data.slice((y*width+end)*4,(y*width+end)*4+3))>=threshold)end++;
   const run=[];
   for(let x=start;x<end;x++){const i=(y*width+x)*4;run.push([data[i],data[i+1],data[i+2],data[i+3]]);}
   run.sort((a,b)=>luma(...a.slice(0,3))-luma(...b.slice(0,3)));
   run.forEach((rgba,i)=>result.set(rgba,(y*width+start+i)*4));
   start=end+1;
  }
 }
 return result;
}
function resample(src,step){
 const c=make(Math.max(1,Math.ceil(src.width/step)),Math.max(1,Math.ceil(src.height/step))),g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(src,0,0,c.width,c.height);
 return {canvas:c,data:g.getImageData(0,0,c.width,c.height),w:c.width,h:c.height};
}

const handled=new Set(["Thermal", "Heat Tint", "Petrol Sheen", "Thin-Film", "Gradient Map", "Duotone", "Chrome", "Emboss", "Forensics", "Pixel Sort", "Oil Paint", "Watercolor", "Clay", "CMYK Drops", "Crosshatch", "Engraving", "Stippling", "Honeycomb Screen", "Truchet", "Topography", "Crumpled Print", "Twirl", "Polar", "Shear", "ZigZag", "Fluted Glass", "Cross Reeded", "Glass Ripple", "Hammered", "Glass Orb", "Tinted Glass", "Chevron Prism", "Ice Crackle"]);
export function advancedEffect(src,name,scale,state){
 if(!handled.has(name))return null;
 const w=src.width,h=src.height,step=Math.max(2,state.size*scale),out=make(w,h),g=out.getContext('2d');
 if(['Thermal','Heat Tint','Petrol Sheen','Thin-Film','Gradient Map','Duotone','Chrome','Emboss','Forensics','Pixel Sort'].includes(name)){
  const image=src.getContext('2d').getImageData(0,0,w,h),a=image.data;
  if(name==='Pixel Sort'){image.data.set(sortPixelRuns(a,w,h,Math.max(10,110-state.size*2)));g.putImageData(image,0,0);return out;}
  const original=new Uint8ClampedArray(a),p=(palettes[state.palette]||palettes.Sunset).map(hex);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,v=luma(original[i],original[i+1],original[i+2]);let c;
   if(name==='Thermal')c=thermalColor(v);
   else if(name==='Heat Tint'||name==='Petrol Sheen'||name==='Thin-Film'){
    const phase=v/255*Math.PI*4+(name==='Petrol Sheen'?Math.sin(x/w*8+y/h*6)*2:0);
    c=[0,2.1,4.2].map(a=>Math.round((Math.sin(phase+a)*.5+.5)*255));
   }else if(name==='Gradient Map'||name==='Duotone'){
    const stops=name==='Duotone'?[p[0],p[p.length-1]]:p,pos=v/255*(stops.length-1),j=Math.min(stops.length-2,Math.floor(pos)),f=pos-j;
    c=stops[j].map((n,k)=>Math.round(n+(stops[j+1][k]-n)*f));
   }else if(name==='Emboss'||name==='Chrome'){
    const j=(Math.max(0,y-1)*w+Math.max(0,x-1))*4,neighbor=luma(original[j],original[j+1],original[j+2]);
    const edge=clamp(128+(v-neighbor)*3);
    c=name==='Chrome'?[edge,clamp(edge*1.04),clamp(edge*1.16)]:[edge,edge,edge];
   }else{
    const j=(Math.max(0,y-1)*w+Math.max(0,x-1))*4,delta=Math.abs(v-luma(original[j],original[j+1],original[j+2]));
    c=delta>24?[255,74,60]:[v*.5,v*.6,v*.65];
   }
   if(state.mono){const v=luma(...c);c=[v,v,v];}if(state.invert)c=c.map(n=>255-n);
   a.set(c.map(n=>clamp(n)),i);
  }
  g.putImageData(image,0,0);return out;
 }
 if(['Oil Paint','Watercolor','Clay'].includes(name)){
  const small=resample(src,Math.max(2,step*.45)),{w:sw,h:sh}=small,input=small.data.data,result=small.canvas.getContext('2d').createImageData(sw,sh),r=name==='Oil Paint'?2:1;
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
   const buckets=Array.from({length:12},()=>[0,0,0,0]);
   for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
    const i=(clamp(y+dy,0,sh-1)*sw+clamp(x+dx,0,sw-1))*4,b=Math.min(11,Math.floor(luma(input[i],input[i+1],input[i+2])/256*12));
    buckets[b][0]+=input[i];buckets[b][1]+=input[i+1];buckets[b][2]+=input[i+2];buckets[b][3]++;
   }
   const best=buckets.reduce((a,b)=>b[3]>a[3]?b:a),levels=name==='Clay'?5:name==='Watercolor'?12:20;
   let c=best.slice(0,3).map(n=>Math.round(n/best[3]/255*levels)/levels*255);
   if(palettes[state.palette])c=nearest(c,palettes[state.palette].map(hex));
   result.data.set([...c,255],(y*sw+x)*4);
  }
  small.canvas.getContext('2d').putImageData(result,0,0);g.imageSmoothingEnabled=name!=='Oil Paint';g.filter=name==='Watercolor'?`blur(${Math.max(.5,scale)}px)`:'none';g.drawImage(small.canvas,0,0,w,h);g.filter='none';
  if(name==='Watercolor'){
   g.globalAlpha=.12;g.globalCompositeOperation='multiply';g.drawImage(src,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
   g.fillStyle='rgba(255,255,255,.09)';for(let i=0;i<Math.min(w*h/150,8000);i++)g.fillRect(random(i,1)*w,random(i,2)*h,Math.max(1,scale),Math.max(1,scale));
  }
  return out;
 }
 if(['CMYK Drops','Crosshatch','Engraving','Stippling','Honeycomb Screen','Truchet','Topography','Crumpled Print'].includes(name)){
  const small=resample(src,step),a=small.data.data,cw=w/small.w,ch=h/small.h;
  g.fillStyle=name==='CMYK Drops'||name==='Crumpled Print'?'#f2ede4':state.background;g.fillRect(0,0,w,h);
  for(let y=0;y<small.h;y++)for(let x=0;x<small.w;x++){
   const i=(y*small.w+x)*4,c=[a[i],a[i+1],a[i+2]],v=luma(...c)/255,px=x*cw,py=y*ch,cx=px+cw/2,cy=py+ch/2;
   g.fillStyle=color(c);g.strokeStyle=state.mono?'#eee':color(c);g.lineWidth=Math.max(.6,cw*.1);
   if(name==='CMYK Drops'){
    const [r,b,d]=c.map(n=>n/255),k=1-Math.max(r,b,d),den=1-k;
    const inks=[['#00a8cb',den?(1-r-k)/den:0,-.17,-.17],['#e3007f',den?(1-b-k)/den:0,.17,-.17],['#f5d800',den?(1-d-k)/den:0,-.17,.17],['#141318',k,.17,.17]];
    g.globalCompositeOperation='multiply';for(const[col,density,ox,oy]of inks){g.fillStyle=col;g.beginPath();g.arc(cx+ox*cw,cy+oy*ch,Math.sqrt(Math.max(0,density))*cw*.35,0,7);g.fill();}g.globalCompositeOperation='source-over';
   }else if(name==='Stippling'){
    g.fillStyle=state.mono?'#fff':color(c);const count=Math.ceil(v*6);for(let n=0;n<count;n++){g.beginPath();g.arc(px+random(x+n*7,y)*cw,py+random(x,y+n*5)*ch,Math.max(.6,cw*.07),0,7);g.fill();}
   }else if(name==='Truchet'){
    g.save();g.beginPath();g.rect(px,py,cw,ch);g.clip();const flip=random(x,y)>.5;g.beginPath();g.arc(px+(flip?cw:0),py,Math.min(cw,ch)*.65,0,Math.PI);g.arc(px+(flip?0:cw),py+ch,Math.min(cw,ch)*.65,Math.PI,Math.PI*2);g.stroke();g.restore();
   }else if(name==='Honeycomb Screen'){
    g.beginPath();for(let n=0;n<6;n++){const angle=n*Math.PI/3;g.lineTo(cx+Math.cos(angle)*cw*.55*v,cy+Math.sin(angle)*ch*.55*v);}g.closePath();g.fill();
   }else if(name==='Crumpled Print'){
    g.fillStyle=color(c);g.fillRect(px,py,cw,ch);g.fillStyle=`rgba(${random(x,y)>.5?'255,255,255':'0,0,0'},${random(x,y)*.18})`;g.beginPath();g.moveTo(px,py);g.lineTo(px+cw,py+ch*.25);g.lineTo(px+cw*.6,py+ch);g.fill();
   }else{
    const density=name==='Engraving'?v:1-v;g.beginPath();if(density>.18){g.moveTo(px,py+ch);g.lineTo(px+cw,py);}if(density>.42){g.moveTo(px,py);g.lineTo(px+cw,py+ch);}if(density>.7){g.moveTo(cx,py);g.lineTo(cx,py+ch);g.moveTo(px,cy);g.lineTo(px+cw,cy);}if(name==='Topography'){g.moveTo(px,cy);g.bezierCurveTo(cx,cy-ch*v,cx,cy+ch*v,px+cw,cy);}g.stroke();
   }
  }
  return out;
 }
 if(['Twirl','Polar','Shear','ZigZag','Fluted Glass','Cross Reeded','Glass Ripple','Hammered','Glass Orb','Tinted Glass','Chevron Prism','Ice Crackle'].includes(name)){
  const image=src.getContext('2d').getImageData(0,0,w,h),a=image.data,d=g.createImageData(w,h),phase=state.time||0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let sx=x,sy=y,dx=x-w/2,dy=y-h/2,rr=Math.hypot(dx,dy),radius=Math.min(w,h)*.6;
   if(name==='Twirl'){const angle=Math.atan2(dy,dx)+Math.max(0,1-rr/radius)**2*3;sx=w/2+Math.cos(angle)*rr;sy=h/2+Math.sin(angle)*rr;}
   else if(name==='Polar'){sx=(Math.atan2(dy,dx)/Math.PI/2+.5)*w;sy=clamp(rr/radius,0,1)*(h-1);}
   else if(name==='Shear')sx=x+(y-h/2)*.35;
   else if(name==='ZigZag')sx=x+(Math.abs((y/step/4)%2-1)-.5)*step*5;
   else if(name==='Fluted Glass'||name==='Tinted Glass')sx=x+Math.sin(x/step)*step*1.3;
   else if(name==='Cross Reeded'){sx=x+Math.sin(x/step)*step;sy=y+Math.sin(y/step)*step;}
   else if(name==='Hammered'){sx=x+(random(Math.floor(x/step),Math.floor(y/step))-.5)*step*2;sy=y+(random(Math.floor(x/step)+7,Math.floor(y/step))-.5)*step*2;}
   else if(name==='Glass Orb'){const f=rr<radius?1-Math.sqrt(Math.max(0,1-(rr/radius)**2))*.45:1;sx=w/2+dx*f;sy=h/2+dy*f;}
   else if(name==='Chevron Prism'){sx=x+Math.sin((x+Math.abs(y-h/2))/step/2)*step*2;}
   else if(name==='Ice Crackle'){const bx=Math.floor(x/(step*3)),by=Math.floor(y/(step*3));sx=x+(random(bx,by)-.5)*step*5;sy=y+(random(by,bx+4)-.5)*step*5;}
   else {const f=Math.sin(rr/step-phase)*step*1.5;sx=x+dx/Math.max(1,rr)*f;sy=y+dy/Math.max(1,rr)*f;}
   const i=(y*w+x)*4,j=(Math.floor(clamp(sy,0,h-1))*w+Math.floor(clamp(sx,0,w-1)))*4;
   d.data.set([a[j],a[j+1],a[j+2],255],i);
   if(name==='Tinted Glass'){d.data[i]=clamp(a[j]*.85+20);d.data[i+1]=clamp(a[j+1]*.8);d.data[i+2]=clamp(a[j+2]*.95+20);}
  }
  g.putImageData(d,0,0);return out;
 }
 return null;
}
