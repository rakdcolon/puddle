const ink = 'var(--ink, #202621)';
const accent = 'var(--accent, #286453)';
const pale = 'var(--tint, #f1f0fa)';
const paper = '#fff';
const line = '#929997';
const svgNS = 'http://www.w3.org/2000/svg';

const style = `
.pb-board {
  width:100%; min-width:0; display:flex; flex-direction:column;
  align-items:center; justify-content:center; gap:1.25rem; padding:1.25rem .65rem;
  color:var(--ink); text-align:center; font-variant-numeric:tabular-nums;
}
.pb-board *, .pb-board *::after { box-sizing:border-box; }
.pb-board button { font:inherit; cursor:pointer; touch-action:manipulation; }
.pb-board button:focus-visible, .pb-board input:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
.pb-board .pb-tools { display:flex; justify-content:center; align-items:center; gap:.65rem; flex-wrap:wrap; min-height:2.5rem; font-size:.875rem; }
.pb-board .pb-status { color:var(--soft); }
.pb-board .pb-action { padding:.45rem .75rem; border:1px solid #bec5c1; border-radius:8px; background:white; color:var(--ink); min-height:2.25rem; }
.pb-board .pb-action:disabled { opacity:.45; cursor:default; }
.pb-board .pb-grid { display:grid; gap:.5rem; position:relative; max-width:100%; }
.pb-board .pb-tile { position:relative; border:1px solid #a6afaa; border-radius:8px; background:white; color:var(--ink); min-height:2.75rem; padding:.2rem .45rem; font-weight:550; line-height:1.25; }
.pb-board .pb-tile:hover, .pb-board .pb-action:hover:not(:disabled) { border-color:var(--accent); }
.pb-board .pb-tile[aria-pressed=true], .pb-board .pb-node[data-picked=true] { color:white; background:var(--accent); border-color:var(--accent); }
.pb-board .pb-letters { grid-template-columns:repeat(4,minmax(0,1fr)); width:min(100%,23rem); }
.pb-board .pb-letters button { font-size:.94rem; letter-spacing:.02em; }
.pb-board .pb-switches { width:min(89%,16.5rem); grid-template-columns:repeat(3,1fr); gap:.8rem; background:linear-gradient(#a4ada8,#a4ada8) 50% 50% / 1px 60% no-repeat; }
.pb-switches::before { content:''; position:absolute; inset:24% 16%; border:1px solid #a4ada8; }
.pb-board .pb-switch { position:relative; display:grid; align-content:center; gap:.1rem; justify-items:center; width:100%; min-width:0; aspect-ratio:1; padding:0; border-radius:50%; border:1px solid #8a958f; background:white; color:var(--ink); font-size:1.25rem; font-weight:600; }
.pb-board .pb-switch[aria-pressed=true] { background:var(--accent); color:white; border-color:var(--accent); }
.pb-board .pb-switch small { font-size:.75rem; font-weight:400; }
.pb-board .pb-switch[data-locked=true] { cursor:default; }
.pb-board .pb-switch[data-used=true]::after { content:'✓'; position:absolute; right:-.18rem; bottom:0; border:2px solid white; border-radius:50%; width:1.3rem; height:1.3rem; background:var(--ink); color:white; font-size:.72rem; line-height:1rem; }
.pb-board .pb-figure { display:block; width:min(100%,31rem); max-height:clamp(13rem,29vw,21rem); overflow:visible; }
.pb-board .pb-captionline { font-size:.95rem; margin:0; text-align:center; line-height:1.5; overflow-wrap:anywhere; }
.pb-board .pb-digits { display:flex; justify-content:center; gap:clamp(.25rem,1vw,.55rem); flex-wrap:wrap; }
.pb-board .pb-digits button { min-width:2.4rem; padding:.45rem; }
.pb-board .pb-digits .pb-divided { margin-left:.7rem; }
.pb-board .pb-counter { font-size:3.1rem; line-height:1.15; letter-spacing:-.04em; font-weight:600; }
.pb-board .pb-caps { display:grid; grid-template-columns:repeat(10,minmax(0,1fr)); width:min(100%,31rem); gap:2px; }
.pb-board .pb-cap { min-width:0; padding:3px 0; border:0; background:transparent; color:var(--soft); }
.pb-board .pb-cap small { display:block; margin-top:.35rem; font-size:.75rem; }
.pb-board .pb-cap-mark { display:grid; place-items:center; height:2.4rem; border-radius:.28rem; font-size:1rem; font-weight:600; color:white; }
.pb-board .pb-cap[data-color=green] .pb-cap-mark { background:#315b4b; }
.pb-board .pb-cap[data-color=brown] .pb-cap-mark { background:#855f41; }
.pb-board .pb-bulbs { display:flex; gap:.7rem; }
.pb-board .pb-color { display:flex; align-items:center; gap:.5rem; padding:.55rem .95rem; }
.pb-board .pb-swatch { width:.85rem; height:.85rem; border:1px solid #8b9290; border-radius:50%; background:white; }
.pb-board .pb-swatch[data-color=red] { background:#a74748; border-color:#a74748; }
.pb-board .pb-path { position:relative; width:min(85%,15rem); aspect-ratio:1; }
.pb-board .pb-path svg { position:absolute; inset:0; width:100%; height:100%; }
.pb-board .pb-node { position:absolute; width:15%; height:15%; transform:translate(-50%,-50%); border-radius:50%; padding:0; border:1px solid #8b9690; background:white; color:var(--ink); font-size:.85rem; font-weight:600; }
.pb-board .pb-rim { width:min(74%,13rem); aspect-ratio:1; border-radius:50%; border:1.5px solid #909996; position:relative; margin:1.1rem 0; }
.pb-board .pb-bead { position:absolute; transform:translate(-50%,-50%); border-radius:50%; width:20%; aspect-ratio:1; padding:0; border:1px solid #838c87; font-size:.875rem; font-weight:600; }
.pb-board .pb-areas { display:grid; grid-template-columns:repeat(8,minmax(0,1fr)); width:min(94%,16rem); }
.pb-board .pb-area { position:relative; min-width:0; aspect-ratio:1; border:1px solid white; border-radius:0; padding:0; background:#c8d7c5; }
.pb-board .pb-area[data-dark=true] { background:repeating-linear-gradient(135deg,#a3866f 0 1px,#c0a58f 1px 5px); }
.pb-board .pb-area[data-off=true] { visibility:hidden; }
.pb-board .pb-area[data-mat=true] { background:var(--accent); }
.pb-board .pb-area[data-join=right] { border-right-color:var(--accent); }
.pb-board .pb-area[data-join=left] { border-left-color:var(--accent); }
.pb-board .pb-area[data-join=top] { border-top-color:var(--accent); }
.pb-board .pb-area[data-join=bottom] { border-bottom-color:var(--accent); }
.pb-board .pb-area[aria-pressed=true] { outline:2px solid var(--ink); outline-offset:-4px; }
.pb-board .pb-pegs { width:min(100%,25rem); display:grid; grid-template-columns:repeat(3,1fr); gap:.35rem; }
.pb-board .pb-peg { height:7.5rem; position:relative; isolation:isolate; border:0; background:transparent; border-bottom:2px solid #626e67; display:flex; flex-direction:column-reverse; align-items:center; padding:0 0 .16rem; border-radius:0; }
.pb-board .pb-peg::before { content:''; width:3px; border-radius:4px 4px 0 0; height:87%; position:absolute; bottom:0; z-index:-1; background:#89978e; }
.pb-board .pb-peg[aria-pressed=true] { border-bottom-color:var(--accent); background:var(--tint); }
.pb-board .pb-disk { display:block; height:1.25rem; border:1px solid var(--accent); border-radius:4px; }
.pb-board .pb-word { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:clamp(.25rem,1vw,.55rem); width:min(100%,22rem); }
.pb-board .pb-slot { display:grid; gap:.55rem; justify-items:center; min-width:0; }
.pb-board .pb-slot small { font-size:.78rem; color:var(--soft); }
.pb-board .pb-slot input { min-width:0; width:100%; aspect-ratio:.85; max-height:4.6rem; border:1px solid #a0ada6; border-bottom:2px solid var(--accent); border-radius:8px; background:white; color:var(--ink); text-align:center; padding:0; font-size:1.7rem; font-weight:500; text-transform:uppercase; }
.pb-board .pb-slot input::placeholder { color:#a0aaa4; }
.pb-board .pb-slot input:disabled { background:transparent; border:1px dashed #abb6af; color:transparent; -webkit-text-fill-color:transparent; }
.pb-board .pb-slot input:disabled::placeholder { color:transparent; }
@media(max-width:500px){
  .pb-board .pb-digits button { min-width:2rem; }
  .pb-board .pb-tools { gap:.45rem; }
}
`;

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}
function svg(tag, attrs = {}) {
  const node = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}
