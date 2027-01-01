/* Interactive live QR Code generator (ISO/IEC 18004 Byte-mode, EC Level M, V1-V6)
   with diagonal wave regeneration animation and crimson laser scan. Zero external deps. */
(()=>{"use strict";
const stage=document.querySelector("[data-qr-stage]");
if(!stage)return;

// --- Pure JS ISO/IEC 18004 QR Encoder (UTF-8 Byte Mode, Level M, Versions 1-6) ---
const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
for(let i=0,x=1;i<255;i++){EXP[i]=x;EXP[i+255]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}
const gfMul=(a,b)=>(a&&b)?EXP[LOG[a]+LOG[b]]:0;
const rsPoly=deg=>{
  let p=[1];
  for(let i=0;i<deg;i++){
    const next=new Array(p.length+1).fill(0);
    for(let j=0;j<p.length;j++){next[j]^=p[j];next[j+1]^=gfMul(p[j],EXP[i])}
    p=next;
  }
  return p;
};
const rsEncode=(data,ecLen)=>{
  const gen=rsPoly(ecLen),rem=new Uint8Array(ecLen);
  for(const b of data){
    const factor=b^rem[0];
    for(let i=0;i<ecLen-1;i++)rem[i]=rem[i+1]^gfMul(gen[i+1],factor);
    rem[ecLen-1]=gfMul(gen[ecLen],factor);
  }
  return rem;
};

// [version, size, totalDataCW, ecPerBlock, blocks, alignCenter]
const SPECS=[
  [1,21,16,10,1,0],
  [2,25,28,16,1,18],
  [3,29,44,26,1,22],
  [4,33,64,18,2,26],
  [5,37,86,24,2,30],
  [6,41,108,16,4,34]
];

const encodeQR=text=>{
  const bytes=new TextEncoder().encode(text||" ");
  const spec=SPECS.find(s=>bytes.length<=s[2]-2)||SPECS[SPECS.length-1];
  const [,size,dataCap,ecLen,blocks,align]=spec;
  const payload=bytes.slice(0,dataCap-2);

  // Bit stream: 0100 (Byte mode) + 8-bit length + bytes + terminator + pad
  const bits=[];
  const pushBits=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>i)&1)};
  pushBits(0b0100,4);
  pushBits(payload.length,8);
  for(const b of payload)pushBits(b,8);
  for(let i=0;i<4&&bits.length<dataCap*8;i++)bits.push(0);
  while(bits.length%8)bits.push(0);
  const dataCW=[];
  for(let i=0;i<bits.length;i+=8){
    let v=0;for(let j=0;j<8;j++)v=(v<<1)|bits[i+j];
    dataCW.push(v);
  }
  for(let p=0;dataCW.length<dataCap;p++)dataCW.push(p%2?0x11:0xec);

  // Split blocks, compute RS EC, interleave
  const bSize=dataCap/blocks,dBlocks=[],eBlocks=[];
  for(let i=0;i<blocks;i++){
    const blk=dataCW.slice(i*bSize,(i+1)*bSize);
    dBlocks.push(blk);
    eBlocks.push(rsEncode(blk,ecLen));
  }
  const stream=[];
  for(let i=0;i<bSize;i++)for(let b=0;b<blocks;b++)stream.push(dBlocks[b][i]);
  for(let i=0;i<ecLen;i++)for(let b=0;b<blocks;b++)stream.push(eBlocks[b][i]);

  // Build matrix & reserved mask
  const mat=Array.from({length:size},()=>new Int8Array(size));
  const res=Array.from({length:size},()=>new Uint8Array(size));
  const set=(r,c,v,isRes=true)=>{if(r>=0&&c>=0&&r<size&&c<size){mat[r][c]=v?1:0;if(isRes)res[r][c]=1}};

  const finder=(r0,c0)=>{
    for(let dr=-1;dr<=7;dr++)for(let dc=-1;dc<=7;dc++){
      const r=r0+dr,c=c0+dc;
      if(r<0||c<0||r>=size||c>=size)continue;
      const inOuter=dr>=0&&dr<=6&&dc>=0&&dc<=6;
      const dark=inOuter&&(dr===0||dr===6||dc===0||dc===6||(dr>=2&&dr<=4&&dc>=2&&dc<=4));
      set(r,c,dark);
    }
  };
  finder(0,0);finder(0,size-7);finder(size-7,0);
  if(align){
    for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){
      const dark=Math.max(Math.abs(dr),Math.abs(dc))!==1;
      set(align+dr,align+dc,dark);
    }
  }
  for(let i=8;i<size-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  set(size-8,8,1); // Dark module
  // Reserve format info areas
  for(let i=0;i<9;i++){if(i!==6){res[8][i]=1;res[i][8]=1}}
  for(let i=0;i<8;i++){res[8][size-1-i]=1;res[size-1-i][8]=1}

  // Place data bits in upward/downward 2-column zig-zag
  let bitIdx=0,up=true;
  const totalBits=stream.length*8;
  for(let col=size-1;col>0;col-=2){
    if(col===6)col--;
    for(let step=0;step<size;step++){
      const r=up?size-1-step:step;
      for(let dc=0;dc<2;dc++){
        const c=col-dc;
        if(res[r][c])continue;
        let bit=0;
        if(bitIdx<totalBits){bit=(stream[bitIdx>>3]>>(7-(bitIdx&7)))&1;bitIdx++}
        mat[r][c]=bit;
      }
    }
    up=!up;
  }

  // Evaluate 8 masks and pick lowest penalty
  const maskFn=[
    (r,c)=>(r+c)%2===0,
    (r)=>r%2===0,
    (_,c)=>c%3===0,
    (r,c)=>(r+c)%3===0,
    (r,c)=>((r>>1)+Math.floor(c/3))%2===0,
    (r,c)=>((r*c)%2+(r*c)%3)===0,
    (r,c)=>(((r*c)%2+(r*c)%3)%2)===0,
    (r,c)=>(((r+c)%2+(r*c)%3)%2)===0
  ];
  const formatBits=mask=>{
    // EC Level M = 00
    const d=mask;
    let rem=d<<10;
    for(let i=14;i>=10;i--)if((rem>>i)&1)rem^=0x537<<(i-10);
    return ((d<<10)|rem)^0x5412;
  };
  const applyFormat=(m,fmt)=>{
    const fBit=i=>(fmt>>(14-i))&1;
    const c1=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const c2=[[size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],[8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]];
    for(let i=0;i<15;i++){const b=fBit(i);m[c1[i][0]][c1[i][1]]=b;m[c2[i][0]][c2[i][1]]=b}
  };
  const penalty=m=>{
    let score=0,dark=0;
    for(let r=0;r<size;r++){
      let runR=1,runC=1;
      for(let c=0;c<size;c++){
        dark+=m[r][c];
        if(c>0){
          if(m[r][c]===m[r][c-1]){runR++;if(runR===5)score+=3;else if(runR>5)score++}else runR=1;
          if(m[c][r]===m[c-1][r]){runC++;if(runC===5)score+=3;else if(runC>5)score++}else runC=1;
        }
        if(r>0&&c>0&&m[r][c]===m[r-1][c]&&m[r][c]===m[r][c-1]&&m[r][c]===m[r-1][c-1])score+=3;
      }
    }
    const pct=Math.abs((dark*100)/(size*size)-50);
    return score+Math.floor(pct/5)*10;
  };

  let best=null,bestScore=Infinity;
  for(let mk=0;mk<8;mk++){
    const cand=mat.map((row,r)=>row.map((v,c)=>res[r][c]?v:(maskFn[mk](r,c)?v^1:v)));
    applyFormat(cand,formatBits(mk));
    const sc=penalty(cand);
    if(sc<bestScore){bestScore=sc;best=cand}
  }
  return {size,matrix:best};
};

