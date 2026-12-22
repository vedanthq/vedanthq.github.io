(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const nav = document.querySelector("#navigation");
  const toggle = document.querySelector(".menu-toggle");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  document.querySelector(".nav-inner").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {setMenu(false);toggle.focus();} });

  // Scroll-driven reading progress and chapter accents; no scroll hijacking.
  const progress = document.querySelector("#reading-progress");
  const sections = [...document.querySelectorAll("#work,#approach,#about,#contact")];
  const navLinks = [...nav.querySelectorAll("a"),document.querySelector(".nav-contact")];
  const layers = [...document.querySelectorAll(".approach-step")];
  const approachArt = document.querySelector("#approach-art");
  let scrollY = window.scrollY;
  let scrollPending = false;
  function updateScroll() {
    scrollPending = false;
    scrollY = window.scrollY;
    const length = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, length ? scrollY / length : 0)) + ")";
    const threshold = window.innerHeight * .36;
    let selected = "";
    for (const section of sections) if (section.getBoundingClientRect().top < threshold) selected = "#" + section.id;
    navLinks.forEach(link => {
      const active = link.getAttribute("href") === selected;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current","location"); else link.removeAttribute("aria-current");
    });
    const activeLayer = layers.reduce((closest, layer) => {
      const distance = Math.abs(layer.getBoundingClientRect().top + layer.getBoundingClientRect().height * .5 - window.innerHeight * .55);
      return !closest || distance < closest.distance ? {layer,distance} : closest;
    }, null);
    if (activeLayer) {
      approachArt.dataset.active = activeLayer.layer.dataset.layer;
      layers.forEach(layer => layer.classList.toggle("active", layer === activeLayer.layer));
    }
  }
  const scheduleScroll = () => {
    if (!scrollPending) {scrollPending = true; requestAnimationFrame(updateScroll);}
  };
  window.addEventListener("scroll", scheduleScroll, {passive:true});
  window.addEventListener("resize", scheduleScroll, {passive:true});
  updateScroll();

  // Native dialog: project screenshots remain actual captures.
  const gallery = document.querySelector("#gallery");
  const content = document.querySelector("#gallery-content");
  const title = document.querySelector("#gallery-title");
  const galleryItems = {
    aurel: {title:"AUREL — prototype captures", figures:[["assets/aurel-film.jpg","Actual v0.9 software-rendered architectural film contact sheet.",""]]},
    vanya: {title:"VANYA — prototype captures", figures:[["assets/vanya-office.png","Actual V3 office and IT department miniature.",""],["assets/vanya-mobile.png","Actual responsive V3 mobile experience.","mobile-capture"]]}
  };
  let opener = null;
  document.querySelectorAll("[data-gallery]").forEach(button => button.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const item = galleryItems[button.dataset.gallery];
    opener = button;
    if (!gallery.showModal) return;
    event.preventDefault();
    title.textContent = item.title;
    content.replaceChildren();
    item.figures.forEach(([src, label, kind]) => {
      const figure = document.createElement("figure");
      const image = document.createElement("img");
      const caption = document.createElement("figcaption");
      image.src = src; image.alt = label;
      caption.textContent = label;
      if(kind) figure.className = kind;
      figure.append(image,caption); content.append(figure);
    });
    gallery.showModal(); document.body.classList.add("dialog-open");
    document.querySelector("#close-gallery").focus();
  }));
  document.querySelector("#close-gallery").addEventListener("click", () => gallery.close());
  gallery.addEventListener("click", e => {if(e.target === gallery) gallery.close();});
  gallery.addEventListener("close", () => {document.body.classList.remove("dialog-open"); opener?.focus();});

  // Orthographic software model. Cache the four etched plates at display density.
  const canvas=document.querySelector('#hero-canvas'), ctx=canvas.getContext('2d');
  const keys=[...document.querySelectorAll('.legend button')], note=document.querySelector('output');
  if (!ctx || typeof Path2D === 'undefined' || !Path2D.prototype.roundRect) { document.querySelector('.anatomy').hidden=true; return; }
  const intro=note.textContent;
  const copy=['Interface — AUREL maps scrolling to a camera path.','Logic — ConfigForge interprets a JSON schema at runtime.','Backend — OpenMail connects to IMAP and SMTP providers.','Data — ConfigForge pairs PostgreSQL with Redis.'];
  let selection=-1, boards=[], density=0, pending=false;
  function createBoard(i){
    const tile=document.createElement('canvas');
    tile.width=540*density;tile.height=300*density;
    const c=tile.getContext('2d');
    c.scale(density,density);
    c.translate(270,144);
    const edge=['#afffd6','#75fac0','#66dfcf','#5bbcab'][i];
    const line=(p,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(p)};
    function rect(x,y,w,h,bg,border,r=4,width=1){
      const p=new Path2D();p.roundRect(x,y,w,h,r);
      if(bg){c.fillStyle=bg;c.fill(p)}
      if(border)line(p,border,width);
    }
    const plane=(height,fn)=>{c.save();c.transform(.91,.42,-.91,.42,0,height);fn();c.restore()};
    for(let h=12;h>=0;h-=2)plane(h,()=>{
      const g=c.createLinearGradient(-130,-130,130,130);
      g.addColorStop(0,'#153c38');g.addColorStop(.57,'#196052');g.addColorStop(1,'#0a2827');
      rect(-133,-133,266,266,h?'#0d302b':g,h===12||h===2?edge:h?edge+'48':'#d8ffea',16,h?1.3:2);
    });
    plane(0,()=>{
      rect(-126,-126,252,252,'#05171573',edge+'aa',12);
      for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);
        rect(-117,-117,6,6,edge,null,3);
        for(let t=-96;t<=96;t+=6)rect(t,-123,2,t%24?3:6,edge+'aa',null,0);
      }
      if(i===0){
        rect(-108,-103,216,206,'#133f36','#a2ffd3',9,2);
        for(let t=0;t<3;t++)rect(-98+10*t,-94,5,5,edge,null,3);
        rect(-106,-80,212,1,edge);
        rect(-97,-66,43,158,'#27735e');
        for(let j=0;j<7;j++)rect(-90,-54+j*16,j%3?20:28,4,j?'#80d9ac':edge);
        rect(-43,-66,139,87,'#215446',edge);
        const path=new Path2D('M-36 8L-17 -13L-3 -7L20 -37L32 -21L53 -43L66 -33L84 -54');
        line(path,edge,4);path.lineTo(84,13);path.lineTo(-36,13);c.fillStyle='#8dffc630';c.fill(path);
        for(let j=0;j<3;j++){
          rect(-43+j*48,32,42,59,'#318569',edge);
          rect(-37+j*48,42,15,15,edge);
          rect(-37+j*48,68,28,4,edge);
          rect(-37+j*48,78,18,3,edge);
        }
      }else{
        for(let j=0;j<4;j++){
          c.rotate(Math.PI/2);
          for(let k=-7;k<=7;k++){
            const x=k*6,y=-65-4*(Math.abs(k)%5);
            line(new Path2D('M'+x+' -36V'+y+'l'+k*5+' -15V-109'),edge+'aa',1.4);
            rect(x+k*5-2,-111,4,4,edge,null,2);
            rect(x-1,-57,2,11,edge);
          }
          rect(-104,-104,22,22,'#0e2726',edge);
          for(let k=0;k<3;k++)rect(-100,-100+k*5,14,2,edge);
        }
        if(i===1){
          rect(-49,-49,98,98,'#0a2925',edge,5,3);
          rect(-37,-37,74,74,'#3bc387',edge);
          line(new Path2D('M-12 -14L-26 0L-12 14M12 -14L26 0L12 14M6 -20L-6 20'),'#f3fff7',5);
        }else if(i===2){
          for(let x of [-36,36])for(let y of [-36,36]){line(new Path2D('M0 0L'+x+' '+y),edge,4);rect(x-13,y-13,26,26,'#21655a',edge,13,3)}
          rect(-17,-17,34,34,edge);
        }else for(let j=-2;j<=2;j++){
          rect(-72,j*26-11,144,22,'#0b2727',edge);
          for(let k=0;k<12;k++)rect(-65+k*11,j*26-6,6,12,k<2?edge:'#32736a');
        }
      }
    });
    return tile;
  }
  function paint(){
    pending=false;
    const box=canvas.getBoundingClientRect();
    if(box.bottom<=0||box.top>innerHeight||!box.width)return;
    const d=Math.min(2,Math.max(1,Math.ceil(box.width*devicePixelRatio/680*2)/2));
    if(d!==density){
      density=d;canvas.width=680*d;canvas.height=560*d;
      boards=keys.map((_,i)=>createBoard(i));
    }
    const split=reduced.matches?0:Math.min(1,Math.max(0,(Math.min(window.scrollY,Math.min(innerHeight*.5,360)-box.top))/box.height*1.65));
    ctx.setTransform(d,0,0,d,340*d,274*d);ctx.clearRect(-340,-274,680,560);
    const space=92+split*55;
    ctx.scale(1-.24*split,1-.24*split);
    ctx.save();
    for(let j=-16;j<=16;j++){
      ctx.strokeStyle='#8bffd41a';ctx.lineWidth=.7;
      for(let s of [-1,1]){
        ctx.beginPath();ctx.moveTo(-330,j*25-152*s);ctx.lineTo(330,j*25+152*s);ctx.stroke();
      }
    }
    ctx.restore();
    for(let i=3;i>=0;i--){
      const y=(i-1.5)*space;
      ctx.save();
      if(selection!==-1&&selection!==i)ctx.globalAlpha=.28;
      ctx.translate(0,y);
      if(selection===i)ctx.scale(1.07,1.07);
      ctx.drawImage(boards[i],-270,-144,540,300);
      ctx.restore();
      if(i>0)for(const x of [-214,-107,0,107,214]){
        const h=y+99-Math.abs(x)*.46;
        ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x,h-space);ctx.strokeStyle='#b0ffd896';ctx.setLineDash([2,5]);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle='#baffdc';ctx.beginPath();ctx.arc(x,h-space*(.2+split*.8),2.7,0,7);ctx.fill();
      }
    }
  }
  function requestPaint(){if(!pending){pending=true;requestAnimationFrame(paint)}}
  keys.forEach((key,i)=>{
    key.setAttribute('aria-pressed','false');
    key.onclick=()=>{
      selection=selection===i?-1:i;
      keys.forEach((b,j)=>b.setAttribute('aria-pressed',String(selection===j)));
      note.textContent=copy[selection]||intro;
      requestPaint();
    };
  });
  new ResizeObserver(requestPaint).observe(canvas);
  new IntersectionObserver(([e])=>{
    window.removeEventListener('scroll',requestPaint);
    if(e.isIntersecting){window.addEventListener('scroll',requestPaint,{passive:true});requestPaint()}
  }).observe(canvas);
  reduced.addEventListener('change',requestPaint);
  paint();
})();