function diagram(label, viewBox = '0 0 360 200') {
  return svg('svg', {viewBox, role:'img', 'aria-label':label, class:'pb-figure'});
}
function stroke(x1,y1,x2,y2,color=line,width=2,extra={}) {
  return svg('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-linecap':'round',...extra});
}
function label(x,y,text,size=14,color=ink) {
  const node=svg('text',{x,y,fill:color,'font-size':size,'text-anchor':'middle','font-family':'system-ui, sans-serif'});
  node.textContent=text;
  return node;
}
function button(className, value, onClick) {
  const node = element('button',className,value);
  node.type='button';
  node.addEventListener('click',onClick);
  return node;
}
function toolbar(board, actions) {
  const row=element('div','pb-tools');
  const status=element('span','pb-status');
  status.setAttribute('role','status');
  row.append(status);
  for (const [name, fn] of actions) row.append(button('pb-action',name,fn));
  board.append(row);
  return status;
}
function description(title, caption) { return {title,caption}; }
function countLabel(count, unit, plural = unit + 's') { return count + ' ' + (count === 1 ? unit : plural); }

function switchboard(board) {
  const grid=element('div','pb-grid pb-switches');
  grid.setAttribute('role','group');
  grid.setAttribute('aria-label','Six switches in two rows of three');
  const pressed=[];
  const lights=Array(6).fill(false);
  const letters='ABCDEF';
  const nodes=Array.from(letters,(letter,i)=>{
    const node=button('pb-switch',undefined,()=>{
      if(pressed.length===2||pressed.includes(i))return;
      pressed.push(i);
      for(let j=0;j<6;j++){
        const distance=Math.abs((i%3)-(j%3))+Math.abs(Math.floor(i/3)-Math.floor(j/3));
        if(distance<=1)lights[j]=!lights[j];
      }
      draw();
    });
    node.append(element('span','',letter),element('small'));
    grid.append(node);
    return node;
  });
  board.append(grid);
  const status=toolbar(board,[['Reset',()=>{pressed.length=0;lights.fill(false);draw();}]]);
  function draw(){
    nodes.forEach((n,i)=>{
      n.lastChild.textContent=lights[i]?'Lit':'Off';
      n.setAttribute('aria-pressed',String(lights[i]));
      n.setAttribute('aria-label','Bulb '+letters[i]+', '+(lights[i]?'lit':'dark')+(pressed.includes(i)?', pressed':''));
      n.dataset.used=String(pressed.includes(i));
      n.dataset.locked=String(pressed.length===2||pressed.includes(i));
      n.setAttribute('aria-disabled',n.dataset.locked);
    });
    status.textContent=pressed.length+' of 2 pressed · '+lights.filter(Boolean).length+' of 6 lit';
  }
  draw();
  return description('The switchboard','Press two different bulbs to test a pair. Reset to try another.');
}

