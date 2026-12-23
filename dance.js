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
  // A cue drives one articulated figure. Allow silence between phrases.
  const ease=v=>(v=min(1,max(0,v)),v*v*(3-2*v));
  const hold=(u,a,b,c,d)=>ease((u-a)/(b-a))*(1-ease((u-c)/(d-c)));
  const arch=(u,a,b)=>{const v=ease((u-a)/(b-a));return 4*v*(1-v)};
  function actor(wall,outline,rig,pose){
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
    wall.actors.push((u,ctx)=>{
      const strength=hold(u,0,.22,.71,1);
      ctx.save();ctx.clip(path);ctx.drawImage(wall.base,x,y,w,h,x,y,w,h);ctx.restore();
      ctx.save();ctx.translate(x,y);
      if(strength)ctx.filter='brightness('+(1+.24*strength)+')';
      for(const {a,b,c} of parts){
        const [dx,dy,angle]=b(u,strength);
        const ax=a[0]-x,ay=a[1]-y;
        ctx.save();ctx.translate(ax+dx,ay+dy);ctx.rotate(angle);ctx.drawImage(c,-ax,-ay);ctx.restore();
      }
      ctx.restore();
      
    });
  }
  function animals(wall){
    // Neck, shoulder, haunch, hoof line, direction.
    const beasts=[
      [[456,167,456,120,520,80,534,46,601,46,599,95,580,111,580,154,515,146],554,544,494,112],
      [[635,117,665,78,754,53,773,0,905,0,900,95,830,99,844,154,836,177,795,164,763,126,700,136,676,183,654,177],826,777,686,115],
      [[1222,103,1250,32,1354,22,1384,40,1362,99,1291,119,1271,85],1265,1295,1341,66,-1],
      [[1392,156,1415,114,1463,103,1467,76,1506,63,1536,70,1536,155,1477,158,1435,190,1400,188],1500,1489,1430,139],
      [[596,299,604,277,655,268,688,278,778,286,793,340,754,349,721,318,692,323,661,352,647,345,670,316,648,300],644,679,742,308,-1],
      [[912,137,948,122,976,127,985,145,999,163,966,160,942,155,929,145,912,149],960,952,932,143]
    ];
    beasts.forEach(([poly,neck,front,back,line,d=1],i)=>{
      const size=min(1,Math.abs(front-back)/65);
      // The stag dips its crown. The two grazers smell the rock.
      // A smaller animal leaps across the tine, then springs home.
      const travel=[23,30,9,6,29,58][i], height=[13,5,0,0,9,22][i];
      function body(u){
        const out=hold(u,.18,.42,.62,.94);
        const air=arch(u,.18,.42)+.75*arch(u,.62,.94);
        const gather=arch(u,.04,.21)+.7*arch(u,.41,.51)+.5*arch(u,.93,1);
        return [d*travel*out,3*gather-height*air,0];
      }
      const head=(u)=>{
        const [x,y]=body(u);
        const nod=hold(u,.03,.22,.34,.55),listen=arch(u,.55,.91);
        const turn=i===1?.16*nod:i===2||i===3?.31*nod+.13*listen:-.17*nod+.09*listen;
        return [x,y,d*turn];
      };
      const hoof=fore=>u=>{
        const [x,y]=body(u), lag=fore?0:.047;
        const reach=arch(u,.13+lag,.4+lag)-.8*arch(u,.6+lag,.91+lag);
        const plant=arch(u,.36+lag,.52+lag);
        return [x,y,d*(fore?-1:1)*(height?.33:.12)*(reach-.45*plant)];
      };
      actor(wall,poly,[
        [[front,line],body],[[neck,line-23*size],head],
        [[front,line],hoof(true)],[[back,line],hoof(false)]
      ],(x,y)=>{
        if((x-neck)*d>=0 && y<line || y<line-60*size)return 1;
        if(y<line)return 0;
        const fore=(x-(front+back)/2)*d>0;
        return fore?2:3;
      });
    });
  }
  function procession(wall){
    // Hip and shoulder pivots. Adjacent dancers share a beat with a slight delay.
    const figures=[
      [[0,128,47,125,52,164,37,174,34,204,26,204,20,181,3,205,0,205],21,168,29,145],
      [[55,204,67,180,69,139,96,127,102,158,86,168,91,205,81,205,77,185,61,205],78,169,81,147],
      [[102,198,115,166,108,100,153,96,144,127,160,148,138,153,139,181,130,197,125,195,128,176,108,200],126,159,132,136],
      [[158,153,178,139,184,117,243,114,199,151,204,181,193,191,188,187,192,170,171,194,164,191,181,155],188,154,190,136],
      [[271,177,281,137,304,112,322,113,320,147,302,146,302,183,291,182,291,159,275,181],294,147,301,128],
      [[322,114,351,93,363,99,362,121,336,127,326,136],338,124,343,110],
      [[362,101,392,93,410,110,408,126,391,125,370,145,365,141,375,117,362,121],382,123,386,108],
      [[410,108,446,100,450,136,429,147,417,140,423,123,410,125],430,131,433,115],
      [[312,140,336,133,346,123,365,152,357,158,345,150,349,193,339,192,334,166,314,190,308,187,326,155,329,145,312,148],334,161,340,139],
      [[365,151,392,142,404,125,415,136,432,148,431,156,409,149,413,191,403,194,399,174,379,194,371,191,390,164,395,147,365,160],399,165,402,143],
      [[432,147,451,133,463,117,482,155,476,173,469,171,465,160,450,192,445,190,458,158,458,139,432,156],465,154,462,136],
      [[494,62,512,63,513,27,605,24,606,61,565,96,558,136,529,184,519,183,538,136,504,161,501,145,542,114,544,95,494,75],548,120,554,94]
    ];
    figures.forEach(([poly,hx,hy,sx,sy],i)=>{
      const leap=i===11,ring=i>=4&&!leap;
      function move(u){
        const lean=hold(u,.08,.4,.56,.97);
        if(leap)return [6*lean,4*arch(u,0,.2)-17*arch(u,.16,.88)+2*arch(u,.85,1),0];
        if(ring)return [2.2*lean,-3*arch(u,.1,.69)+1.5*arch(u,.64,.98),0];
        if(i===3)return [-2*lean,3*lean,0];
        return [7*lean,-2*arch(u,.06,.39)-1.4*arch(u,.59,.92),0];
      }
      const pivot=part=>u=>{
        const [x,y]=move(u), side=part%2?1:-1;
        const gesture=hold(u,.07,.34,.51,.91),answer=arch(u,.47,.94);
        let angle;
        if(part===5)angle=ring?.13*answer:-.24*gesture;
        else if(part<=2){
          const stride=arch(u,.05,.4)-arch(u,.55,.93);
          angle=leap?.18*side*answer:ring?.06*side*gesture:i===3?.04*side*gesture:.18*side*stride;
        }else if(i===3&&part===4)angle=-.38*gesture+.07*answer;
        else angle=side*(ring?.105:leap?.33:.18)*gesture;
        return [x,y,angle];
      };
      actor(wall,poly,[
        [[hx,hy],move],[[hx,hy],pivot(1)],[[hx,hy],pivot(2)],
        [[sx,sy],pivot(3)],[[sx,sy],pivot(4)],[[sx,sy],pivot(5)]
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
  function accelerated(sky,field){
    const veil=sheet(1536,768);
    veil.className='scene';veil.dataset.motion='contours';
    veil.setAttribute('aria-hidden','true');
    const gl=veil.getContext('webgl',{antialias:false,depth:false});
    if(!gl)return;
    const program=gl.createProgram();
    function compile(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    compile(gl.VERTEX_SHADER,`
      attribute vec2 point;
      uniform float time;
      varying highp vec2 uv;
      attribute vec4 bend;
      void main(){
        vec2 size=vec2(1536.,768.);
        float t=.91*time+.16*sin(.73*time);
        vec2 offset=bend.xz*sin(t)-bend.yw*cos(t);
        uv=(point-offset)/size;
        gl_Position=vec4((point/size*2.-1.)*vec2(1.,-1.),0.,1.);
      }`);
    compile(gl.FRAGMENT_SHADER,`
      precision highp float;
      uniform sampler2D pigment;
      varying highp vec2 uv;
      void main(){
        gl_FragColor=texture2D(pigment,uv);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const vertices=[],triangles=[];
    const columns=103;
    for(let row=0;row<=78;row++){
      for(let col=0;col<columns;col++){
        const i=row*columns+col;
        vertices.push(678+8*col,144+8*row);
        if(row&&col&&[i-columns-1,i-columns,i-1,i].some(n=>field[4*n]||field[4*n+2]))
          triangles.push(i-columns-1,i-columns,i,i-columns-1,i,i-1);
      }
    }
    function upload(target,data){
      gl.bindBuffer(target,gl.createBuffer());
      gl.bufferData(target,data,gl.STATIC_DRAW);
    }
    upload(gl.ARRAY_BUFFER,new Float32Array(vertices));
    upload(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles));
    const point=gl.getAttribLocation(program,'point');
    gl.enableVertexAttribArray(point);
    gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
    upload(gl.ARRAY_BUFFER,field);
    const bend=gl.getAttribLocation(program,'bend');
    gl.enableVertexAttribArray(bend);
    gl.vertexAttribPointer(bend,4,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,scene);
    const time=gl.getUniformLocation(program,'time');
    veil.addEventListener('webglcontextlost',()=>veil.remove());
    sky.after(veil);
    return seconds=>{
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time,seconds);
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
    };
  }
  // Read the direction of the brushwork once from the original pigment.
  // Each grid point stores two phases of a small local displacement.
  function spirit(sky){
    const veil=sheet(1536,768),g=veil.getContext('2d',{willReadFrequently:true});
    veil.className='scene';
    veil.setAttribute('aria-hidden','true');
    veil.dataset.motion='contours';
    const left=678,top=144,w=816,h=624,step=8,stride=w/step+1;
    g.drawImage(scene,0,0);
    const src=g.getImageData(left,top,w,h).data;
    g.clearRect(0,0,1536,768);
    const out=g.createImageData(w,h),dst=out.data;
    const count=stride*(h/step+1),field=new Float32Array(count*4);
    const dx=new Float32Array(count),dy=new Float32Array(count);
    const ink=new Float32Array(w*h);
    for(let i=0;i<ink.length;i++)ink[i]=max(0,src[i*4+1]-src[i*4]);
    for(let y=0;y<=h;y+=step)for(let x=0;x<=w;x+=step){
      const u=x-w/2,a=Math.abs(u),side=Math.sign(u);
      const mask=ease(min(x,w-x,y,h-y)/56)*ease((y+.27*a-16)/74)
        *(1-ease((a-174)/92)*(1-ease((y-207)/88)))
        *ease((Math.hypot(a-110,y-200)-31)/50)
        *ease((Math.hypot(a*.79,y-375)-27)/46)
        *ease((Math.hypot(a*.52,y-432)-23)/35);
      if(!mask)continue;
      // Structure tensor over a soft window. The weak gradient axis runs
      // along the stroke. Opposite edges expand in opposite directions.
      let xx=0,xy=0,yy=0,nx=0,ny=0;
      for(let j=-16;j<=16;j+=2)for(let i=-16;i<=16;i+=2){
        if(x+i<3||x+i>=w-3||y+j<3||y+j>=h-3)continue;
        const k=(y+j)*w+x+i,b=1-(i*i+j*j)/289;
        if(b<=0)continue;
        const vx=ink[k+3]-ink[k-3],vy=ink[k+3*w]-ink[k-3*w];
        xx+=b*vx*vx;xy+=b*vx*vy;yy+=b*vy*vy;
        nx+=b*b*vx;ny+=b*b*vy;
      }
      const delta=Math.hypot(xx-yy,2*xy),den=xx+yy+32000;
      const horizontal=-side*(.88-.65*ease((y-275)/100));
      const vertical=.48+.52*ease((y-125)/145);
      const slideX=((delta+yy-xx)*horizontal-2*xy*vertical)/(2*den);
      const slideY=((delta+xx-yy)*vertical-2*xy*horizontal)/(2*den);
      const phase=.010*y-.006*a+.35*sin(.024*a+.012*y)+.0008*u;
      const flow=mask*(4.8+2.4*ease((y-230)/170));
      const swell=mask*1.65/(1100+Math.hypot(nx,ny));
      const k=4*(y/step*stride+x/step);
      field[k]=flow*slideX*cos(phase)+swell*nx*cos(phase+.95);
      field[k+1]=flow*slideX*sin(phase)+swell*nx*sin(phase+.95);
      field[k+2]=flow*slideY*cos(phase)+swell*ny*cos(phase+.95);
      field[k+3]=flow*slideY*sin(phase)+swell*ny*sin(phase+.95);
    }
    try{
      const draw=accelerated(sky,field);
      if(draw)return draw;
    }catch(error){console.warn('Using Canvas for pigment flow',error)}
    // Leave unrelated parts transparent so the animals can still move.
    const cells=[];
    for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
      const i=y/step*stride+x/step;
      if([i,i+1,i+stride,i+stride+1].some(n=>field[4*n]||field[4*n+2]))
        cells.push({x,y,i});
    }
    sky.after(veil);
    return seconds=>{
      const t=.91*seconds+.16*sin(.73*seconds),s=sin(t),c=cos(t);
      for(let n=0;n<count;n++){
        dx[n]=field[4*n]*s-field[4*n+1]*c;
        dy[n]=field[4*n+2]*s-field[4*n+3]*c;
      }
      // Interpolate between nearby directions and sample the unchanged
      // original each frame so there is no cumulative blur.
      for(const {x,y,i} of cells)for(let j=0;j<step;j++){
        const f=j/step,r=1-f;
        const ax=dx[i]*r+dx[i+stride]*f,ay=dy[i]*r+dy[i+stride]*f;
        const bx=(dx[i+1]*r+dx[i+stride+1]*f-ax)/step;
        const by=(dy[i+1]*r+dy[i+stride+1]*f-ay)/step;
        for(let q=0;q<step;q++){
          const X=min(w-1.001,max(0,x+q-ax-q*bx)),Y=min(h-1.001,max(0,y+j-ay-q*by));
          const ix=X|0,iy=Y|0,fx=X-ix,fy=Y-iy;
          const p=4*(iy*w+ix),d=4*((y+j)*w+x+q);
          for(let k=0;k<3;k++){
            const l=p+k,b=l+4*w;
            dst[d+k]=(src[l]*(1-fx)+src[l+4]*fx)*(1-fy)+(src[b]*(1-fx)+src[b+4]*fx)*fy;
          }
          dst[d+3]=255;
        }
      }
      g.putImageData(out,left,top);
    };
  }
  function run(){
    const sky=sheet(1536,768);sky.className='scene';sky.setAttribute('aria-hidden','true');
    const rock=layer(scene,sky), gold=layer(frieze,people);
    animals(rock);procession(gold);
    scene.after(sky);strip.classList.add('ready');
    // Each story references at most three of the eighteen figures.
    const tales=[
      [[gold,11,0,3.5],[rock,5,3.55,2.5]],
      [[gold,3,0,4.6],[rock,1,.85,3.45],[rock,0,2.77,2.4]],
      [[gold,4,0,2],[gold,5,.67,2.3],[gold,6,1.64,2.4]],
      [[rock,2,0,3.4],[rock,3,1.65,3.45]],
      [[gold,0,0,2.3],[gold,1,.74,2.6],[gold,2,2.1,2.7]],
      [[gold,7,0,2.4],[gold,10,1.07,2.6],[gold,9,2.12,2.1]],
      [[rock,4,0,2.9],[gold,2,.72,3.1]],
      [[gold,8,0,2.8],[gold,9,.75,2.6],[gold,10,1.87,2.7]]
    ];
    const light=document.createElement('span');light.className='votive';light.hidden=true;hero.append(light);
    // Project the palm and eye through the responsive crop, including on phones.
    function spark(t){
      if(t<=1.3||t>=4.9){light.hidden=true;return}
      const box=hero.getBoundingClientRect(),a=people.getBoundingClientRect(),b=sky.getBoundingClientRect();
      const scale=max(b.width/1536,b.height/768);
      const [px,py]=getComputedStyle(sky).objectPosition.split(' ').map(v=>parseFloat(v)/100);
      const x0=a.left-box.left+a.width*.94,y0=a.top-box.top+a.height*.15;
      const x1=b.left-box.left+(b.width-1536*scale)*px+975*scale;
      const y1=b.top-box.top+(b.height-768*scale)*py+348*scale;
      const f=ease((t-1.5)/2.45),bend=sin(PI*f);
      const x=min(b.width-12,x0+(x1-x0)*f+bend*(b.width<741?.23:.022)*b.width+4*sin(f*15)*bend);
      const y=y0+(y1-y0)*f-26*bend;
      light.hidden=false;
      light.style.opacity=hold(t,1.3,1.6,4.1,4.9);
      light.style.transform='translate('+x+'px,'+y+'px) scale('+(1+2.5*arch(t,3.7,4.89))+')';
    }
    let last=0,clock=-.55,visible=false,paused=reduce.matches,frame,index=0,deck=[];
    function paint(wall,cues){
      if(!wall.dirty&&!cues.length)return;
      wall.ctx.drawImage(wall.original,0,0);
      for(const [,id,start,length] of cues)wall.actors[id]((clock-start)/length,wall.ctx);
      wall.dirty=cues.length>0;
    }
    let elapsed=0,breathe;
    function tick(now){
      if(!last)last=now;
      if(now-last>=31){
        const dt=min(100,now-last)/1000;
        clock+=dt;elapsed+=dt;last=now;
        if(breathe===undefined){
          try{breathe=spirit(sky)}
          catch(error){breathe=null;console.warn('Face animation unavailable',error)}
        }
        if(breathe)breathe(elapsed);
        const story=tales[index];
        const live=story.filter(([,id,start,len])=>clock>start&&clock<start+len);
        for(const wall of [rock,gold])paint(wall,live.filter(c=>c[0]===wall));
        if(index===0)spark(clock);
        if(story.every(([,id,start,len])=>clock>start+len)){
          if(!deck.length){
            deck=tales.map((_,i)=>i).filter(i=>i!==index);
            for(let i=deck.length-1;i>0;i--){
              const j=Math.floor(Math.random()*(i+1));
              [deck[i],deck[j]]=[deck[j],deck[i]];
            }
            deck.unshift(index);
          }
          index=deck.pop();clock=-1.8-Math.random()*3.4;
        }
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
    rock.dirty=gold.dirty=true;paint(rock,[]);paint(gold,[]);update();
  }
  Promise.all([scene.decode(),frieze.decode()]).then(run).catch(error=>{console.warn("Mural animation unavailable",error);strip.classList.remove('ready')});
})();
