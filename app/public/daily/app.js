import {renderSolve, getProgress} from './solve.js';
import {renderPuzzleBoard} from './boards.js';
import {renderBridge} from './bridge.js';

const main = document.getElementById('main');
const states = {unplayed:'Unplayed','in-progress':'In progress',solved:'Solved',revealed:'Revealed'};
const levels = ['','Easy','Gentle','Medium','Tricky','Hard'];
const localNotes = new Map();
const opening = JSON.parse(document.getElementById('initial-editions').textContent);
let calendar = opening.calendar;
let generation = 0;
let pageKey = '';
const cache = new Map();
if (opening.edition) cache.set(opening.edition.date, opening.edition);

function node(tag, className, text) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text != null) result.textContent = text;
  return result;
}
// Arrow and close icons from Tabler Icons (MIT, tabler-license.txt).
const drawings = {
  arrow:'<path d="M5 12l14 0" /><path d="M13 18l6 -6" /><path d="M13 6l6 6" />',
  close:'<path d="M18 6l-12 12" /><path d="M6 6l12 12" />',
  pencil:'<path d="m15 4 5 5M4 16l12-12a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1z"/>',
  expand:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  chevron:'<path d="m8 10 4 4 4-4"/>'
};
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('fill','none'); svg.setAttribute('stroke','currentColor');
  svg.setAttribute('stroke-width','1.65'); svg.setAttribute('stroke-linecap','round'); svg.setAttribute('stroke-linejoin','round');
  svg.setAttribute('aria-hidden','true'); svg.setAttribute('class','icon'); svg.innerHTML=drawings[name]; return svg;
}
function button(className,label,onClick) {
  const el=node('button',className,label);el.type='button';el.addEventListener('click',onClick);return el;
}
function link(label, fragment, className) {
  const anchor = node('a', className, label);
  anchor.href = '/';
  anchor.hash = fragment;
  return anchor;
}
function dateLabel(iso,options) {
  return new Date(iso+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',...options});
}
function editionNo(date) {
  return (Date.parse(date+'T00:00:00Z')-Date.UTC(Number(date.slice(0,4)),0,1))/86400000+1;
}
function readNote(date) {
  if (localNotes.has(date)) return localNotes.get(date);
  try {return localStorage.getItem('puddle.note.v1.'+date)??'';}
  catch {return '';}
}
function workspace(p) {
  const frame=node('section','workspace');
  frame.setAttribute('aria-label','Puzzle workspace');
  const bar=node('div','workspace-bar'), tabs=node('div','workspace-tabs');
  const body=node('div','workspace-body'), canvas=node('div','board-content');
  const view=p.date==='2026-11-21'?renderBridge(canvas):renderPuzzleBoard(canvas,p);
  const notes=node('textarea','notes');
  notes.setAttribute('aria-label','Private scratchpad for '+p.title);
  notes.placeholder='Work through the puzzle here…';notes.value=readNote(p.date);
  notes.addEventListener('input',()=>{
    localNotes.set(p.date,notes.value);
    try{localStorage.setItem('puddle.note.v1.'+p.date,notes.value);}catch{}
  });
  const caption=node('p','workspace-caption');
  const savedNoteCaption='Your notes are saved in this browser.';
  const zoom=button('icon-button expand','',openExpanded);
  zoom.setAttribute('aria-label','Expand workspace');zoom.title='Expand workspace';zoom.append(icon('expand'));
  if (!view) {
    const disclosure=node('details','scratchpad');
    disclosure.open=Boolean(notes.value);
    const toggle=node('summary','scratchpad-toggle');
    toggle.append(icon('pencil'),document.createTextNode('Scratchpad'),icon('chevron'));
    caption.textContent=savedNoteCaption;
    bar.append(caption,zoom);body.append(notes);frame.append(bar,body);
    disclosure.append(toggle,frame);
    return disclosure;
  }
  const boardTab=button('workspace-tab',view.title,()=>select('board'));
  const notesTab=button('workspace-tab','Notes',()=>select('notes'));
  tabs.append(boardTab,notesTab);
  bar.append(tabs,zoom);body.append(canvas,notes);frame.append(bar,body,caption);
  function select(which) {
    const writing=which==='notes';
    canvas.hidden=writing;notes.hidden=!writing;
    boardTab.setAttribute('aria-pressed',String(!writing));
    notesTab.setAttribute('aria-pressed',String(writing));
    caption.textContent=writing?savedNoteCaption:view.caption;
  }
  function openExpanded(){
    const placeholder=document.createComment('workspace'),dlg=node('dialog','expanded-workspace');
    frame.before(placeholder);
    const close=button('icon-button close-expanded','',()=>dlg.close());close.append(icon('close'));close.setAttribute('aria-label','Close expanded workspace');
    dlg.setAttribute('aria-label','Expanded puzzle workspace');dlg.append(frame);bar.append(close);zoom.hidden=true;
    document.body.append(dlg);dlg.showModal();close.focus();
    dlg.addEventListener('close',()=>{placeholder.replaceWith(frame);close.remove();zoom.hidden=false;dlg.remove();zoom.focus();},{once:true});
    dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
  }
  select('board');return frame;
}
function card(p) {
  const a=link('','puzzle/'+p.date,'archive-card');
  const date=node('time','card-date',dateLabel(p.date,{month:'short',day:'numeric'}));
  date.dateTime=p.date;
  const title=node('h3','card-title',p.title);
  const status=getProgress(p.date).status;
  const meta=node('div','card-meta');
  meta.append(node('span','',p.genre));
  if(status!=='unplayed')meta.append(node('span','status-label',states[status]));
  a.append(date,title,meta);return a;
}
function archiveEditions() {
  // Count calendar dates from Puddle's New York day, even across DST changes.
  const start = new Date(calendar.today+'T00:00:00Z');
  start.setUTCDate(start.getUTCDate()-2);
  const first = start.toISOString().slice(0,10);
  return calendar.editions.filter(p=>p.date>=first&&p.date<=calendar.today);
}
function archivePreview(date) {
  const section=node('section','archive-preview'),bar=node('div','section-heading');
  const h=node('h2','','From the archive');
  const browse=link('View archive','archive','archive-link');
  browse.append(icon('arrow'));bar.append(h,browse);
  const list=node('div','card-grid');
  for(const p of archiveEditions()){
    if(p.date<date)list.append(card(p));
  }
  section.append(bar,list);return list.childElementCount?section:null;
}
function headerArt(){
  const art=node('span','header-art');
  art.setAttribute('aria-hidden','true');
  return art;
}
function renderPuzzle(p,isDaily) {
  const section=node('article','daily');
  const layout=node('div','edition-layout');
  const header=node('header','edition-header');
  const meta=node('div','dateline');
  const date=node('time','edition-date');date.dateTime=p.date;
  date.textContent=dateLabel(p.date,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const issue=node('span','issue-number','Vol. '+p.date.slice(2,4)+' · No. '+editionNo(p.date));
  meta.append(date,issue);
  if(isDaily&&p.date!==calendar.today)meta.prepend(node('span','', 'Latest puzzle'));
  const heading=node('h1','puzzle-title',p.title);
  const tags=node('div','puzzle-meta');
  const state=node('span','solve-status');
  const paintStatus=()=>{const s=getProgress(p.date).status;state.textContent=s==='solved'||s==='revealed'?states[s]:'';state.hidden=!state.textContent;};
  const level=node('span','',levels[p.difficulty]);
  level.title='Difficulty '+p.difficulty+' of 5';
  paintStatus();tags.append(node('span','',p.genre),level,state);
  header.append(headerArt(),meta,heading,tags);
  const prompt=node('div','prompt');
  p.prompt.forEach((line,i)=>prompt.append(node('p',p.prompt.length>1&&i===p.prompt.length-1?'question-last':'',line)));
  const controls=node('div','solve-host');renderSolve(controls,p,paintStatus);
  const work=workspace(p);
  layout.append(header,prompt);
  if(work.tagName==='DETAILS'){
    layout.classList.add('text-edition');
    layout.append(controls,work);
  }else{
    layout.classList.add('board-edition');
    layout.append(work,controls);
  }
  section.append(layout);
  const preview=archivePreview(p.date);if(preview)section.append(preview);
  if(!isDaily&&!preview)section.append(link('Browse the archive','archive','archive-link back-archive'));
  main.replaceChildren(section);document.title=p.title+' · Puddle';
}
function renderArchive() {
  const section=node('section','archive-page');
  const header=node('header','archive-header');
  header.append(headerArt(),node('h1','puzzle-title','Puzzle archive'));
  section.append(header);
  const editions=archiveEditions();
  const filters=node('div','filters');
  const searchWrap=node('label','search-field'),search=node('input');
  search.type='search';search.placeholder='Search puzzles';search.setAttribute('aria-label','Search puzzles');searchWrap.append(icon('search'),search);
  const select=node('select','genre-filter');select.setAttribute('aria-label','Filter by genre');
  for(const g of ['All genres','Logic','Deduction','Numbers','Sequences','Lateral','Wordplay']){const opt=node('option','',g);opt.value=g==='All genres'?'':g;select.append(opt);}
  const status=node('select','genre-filter');status.setAttribute('aria-label','Filter by progress');
  for(const [v,l] of [['','All progress'],...Object.entries(states)]){const opt=node('option','',l);opt.value=v;status.append(opt);}
  filters.append(searchWrap,select,status);
  const summary=node('p','results-count','Last 3 days · ');
  const count=node('span');count.setAttribute('aria-live','polite');summary.append(count);
  const results=node('div','archive-results');
  section.append(filters,summary,results);main.replaceChildren(section);
  function update(){
    const query=search.value.trim().toLowerCase();const filtered=editions.filter(p=>
      (!select.value||p.genre===select.value)&&(!status.value||getProgress(p.date).status===status.value)&&
      (!query||[p.title,p.genre,p.date,dateLabel(p.date,{month:'long',day:'numeric',year:'numeric'})].join(' ').toLowerCase().includes(query)));
    count.textContent=filtered.length+' '+(filtered.length===1?'edition':'editions');
    results.replaceChildren();let group,month='';
    for(const p of filtered){
      if(p.date.slice(0,7)!==month){month=p.date.slice(0,7);group=node('div','card-grid');results.append(node('h2','month-title',dateLabel(p.date,{month:'long',year:'numeric'})),group);}
      group.append(card(p));
    }
    if(!editions.length)results.append(node('p','empty','No puzzles were published in the last three days.'));
    else if(!filtered.length)results.append(node('p','empty','No puzzles match those filters.'),button('secondary-button','Clear filters',()=>{search.value='';select.value='';status.value='';update();}));
  }
  search.addEventListener('input',update);select.addEventListener('change',update);status.addEventListener('change',update);
  update();document.title='Puzzle archive · Puddle';
}
async function request(path) {
  const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw new Error('Unable to open edition');return response.json();
}
async function route() {
  const run=++generation,initial=!pageKey;
  const hash=location.hash.slice(1)||'daily';
  const type=hash==='archive'?'archive':hash.startsWith('puzzle/')?'puzzle':'daily';
  if(!initial&&pageKey!==hash)window.scrollTo(0,0);
  pageKey=hash;main.setAttribute('aria-busy','true');
  document.querySelectorAll('[data-nav]').forEach(a=>{
    if(a.dataset.nav===(type==='daily'?'daily':'archive'))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  try{
    if(!calendar)calendar=await request('/api/editions');
    if(run!==generation)return;
    if(type==='archive')renderArchive();
    else{
      const date=type==='puzzle'?hash.slice(7):calendar.editions[0]?.date;
      if(!calendar.editions.some(p=>p.date===date)){
        main.replaceChildren(node('h1','puzzle-title','Edition unavailable'),node('p','','This puzzle hasn’t been published here.'),link('Open the archive','archive','archive-link'));
      }else{
        if(!cache.has(date))cache.set(date,await request('/api/editions/'+date));
        if(run!==generation)return;renderPuzzle(cache.get(date),type==='daily');
      }
    }
  }catch{
    if(run===generation)main.replaceChildren(node('h1','puzzle-title','Couldn’t open Puddle'),node('p','','Check your connection and try again.'),button('primary-button','Try again',()=>{calendar=null;route();}));
  }finally{if(run===generation)main.setAttribute('aria-busy','false');}
}
const help=document.getElementById('help-dialog');
document.getElementById('how').addEventListener('click',()=>help.showModal());
help.querySelectorAll('.close-dialog').forEach(b=>b.addEventListener('click',()=>help.close()));
help.addEventListener('click',e=>{if(e.target===help)help.close();});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();});
window.addEventListener('hashchange',route);
const eastern=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
async function checkDate(){
  if(document.hidden||!calendar)return;
  const parts=Object.fromEntries(eastern.formatToParts(new Date()).map(x=>[x.type,x.value]));
  const day=parts.year+'-'+parts.month+'-'+parts.day;
  if(day!==calendar.today){try{const next=await request('/api/editions');if(next.today!==calendar.today){calendar=next;route();}}catch{}}
}
setInterval(checkDate,20000);document.addEventListener('visibilitychange',checkDate);
route();
