// Each joint carries the original flecks of pigment cut from the two murals.
(() => {
  const hero=document.querySelector('.hero'), scene=hero.querySelector('img.scene');
  const strip=hero.querySelector('.dance'), people=strip.querySelector('canvas');
  const toggle=strip.querySelector('button'), frieze=new Image();
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  frieze.src='dance.webp';
  const {sin,cos,PI,max,min}=Math;
  function sheet(w,h){
    const c=document.createElement('canvas'); c.width=w; c.height=h; return c;
  }
  function layer(image,display){
    const base=sheet(image.naturalWidth,image.naturalHeight);
    const g=base.getContext('2d',{willReadFrequently:true});
    g.drawImage(image,0,0);
    return {original:image,base,g,display,ctx:display.getContext('2d'),actors:[]};
  }
  // Outline, activation time, duration, and skeleton in native image coordinates.
  function actor(wall,outline,start,length,rig,pose){
    const xs=outline.filter((_,i)=>!(i%2)), ys=outline.filter((_,i)=>i%2);
    const x=min(...xs),y=min(...ys),w=max(...xs)-x,h=max(...ys)-y;
    const path=new Path2D('M'+outline.join(' ')+'Z');
    const pixels=wall.g.getImageData(x,y,w,h), p=pixels.data;
    const parts=rig.map(([a,b])=>{
      const c=sheet(w,h),g=c.getContext('2d');
      return {a,b,c,g,ink:g.createImageData(w,h)};
    });
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const k=(j*w+i)*4,X=x+i,Y=y+j;
      if(p[k]-p[k+1]<3 || p[k]-p[k+2]<12 || !wall.g.isPointInPath(path,X,Y))continue;
      const id=pose(X,Y);
      if(id<0)continue;
      const q=parts[id].ink.data;
      for(let n=0;n<3;n++){
        q[k+n]=p[k+n];p[k+n]=[4,19,14][n]+(p[k+2]>>2);
      }
      q[k+3]=255;
    }
    wall.g.putImageData(pixels,x,y);
    for(const part of parts){part.g.putImageData(part.ink,0,0);delete part.ink}
    wall.actors.push((time,ctx)=>{
      const u=((time-start+22)%22)/length;
      const strength=u<1?sin(PI*u)**2:0;
      const phase=u*PI*4;
      if(!strength)return false;
      ctx.save();ctx.clip(path);ctx.drawImage(wall.base,x,y,w,h,x,y,w,h);ctx.restore();
      ctx.save();ctx.translate(x,y);
      if(strength)ctx.filter='brightness('+(1+.24*strength)+')';
      for(const {a,b,c} of parts){
        const [dx,dy,angle]=strength?b(phase,strength):[0,0,0];
        const ax=a[0]-x,ay=a[1]-y;
        ctx.save();ctx.translate(ax+dx,ay+dy);ctx.rotate(angle);ctx.drawImage(c,-ax,-ay);ctx.restore();
      }
      ctx.restore();
      return strength>0;
    });
  }
  function animals(wall){
    // Neck, shoulder, haunch, hoof line, direction, first cue.
    const beasts=[
      [[456,167,456,120,520,80,534,46,601,46,599,95,580,111,580,154,515,146],554,544,494,112,1,3.2],
      [[635,117,665,78,754,53,773,0,905,0,900,95,830,99,844,154,836,177,795,164,763,126,700,136,676,183,654,177],826,777,686,115,1,-.7],
      [[1222,103,1250,32,1354,22,1384,40,1362,99,1291,119,1271,85],1265,1295,1341,66,-1,8.6],
      [[1392,156,1415,114,1463,103,1467,76,1506,63,1536,70,1536,155,1477,158,1435,190,1400,188],1500,1489,1430,139,1,13.1],
      [[596,299,604,277,655,268,688,278,778,286,793,340,754,349,721,318,692,323,661,352,647,345,670,316,648,300],644,679,742,308,-1,17.6],
      [[912,137,948,122,976,127,985,145,999,163,966,160,942,155,929,145,912,149],960,952,932,143,1,5.9]
    ];
    for(const [poly,neck,front,back,line,d,start] of beasts){
      const size=min(1,Math.abs(front-back)/65);
      const step=(p,s)=>[d*size*9*sin(p)*s,-size*7*s*(.55-.45*cos(p)),0];
      const joint=(scale,offset=0)=>(p,s)=>{
        const [x,y]=step(p,s);return [x,y,scale*s*sin(p+offset)];
      };
      actor(wall,poly,start,3.4,[
        [[front,line],step],[[neck,line-23*size],joint(.135*d,.6)],
        [[front,line],joint(.37*d)],[[back,line],joint(-.35*d)],
        [[front,line],joint(-.25*d)],[[back,line],joint(.28*d)]
      ],(x,y)=>{
        if((x-neck)*d>=0 && y<line || y<line-60*size)return 1;
        if(y<line)return 0;
        const fore=(x-(front+back)/2)*d>0;
        return fore?2:3;
      });
    }
  }
  function procession(wall){
    // Hip and shoulder pivots. Adjacent dancers share a beat with a slight delay.
    const figures=[
      [[0,128,47,125,52,164,37,174,34,204,26,204,20,181,3,205,0,205],21,168,29,145,1.1],
      [[55,204,67,180,69,139,96,127,102,158,86,168,91,205,81,205,77,185,61,205],78,169,81,147,1.55],
      [[102,198,115,166,108,100,153,96,144,127,160,148,138,153,139,181,130,197,125,195,128,176,108,200],126,159,132,136,2],
      [[158,153,178,139,184,117,243,114,199,151,204,181,193,191,188,187,192,170,171,194,164,191,181,155],188,154,190,136,2.45],
      [[271,177,281,137,304,112,322,113,320,147,302,146,302,183,291,182,291,159,275,181],294,147,301,128,6],
      [[322,114,351,93,363,99,362,121,336,127,326,136],338,124,343,110,6.2],
      [[362,101,392,93,410,110,408,126,391,125,370,145,365,141,375,117,362,121],382,123,386,108,6.4],
      [[410,108,446,100,450,136,429,147,417,140,423,123,410,125],430,131,433,115,6.6],
      [[312,140,336,133,346,123,365,152,357,158,345,150,349,193,339,192,334,166,314,190,308,187,326,155,329,145,312,148],334,161,340,139,6.8],
      [[365,151,392,142,404,125,415,136,432,148,431,156,409,149,413,191,403,194,399,174,379,194,371,191,390,164,395,147,365,160],399,165,402,143,7],
      [[432,147,451,133,463,117,482,155,476,173,469,171,465,160,450,192,445,190,458,158,458,139,432,156],465,154,462,136,7.2],
      [[494,62,512,63,513,27,605,24,606,61,565,96,558,136,529,184,519,183,538,136,504,161,501,145,542,114,544,95,494,75],548,120,554,94,10.5]
    ];
    figures.forEach(([poly,hx,hy,sx,sy,start],i)=>{
      const leap=i===11,ring=i>=4&&!leap;
      function move(p,s){
        return [s*(ring?4:3)*sin(p),leap?-15*s*(.7-.3*cos(p)):s*3*(cos(2*p)-1),0];
      }
      function pivot(amount,delay=0){return (p,s)=>{
        const [x,y]=move(p,s);return [x,y,s*amount*sin(p+delay)];
      }}
      actor(wall,poly,start,leap?4:3.9,[
        [[hx,hy],move],[[hx,hy],pivot(.24)],[[hx,hy],pivot(-.24)],
        [[sx,sy],pivot(-.19,.7)],[[sx,sy],pivot(.19,.7)],[[sx,sy],pivot(.09,.5)]
      ],(x,y)=>{
        if(y>hy){
          const split=[.10,-.03,-.08,-.07,-.10,0,0,0,-.03,-.12,-.25,-.87][i];
          return x<hx+split*(y-hy)?1:2;
        }
        if(leap&&y<65&&x>515&&x<584)return 5;
        if(y<sy-6&&Math.abs(x-sx)<(i===2?21:10))return 5;
        if(i===3&&Math.abs(y-(145-(x-186)*.46))<5)return 4;
        if(Math.abs(x-sx)>8&&y<hy-2)return x<sx?3:4;
        return 0;
      });
    });
  }
  function run(){
    const sky=sheet(1536,768);sky.className='scene';sky.setAttribute('aria-hidden','true');
    const rock=layer(scene,sky), gold=layer(frieze,people);
    animals(rock);procession(gold);
    scene.after(sky);strip.classList.add('ready');
    let last=0,clock=0,visible=false,paused=reduce.matches,frame;
    function draw(wall,time){
      const {ctx,base,actors}=wall;
      ctx.drawImage(wall.original,0,0);
      for(const render of actors)render(time,ctx);
    }
    function tick(now){
      if(!last)last=now;
      if(now-last>=39){
        clock+=min(100,now-last)/1000;last=now;
        draw(rock,clock);draw(gold,clock);
      }
      frame=requestAnimationFrame(tick);
    }
    function update(){
      cancelAnimationFrame(frame);last=0;
      const label=paused?'Play mural animation':'Pause mural animation';
      toggle.setAttribute('aria-label',label);toggle.title=label;toggle.textContent=paused?'▶':'Ⅱ';
      hero.classList.toggle('still',paused);
      if(visible&&!paused&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(tick);
    }
    toggle.hidden=false;
    toggle.addEventListener('click',()=>{paused=!paused;update()});
    reduce.addEventListener('change',()=>{paused=reduce.matches;update()});
    document.addEventListener('visibilitychange',update);
    const observer=new MutationObserver(update);
    document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributeFilter:['open']}));
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(hero);
    draw(rock,21.1);draw(gold,21.1);update();
  }
  Promise.all([scene.decode(),frieze.decode()]).then(run).catch(()=>{strip.classList.remove('ready')});
})();