function routes(board) {
  const wrap=element('div','pb-path');
  const map=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'});
  const at=n=>8+28*n;
  for(let k=0;k<4;k++){map.append(stroke(at(k),8,at(k),92,line,.55),stroke(8,at(k),92,at(k),line,.55));}
  const trace=svg('polyline',{fill:'none',stroke:accent,'stroke-width':2.5});
  map.append(trace);wrap.append(map);board.append(wrap);
  const steps=[0];
  const nodes=Array.from({length:16},(_,i)=>{
    const node=button('pb-node',i===0?'S':i===15?'F':'',()=>{
      const prev=steps.at(-1),dx=i%4-prev%4,dy=Math.floor(i/4)-Math.floor(prev/4);
      if((dx>0&&dy===0)||(dy>0&&dx===0)){steps.push(i);draw();}
      else{status.textContent='Move right or down in a straight line.';}
    });
    node.style.left=at(i%4)+'%';node.style.top=at(Math.floor(i/4))+'%';
    node.setAttribute('aria-label',(i===0?'Start, ':i===15?'Finish, ':'')+'row '+(Math.floor(i/4)+1)+', column '+(1+i%4));
    wrap.append(node);return node;
  });
  const status=toolbar(board,[['Undo',()=>{if(steps.length>1)steps.pop();draw();}],['Reset',()=>{steps.length=1;draw();}]]);
  function draw(){trace.setAttribute('points',steps.map(i=>at(i%4)+','+at(Math.floor(i/4))).join(' '));nodes.forEach((n,i)=>{n.dataset.picked=String(steps.includes(i));n.setAttribute('aria-pressed',n.dataset.picked);});status.textContent=(steps.at(-1)===15?'At finish · ':'')+countLabel(steps.length-1,'move');}
  draw();
  return description('Route map','Trace a route from S to F. A move can skip points.');
}

function hats(board) {
  const row = element('div', 'pb-caps');
  const colors = ['green', 'brown', 'green', 'green', 'brown', 'brown', 'green', 'brown', 'green', 'brown'];
  colors.forEach((color, index) => {
    const mark = element('span', 'pb-cap-mark');
    const node = button('pb-cap', undefined, () => {
      color = color === 'green' ? 'brown' : 'green';
      draw();
    });
    function draw() {
      node.dataset.color = color;
      mark.textContent = color === 'green' ? 'G' : 'B';
      node.setAttribute('aria-label', 'Cap ' + (index + 1) + ', ' + color + '. Change color');
    }
    node.append(mark, element('small', '', String(index + 1)));
    draw();
    row.append(node);
  });
  board.append(row);
  return description('Ten caps','Select a cap to switch between green (G) and brown (B). Each frog sees the caps to its right.');
}
function bulbs(board) {
  const drawn=[],row=element('div','pb-bulbs');
  for(const color of ['Red','White']){
    const node=button('pb-tile pb-color',undefined,()=>{drawn.push(color);draw();});
    const swatch=element('span','pb-swatch');
    swatch.dataset.color=color.toLowerCase();
    swatch.setAttribute('aria-hidden','true');
    node.setAttribute('aria-label','Draw a '+color.toLowerCase()+' bulb');node.append(swatch,element('span','',color));row.append(node);
  }
  board.append(row);
  const status=toolbar(board,[['Reset',()=>{drawn.length=0;draw();}]]);
  function draw(){status.textContent=drawn.length?'Drawn: '+drawn.slice(-8).join(', ')+(drawn.length>8?' (last eight)':''):'No bulbs drawn';}draw();
  return description('Bulb draws','Choose colors to test a possible order of draws.');
}

function ladder(board) {
  const words='GOLD GOOD MOLD MOOD MOON RIDE RILE TIDE TILE TILL TOLD TOLL'.split(' ');
  const path=['TIDE'];
  const row=element('div','pb-grid pb-letters');
  const trail=element('p','pb-captionline');
  const nodes=words.map(w=>{
    const node=button('pb-tile',w,()=>{
      const previous=path.at(-1);
      if(Array.from(w).filter((c,i)=>c!==previous[i]).length!==1){status.textContent='Each step changes exactly one letter.';return;}
      path.push(w);draw();
    });
    row.append(node);return node;
  });
  board.append(row,trail);
  const status=toolbar(board,[['Undo',()=>{if(path.length>1)path.pop();draw();}],['Reset',()=>{path.length=1;draw();}]]);
  function draw(){trail.textContent=path.join(' → ');status.textContent=countLabel(path.length-1,'change');nodes.forEach((n,i)=>n.setAttribute('aria-pressed',String(words[i]===path.at(-1))));}
  draw();return description('Word ladder','Choose a word to add it to your path.');
}