// --- Interactive UI & Regeneration Animation ---
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const frame=stage.querySelector(".qr-stage-frame");
const realBox=stage.querySelector(".qr-real");
const dataCard=stage.querySelector(".qr-data");
const labelEl=dataCard?.querySelector("span");
const bdiEl=dataCard?.querySelector("bdi");

if(frame&&!frame.querySelector(".qr-laser")){
  const laser=document.createElement("span");
  laser.className="qr-laser";
  laser.setAttribute("aria-hidden","true");
  frame.append(laser);
}

const isFinder=(r,c,s)=>(r<7&&c<7)||(r<7&&c>=s-7)||(r>=s-7&&c<7);
const ns="http://www.w3.org/2000/svg";
let prevGrid=null,prevSize=0,regenTimer=0;

const renderQR=(text,animate=true)=>{
  if(!realBox)return;
  const {size,matrix}=encodeQR(text);
  const quiet=2,vb=size+quiet*2;
  const svg=document.createElementNS(ns,"svg");
  svg.setAttribute("viewBox",`0 0 ${vb} ${vb}`);
  svg.setAttribute("class","qr-live-svg");
  svg.setAttribute("role","img");
  svg.setAttribute("aria-label",`${labelEl?labelEl.textContent+": ":""}${text||"avih6 demo"}`);

  const bg=document.createElementNS(ns,"rect");
  bg.setAttribute("width",String(vb));
  bg.setAttribute("height",String(vb));
  bg.setAttribute("fill","#ffffff");
  svg.append(bg);

  const shouldAnim=animate&&!reduced.matches;
  const sameSize=prevGrid&&prevSize===size;
  for(let r=0;r<size;r++){
    for(let c=0;c<size;c++){
      if(!matrix[r][c])continue;
      const rect=document.createElementNS(ns,"rect");
      rect.setAttribute("x",String(c+quiet));
      rect.setAttribute("y",String(r+quiet));
      rect.setAttribute("width","1.02");
      rect.setAttribute("height","1.02");
      rect.setAttribute("fill","#090d16");
      if(shouldAnim&&!isFinder(r,c,size)){
        const changed=!sameSize||!prevGrid[r][c];
        if(changed){
          rect.setAttribute("class","qr-mod-pop");
          const wave=Math.round(((r+c)/(size*2))*220);
          rect.style.setProperty("--qr-delay",`${wave}ms`);
        }
      }
      svg.append(rect);
    }
  }
  prevGrid=matrix;prevSize=size;
  realBox.replaceChildren(svg);

  if(shouldAnim&&frame){
    frame.classList.remove("qr-regen-flash");
    void frame.offsetWidth;
    frame.classList.add("qr-regen-flash");
    clearTimeout(regenTimer);
    regenTimer=setTimeout(()=>frame.classList.remove("qr-regen-flash"),620);
  }
};