function swapping(board, names, divided, title, caption) {
  const order=[...names];
  let selected=null;
  const row=element('div','pb-digits');
  const nodes=order.map((_,i)=>{
    const node=button('pb-tile'+(i===divided?' pb-divided':''),undefined,()=>{
      if(selected===null)selected=i;
      else{[order[selected],order[i]]=[order[i],order[selected]];selected=null;}
      draw();
    });row.append(node);return node;
  });
  board.append(row);
  const status=toolbar(board,[['Reset',()=>{order.splice(0,order.length,...names);selected=null;draw();}]]);
  function draw(){nodes.forEach((n,i)=>{n.textContent=order[i];n.setAttribute('aria-pressed',String(selected===i));n.setAttribute('aria-label','Position '+(i+1)+', '+order[i]);});status.textContent=selected===null?'Choose two to swap':'Select the second position';}
  draw();return description(title,caption);
}
function beads(board) {
  const colors=['Gold','Blue','White','Blue','White','White','White','Blue'];
  const order=[...colors], row=element('div','pb-rim');
  let pick=null;
  const fills={Gold:'#e4bc73',Blue:'#345f99',White:paper};
  const nodes=order.map((_,i)=>{
    const n=button('pb-bead','',()=>{if(pick===null)pick=i;else{[order[pick],order[i]]=[order[i],order[pick]];pick=null;}draw();});
    const angle=(i-2)*Math.PI/4;
    n.style.left=(50+50*Math.cos(angle))+'%';n.style.top=(50+50*Math.sin(angle))+'%';row.append(n);return n;
  });board.append(row);
  const status=toolbar(board,[['Reset',()=>{order.splice(0,order.length,...colors);pick=null;draw();}]]);
  function draw(){nodes.forEach((n,i)=>{n.style.background=fills[order[i]];n.style.color=order[i]==='Blue'?'white':ink;n.style.outline=pick===i?'3px solid '+ink:'';n.textContent=order[i][0];n.setAttribute('aria-label','Bead '+(i+1)+', '+order[i]);n.setAttribute('aria-pressed',String(pick===i));});status.textContent=pick===null?'Choose two beads to swap':'Choose another bead';}
  draw();return description('Bead arrangement','Swap pairs of beads to explore the possible bracelets.');
}
function counter(board) {
  const history=[1],display=element('div','pb-counter'),row=element('div','pb-digits');
  for(const [name,fn] of [['+3',x=>x+3],['×2',x=>x*2]]){
    row.append(button('pb-tile',name,()=>{const next=fn(history.at(-1));if(Number.isSafeInteger(next)){history.push(next);draw();}}));
  }
  board.append(display,row);
  const status=toolbar(board,[['Undo',()=>{if(history.length>1)history.pop();draw();}],['Reset',()=>{history.length=1;draw();}]]);
  function draw(){display.textContent=history.at(-1);status.textContent=countLabel(history.length-1,'press','presses');}draw();return description('Counter','Try a sequence of key presses. Undo backs up one step.');
}
function pads(board) {
  const grid=element('div','pb-areas'),mats=[];
  let selected=null;
  const nodes=Array.from({length:64},(_,i)=>{
    const node=button('pb-area','',()=>{
      const found=mats.findIndex(pair=>pair.includes(i));
      if(found!==-1){mats.splice(found,1);selected=null;}
      else if(selected===null)selected=i;
      else if(selected===i)selected=null;
      else if(Math.abs(i%8-selected%8)+Math.abs(Math.floor(i/8)-Math.floor(selected/8))===1){mats.push([selected,i]);selected=null;}
      else selected=i;
      draw();
    });
    const row=Math.floor(i/8),col=i%8;
    node.dataset.off=String(i===0||i===63);node.disabled=i===0||i===63;
    node.dataset.dark=String((col+row)%2===0);node.setAttribute('aria-label','Row '+(row+1)+', column '+(col+1));grid.append(node);return node;
  });board.append(grid);
  const status=toolbar(board,[['Reset',()=>{mats.length=0;selected=null;draw();}]]);
  function draw() {
    nodes.forEach((node, index) => {
      const pair = mats.find(pair => pair.includes(index));
      node.dataset.mat = String(Boolean(pair));
      const other = pair?.find(slot => slot !== index);
      const offset = other - index;
      node.dataset.join = ({ 1: 'right', '-1': 'left', 8: 'bottom', '-8': 'top' })[offset] || '';
      const color = node.dataset.dark === 'true' ? 'brown' : 'green';
      node.setAttribute('aria-label', 'Row ' + (Math.floor(index / 8) + 1) + ', column ' + (index % 8 + 1)
        + ', ' + color + (pair ? ', mat joins ' + node.dataset.join : ', bare'));
      node.setAttribute('aria-pressed', String(selected === index));
    });
    status.textContent = countLabel(mats.length, 'mat') + ' · ' + (62 - 2 * mats.length) + ' bare pads';
  }
  draw();
  return description('Pad grid','Choose two neighboring pads to place a mat. Select a covered pad to lift it.');
}

function silhouettes(board) {
  const figure=diagram('Front silhouette of heights 3, 1, 2, and side silhouette of heights 2, 3, 3.');
  [[3,1,2],[2,3,3]].forEach((heights,k)=>{
    const left=33+169*k;
    heights.forEach((h,col)=>{
      for(let j=0;j<h;j++)figure.append(svg('rect',{x:left+col*35,y:134-(j+1)*35,width:34,height:34,fill:pale,stroke:ink,'stroke-width':1}));
    });
    figure.append(stroke(left-5,135,left+109,135,ink,2),label(left+51,164,k?'Side':'Front',15));
  });board.append(figure);return description('Two silhouettes','The side view reads from the front row to the back.');
}
function pegs(board) {
  const stacks=[[3,2,1],[],[]],names=['Left','Middle','Right'];
  const history=[];
  let pick=null;
  const row=element('div','pb-pegs');
  function move(i){
    if(pick===null){
      if(!stacks[i].length){status.textContent='That peg is empty.';return;}
      pick=i;draw();return;
    }
    if(i===pick){pick=null;draw();return;}
    if(Math.abs(i-pick)!==1){status.textContent='Choose a neighboring peg.';return;}
    const disk=stacks[pick].at(-1);
    if(stacks[i].at(-1)<disk){status.textContent='A larger disk cannot rest on a smaller one.';return;}
    stacks[i].push(stacks[pick].pop());history.push([pick,i]);pick=null;draw();
  }
  const nodes=names.map((name,i)=>{const n=button('pb-peg',undefined,()=>move(i));row.append(n);return n;});
  board.append(row);
  const status=toolbar(board,[['Undo',()=>{
    if(history.length){const [from,to]=history.pop();stacks[from].push(stacks[to].pop());}pick=null;draw();
  }],['Reset',()=>{stacks.splice(0,3,[3,2,1],[],[]);history.length=0;pick=null;draw();}]]);
  function draw(){
    nodes.forEach((n,i)=>{
      n.replaceChildren(...stacks[i].map(size=>{const disk=element('span','pb-disk');disk.style.width=(size*22+17)+'%';disk.style.background=pale;return disk;}));
      n.setAttribute('aria-pressed',String(pick===i));n.setAttribute('aria-label',names[i]+' peg, '+(stacks[i].length?'disks from bottom to top: '+stacks[i].join(', '):'empty'));
    });
    status.textContent=pick===null?countLabel(history.length,'move'):names[pick]+' peg selected';
  }
  draw();return description('Three pegs','Select a peg, then its neighbor, to move the top disk.');
}
function pole(board) {
  const figure=diagram('Two positions of the same pole. Its upright tip extends two feet above water. The tilted tip reaches the water ten feet away.');
  figure.append(svg('rect',{x:49,y:48,width:262,height:120,fill:pale,opacity:.6}),
    stroke(44,48,316,48,line,1.5),stroke(143,168,143,38,ink,3),stroke(143,168,193,48,accent,3),
    svg('circle',{cx:143,cy:168,r:5,fill:paper,stroke:ink,'stroke-width':2}),stroke(143,180,193,180,line,1.3),
    stroke(143,176,143,184,line,1.3),stroke(193,176,193,184,line,1.3),label(168,198,'10 ft'),label(106,46,'2 ft'),
    stroke(136,38,129,38,line,1.3),stroke(136,48,129,48,line,1.3),stroke(132,38,132,48,line,1.3));
  board.append(figure);return description('Pole positions','Both segments show the same pole at the same hinge.');
}
function square(board) {
  const figure=diagram('Square ABCD, side length 10 centimeters. The four lines run from A to the midpoint of BC, B to the midpoint of CD, C to the midpoint of DA, and D to the midpoint of AB. The enclosed central square is shaded.','0 0 260 220');
  const tl=[45,22],tr=[215,22],br=[215,192],bl=[45,192],corners=[tl,tr,br,bl];
  figure.append(svg('rect',{x:45,y:22,width:170,height:170,fill:paper,stroke:ink,'stroke-width':2}),
    svg('polygon',{points:'113,56 181,90 147,158 79,124',fill:pale}));
  const ends=[[215,107],[130,192],[45,107],[130,22]];
  corners.forEach(([x,y],i)=>{figure.append(stroke(x,y,...ends[i],accent,1.6),svg('circle',{cx:ends[i][0],cy:ends[i][1],r:2.6,fill:accent}));});
  figure.append(label(130,211,'10 cm',13));
  [[33,19,'A'],[227,19,'B'],[227,208,'C'],[33,208,'D']].forEach(([x,y,s])=>figure.append(label(x,y,s)));
  board.append(figure);return description('The inscribed square','Each line joins a corner to the midpoint shown.');
}