// Upgrade static <bdi> into an accessible live text input
if(dataCard&&bdiEl){
  const initial=(bdiEl.textContent||"avih6 demo").trim()||"avih6 demo";
  const lang=document.documentElement.lang||"en";
  const placeholder=lang==="he"?"הקלידו טקסט או קישור...":lang==="ru"?"Введите текст или ссылку...":"Type text or URL...";
  const input=document.createElement("input");
  input.type="text";
  input.className="qr-live-input";
  input.value=initial;
  input.maxLength=72;
  input.dir="auto";
  input.autocomplete="off";
  input.spellcheck=false;
  input.placeholder=placeholder;
  input.setAttribute("aria-label",labelEl?labelEl.textContent.trim():"QR text");
  if(labelEl){
    const id="qr-live-input";
    input.id=id;
    const lbl=document.createElement("label");
    lbl.htmlFor=id;
    lbl.className="qr-live-label";
    lbl.textContent=labelEl.textContent;
    labelEl.replaceWith(lbl);
  }
  bdiEl.replaceWith(input);

  // Add subtle live edit indicator badge
  const badge=document.createElement("span");
  badge.className="qr-live-pill";
  badge.textContent=lang==="he"?"חי":lang==="ru"?"LIVE":"LIVE";
  badge.setAttribute("aria-hidden","true");
  dataCard.append(badge);

  renderQR(initial,false);

  let debounce=0;
  input.addEventListener("input",()=>{
    clearTimeout(debounce);
    debounce=setTimeout(()=>{
      const val=input.value.trim()||"avih6 demo";
      renderQR(val,true);
    },90);
  });
}

// Viewport-gated ambient laser entrance & pause when hidden/offscreen
if(!("IntersectionObserver" in window))return;
let started=false;
const sync=()=>{
  if(reduced.matches){stage.classList.remove("qr-enter","qr-paused");return}
  if(!started)return;
  stage.classList.toggle("qr-paused",document.visibilityState!=="visible");
};
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(reduced.matches)return;
    const inView=entry.isIntersecting&&entry.intersectionRatio>=.25;
    if(inView&&!started&&document.visibilityState==="visible"){
      started=true;
      stage.classList.add("qr-enter");
      stage.classList.remove("qr-paused");
    }else if(started){
      stage.classList.toggle("qr-paused",!inView||document.visibilityState!=="visible");
    }
  }
},{threshold:[0,.25]});
if(!reduced.matches)observer.observe(stage);
document.addEventListener("visibilitychange",sync);
reduced.addEventListener("change",()=>{if(reduced.matches){observer.disconnect();stage.classList.remove("qr-enter","qr-paused")}});
})();