function palindrome(board) {
  const word = element('div', 'pb-word');
  word.setAttribute('role', 'group');
  word.setAttribute('aria-label', 'Five letter positions in a palindrome');
  const letters = ['', '', ''];
  let removed = 0;
  const slots = Array.from({ length: 5 }, (_, position) => {
    const pair = Math.min(position, 4 - position);
    const label = element('label', 'pb-slot');
    const input = element('input');
    input.type = 'text';
    input.maxLength = 1;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.placeholder = '·';
    input.setAttribute('aria-label', 'Letter ' + (position + 1)
      + (position === 2 ? ', center' : ', matches letter ' + (5 - position)));
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      letters[pair] = input.value.replace(/[^a-z]/gi, '').toUpperCase();
      drawLetters();
      if (letters[pair] && position < 4 - removed) slots[position + 1].focus();
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Backspace' && !input.value && position > removed) {
        event.preventDefault();
        slots[position - 1].focus();
      }
    });
    const number = element('small', '', String(position + 1));
    number.setAttribute('aria-hidden', 'true');
    label.append(number, input);
    word.append(label);
    return input;
  });
  function drawLetters() {
    slots.forEach((input, position) => {
      const pair = Math.min(position, 4 - position);
      input.disabled = pair < removed;
      input.value = input.disabled ? '' : letters[pair];
    });
  }
  board.append(word);
  const status = toolbar(board, []);
  const remove = button('pb-action', 'Remove pair', () => { removed++; draw(); if (remove.disabled) restore.focus(); });
  const restore = button('pb-action', 'Restore pair', () => { removed--; draw(); if (restore.disabled) remove.focus(); });
  status.parentElement.append(remove, restore);
  function draw() {
    drawLetters();
    remove.disabled = removed === 2;
    restore.disabled = removed === 0;
    status.textContent = removed === 2 ? '1 letter' : (5 - 2 * removed) + ' letters';
  }
  draw();
  return description('Letter pairs', 'Try a letter in any space. Matching positions mirror each other. Remove a pair to see what remains.');
}

function dinnerSeats(board, initial) {
  const names = [...initial];
  const places = ['top', 'upper right', 'lower right', 'bottom', 'lower left', 'upper left'];
  const table = element('div', 'pb-rim');
  table.setAttribute('role', 'group');
  table.setAttribute('aria-label', 'Seats clockwise around the dinner table');
  table.style.background = pale;
  table.style.marginBlock = '1.6rem';
  const guides = svg('svg', {viewBox:'0 0 100 100', width:'100%', height:'100%', 'aria-hidden':'true'});
  let picked = null;
  const seats = names.map((_, i) => {
    const seat = button('pb-tile pb-bead', '', () => {
      if (picked === null) {
        picked = i;
        draw(names[i] + ' selected');
      } else {
        const j = picked;
        picked = null;
        [names[i], names[j]] = [names[j], names[i]];
        draw(i === j ? 'Selection cleared' : names[i] + ' and ' + names[j] + ' swapped');
      }
    });
    const angle = i * Math.PI / 3 - Math.PI / 2;
    const x = 50 + 50 * Math.cos(angle), y = 50 + 50 * Math.sin(angle);
    if (i < 3) guides.append(stroke(x, y, 100 - x, 100 - y, line, 0.65, {'stroke-dasharray':'2 2'}));
    seat.style.left = x + '%';
    seat.style.top = y + '%';
    seat.style.width = 'max(3rem, 26%)';
    return seat;
  });
  table.append(guides, ...seats);
  board.append(table);
  const status = toolbar(board, [['Reset', () => {
    names.splice(0, names.length, ...initial);
    picked = null;
    draw('Seats reset');
  }]]);
  function draw(message) {
    seats.forEach((seat, i) => {
      seat.textContent = names[i];
      seat.setAttribute('aria-label', names[i] + ', ' + places[i] + ', facing ' + names[(i + 3) % 6]);
      seat.setAttribute('aria-pressed', String(i === picked));
    });
    status.textContent = message;
  }
  draw('Choose two to swap');
  return description('Dinner table', 'Choose two names to swap seats. Dotted lines join opposite seats.');
}

function pearlCups(board, groups) {
  const letters = 'ABCDEF';
  const picked = new Set();
  const cups = element('div', 'pb-grid');
  cups.setAttribute('role', 'group');
  cups.setAttribute('aria-label', 'Place up to two pearls under different cups');
  cups.style.gridTemplateColumns = 'repeat(3, 1fr)';
  cups.style.width = 'min(100%, 16rem)';
  const counts = element('div', 'pb-grid');
  counts.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  counts.style.width = 'min(100%, 20rem)';
  counts.setAttribute('role', 'status');
  const readings = groups.map(() => element('p', 'pb-captionline'));
  counts.append(...readings);
  const nodes = Array.from(letters, letter => {
    const cup = button('pb-tile', undefined, () => {
      if (picked.has(letter)) picked.delete(letter);
      else if (picked.size < 2) picked.add(letter);
      else {
        status.textContent = 'Remove a pearl first';
        return;
      }
      draw();
    });
    const shape = svg('svg', {viewBox:'0 0 44 34', width:44, height:34, 'aria-hidden':'true'});
    shape.style.display = 'block';
    shape.style.margin = '.2rem auto';
    shape.append(svg('path', {d:'M5 30 L10 7 Q10.5 4 14 4 H30 Q33.5 4 34 7 L39 30 Z M2 30 H42',
      fill:'none', stroke:'currentColor', 'stroke-width':2, 'stroke-linejoin':'round', 'stroke-linecap':'round'}));
    const pearl = svg('circle', {cx:22, cy:21, r:5, fill:'currentColor'});
    shape.append(pearl);
    cup.append(shape, element('span', '', letter));
    cups.append(cup);
    return {cup, pearl, letter};
  });
  board.append(cups, counts);
  const status = toolbar(board, [['Reset', () => { picked.clear(); draw(); }]]);
  function draw() {
    for (const {cup, pearl, letter} of nodes) {
      const selected = picked.has(letter);
      cup.setAttribute('aria-pressed', String(selected));
      cup.setAttribute('aria-label', 'Cup ' + letter + (selected ? ', with a pearl' : ', empty'));
      cup.setAttribute('aria-disabled', String(picked.size === 2 && !selected));
      pearl.setAttribute('visibility', selected ? 'visible' : 'hidden');
    }
    groups.forEach((group, i) => {
      const count = Array.from(group).filter(letter => picked.has(letter)).length;
      readings[i].textContent = group + ' · ' + countLabel(count, 'pearl');
    });
    status.textContent = picked.size + ' of 2 placed';
  }
  draw();
  return description('Pearl cups', 'Choose two cups to try a pair. Select a cup again to remove its pearl. Each group needs one pearl.');
}

function stationClock(board) {
  const bars = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const segments = [[3,2,17,2],[19,4,19,18],[19,22,19,36],[3,38,17,38],
    [1,22,1,36],[1,4,1,18],[3,20,17,20]];
  const face = diagram('Four-digit clock', '0 0 132 52');
  face.style.maxWidth = '19rem';
  const digits = [5,35,77,107].map(x => segments.map(([a,b,c,d]) => {
    const bar = stroke(x+a,b+6,x+c,d+6,accent,3);
    face.append(bar);
    return bar;
  }));
  for (const cy of [18,34]) face.append(svg('circle',{cx:66,cy,r:1.8,fill:ink}));
  board.append(face);
  let minutes = 12 * 60;
  const status = toolbar(board, [
    ['−1 h', () => setTime(minutes-60)], ['−1 min', () => setTime(minutes-1)],
    ['+1 min', () => setTime(minutes+1)], ['+1 h', () => setTime(minutes+60)],
  ]);
  function setTime(value) {
    minutes = (value + 1440) % 1440;
    const time = [Math.floor(minutes / 60),minutes % 60].map(v=>String(v).padStart(2,'0'));
    const label = time.join(':');
    const active = Array.from(time.join(''), d=>bars[Number(d)]);
    digits.forEach((digit,i) => digit.forEach((bar,j) => {
      bar.setAttribute('opacity',active[i].includes('abcdefg'[j])?'1':'0.08');
    }));
    face.setAttribute('aria-label',label);
    status.textContent = label + ' · ' + active.join('').length + ' bars';
  }
  setTime(minutes);
  return description('Clock','Step forward or back to compare the number of lit bars.');
}

function rooftops(board, rows) {
  const grid = element('div','pb-grid pb-letters');
  const chosen = new Set();
  const cells = Array.from(rows.join(''), (value,i) => {
    const r = Math.floor(i / 4), c = i % 4;
    const cell = button('pb-tile',value,() => {
      if (!chosen.delete(i)) {
        for (const k of chosen) if (Math.floor(k / 4) === r || k % 4 === c) chosen.delete(k);
        chosen.add(i);
      }
      draw();
    });
    cell.setAttribute('aria-label','Row '+(r+1)+', column '+(c+1)+', '+countLabel(Number(value),'nest'));
    grid.append(cell);
    return cell;
  });
  board.append(grid);
  const status = toolbar(board,[['Reset',() => { chosen.clear(); draw(); }]]);
  function draw() {
    cells.forEach((cell,i)=>cell.setAttribute('aria-pressed',String(chosen.has(i))));
    const total = [...chosen].reduce((sum,i)=>sum + Number(cells[i].textContent),0);
    status.textContent = countLabel(chosen.size,'roof')+' · '+countLabel(total,'nest');
  }
  draw();
  return description('Rooftops','Pick a roof. A new choice replaces any pick in its row or column.');
}

function flipPanels(board, [front, back, ...other]) {
  const row = element('div','pb-digits');
  const flipped = new Set();
  const keys = Array.from(front,(letter,i) => {
    const key = button('pb-tile',letter,() => {
      if (!flipped.delete(i)) flipped.add(i);
      draw();
    });
    row.append(key);
    return key;
  });
  const counts = element('div','pb-grid');
  counts.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
  counts.style.width='min(100%,18rem)';
  board.append(row,counts);
  const status = toolbar(board,[['Reset',() => { flipped.clear(); draw(); }]]);
  function draw() {
    let word = '';
    keys.forEach((key,i) => {
      const letter = flipped.has(i) ? back[i] : front[i];
      key.textContent = letter;
      key.setAttribute('aria-label','Panel '+(i+1)+', '+letter);
      key.setAttribute('aria-pressed',String(flipped.has(i)));
      word += letter;
    });
    const results = [front,...other].map(target => {
      const n = Array.from(target).filter((letter,i)=>word[i]===letter).length;
      return target+' · '+n;
    });
    counts.replaceChildren(...results.map(text=>element('p','pb-captionline',text)));
    status.textContent = word;
    status.setAttribute('aria-label',word+', matching positions '+results.join(', '));
  }
  draw();
  return description('Flip sign','Flip a panel to compare the sign with each word. Only exact positions count.');
}

function wordRows(board, words) {
  const grid = element('div','pb-grid pb-letters');
  grid.style.width='min(100%,13rem)';
  const squares = Array.from({length:16},(_,i) => {
    const cell = element('span','pb-tile');
    cell.style.fontSize='1.2rem';
    cell.style.lineHeight='2rem';
    if (i%4 + Math.floor(i/4) === 3) cell.style.background = pale;
    grid.append(cell);
    return cell;
  });
  const rows = [];
  const bank = element('div','pb-grid');
  bank.style.gridTemplateColumns='repeat(auto-fit,minmax(4rem,1fr))';
  bank.style.width='min(100%,20rem)';
  const keys = words.map(word => {
    const key = button('pb-tile',word,() => {
      const index = rows.indexOf(word);
      if (index >= 0) rows.splice(index,1);
      else if (rows.length < 4) rows.push(word);
      draw();
    });
    key.style.fontSize='.9rem';
    bank.append(key);
    return key;
  });
  board.append(grid,bank);
  const status = toolbar(board,[['Reset',() => { rows.length=0; draw(); }]]);
  function draw() {
    squares.forEach((cell,i)=>{ cell.textContent = rows[Math.floor(i/4)]?.[i%4] ?? ''; });
    keys.forEach((key,i)=>{
      const selected = rows.includes(words[i]);
      key.setAttribute('aria-pressed',String(selected));
      key.setAttribute('aria-disabled',String(!selected && rows.length===4));
    });
    status.textContent = rows.length ? rows.join(' · ') : 'Choose the first row';
  }
  draw();
  return description('Word square','Choose the rows in order. Select a word again to remove it. The shaded cells mark the diagonal.');
}

function plaza(board) {
  const grid = element('div','pb-grid');
  grid.style.gridTemplateColumns='repeat(5,minmax(0,1fr))';
  grid.style.width='min(100%,17rem)';
  grid.style.gap='.3rem';
  const path = [0];
  const tiles = Array.from({length:25},(_,i) => {
    const tile = button('pb-tile','',() => {
      const here = path.at(-1);
      if (i === here && path.length>1) path.pop();
      else if (here === 24) { status.textContent='At the finish. Undo to change the path.'; return; }
      else if (path.includes(i)) { status.textContent='Already visited'; return; }
      else if (Math.abs(i%5 - here%5) + Math.abs(Math.floor(i/5) - Math.floor(here/5)) === 1) path.push(i);
      else { status.textContent='Choose a tile that shares an edge.'; return; }
      draw();
    });
    if (i === 12) {
      tile.disabled=true;
      tile.textContent='×';
      tile.setAttribute('aria-label','Fountain');
      tile.style.background=pale;
    }
    tile.style.padding='0';
    grid.append(tile);
    return tile;
  });
  board.append(grid);
  const status = toolbar(board,[
    ['Undo',()=>{ if (path.length>1) path.pop(); draw(); }],
    ['Reset',()=>{ path.length=1; draw(); }],
  ]);
  function draw() {
    tiles.forEach((tile,i)=>{
      if (i===12) return;
      const index = path.indexOf(i);
      const name = i===0?'Start':i===24?'Finish':'Row '+(Math.floor(i/5)+1)+', column '+(i%5+1);
      tile.textContent = i===0?'S':i===24?'F':index>0?String(index+1):'';
      tile.setAttribute('aria-pressed',String(index>=0));
      tile.setAttribute('aria-label',name+(index>=0?', visit '+(index+1):''));
      tile.style.outlineOffset='-4px';
      tile.style.boxShadow = i===path.at(-1)?'inset 0 0 0 3px white, 0 0 0 2px var(--accent)':'';
    });
    status.textContent = (path.at(-1)===24?'Finished · ':'') + countLabel(path.length,'tile');
  }
  draw();
  return description('Plaza','Start at S and trace a path to F. The fountain is marked ×. Choose the last tile again to undo.');
}

const workspaces = {
  digits: (board, tiles) => swapping(board,tiles,2,'Digit tiles','Choose two tiles to swap. The gap separates the two numbers. Neither can start with zero.'),
  dinner: dinnerSeats,
  pearls: pearlCups,
  clock: stationClock,
  roofs: rooftops,
  panels: flipPanels,
  words: wordRows,
  plaza,
};

const builders={
  '2026-06-14':pads,'2026-06-22':bulbs,'2026-06-23':hats,'2026-09-28':routes,
  '2026-11-22':switchboard,'2026-11-23':ladder,
  '2026-11-25':board=>swapping(board,['Ada','Ben','Cleo','Dex','Eve'],-1,'Running order','Swap two names to arrange the five solos from first to last.'),
  '2026-11-26':beads,'2026-11-28':counter,
  '2026-11-30':board=>swapping(board,['1','2','3','4','5'],3,'Digit tiles','Build a three-digit number on the left and a two-digit number on the right.'),
  '2026-12-02':palindrome,'2026-12-11':pegs,'2026-12-14':pole,'2026-12-18':silhouettes,'2026-12-29':square
};
export function renderPuzzleBoard(container,puzzle) {
  const spec = puzzle.board;
  const build = spec && Object.hasOwn(workspaces,spec.kind) ? workspaces[spec.kind] : builders[puzzle.date];
  if(!build)return null;
  if(!document.getElementById('puddle-board-styles')){
    const styles=element('style','',style);
    styles.id='puddle-board-styles';document.head.append(styles);
  }
  const board=element('div','pb-board');
  const metadata=build(board,spec?.items);
  container.replaceChildren(board);
  return metadata;
}
