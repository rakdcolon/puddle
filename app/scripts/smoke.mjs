// Read-only release smoke; never submits answers, runs cron or seeds a database.
const target=process.env.SMOKE_URL;
if(!target) throw new Error('SMOKE_URL is required');
const base=new URL(target);
if(base.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(base.hostname)) throw new Error('HTTPS required');
for(const path of ['/','/api/health','/api/puzzle/today']) {
  const res=await fetch(new URL(path,base),{redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  if(path==='/api/health') {
    const data=await res.json();
    if(data.status!=='ok' || data.environment!==process.env.SMOKE_ENV) throw new Error('Unexpected environment or unhealthy database');
  }
  if(path==='/api/puzzle/today') {
    const data=await res.json();
    if(!data.puzzle?.id || Object.hasOwn(data.puzzle,'answer')) throw new Error('Invalid public puzzle contract');
  }
  console.log(`PASS ${path}`);
}

const get = path => fetch(new URL(path, base), { redirect: 'error', signal: AbortSignal.timeout(15000) });
const calendarResponse = await get('/api/editions');
if (!calendarResponse.ok) throw new Error(`Edition calendar: HTTP ${calendarResponse.status}`);
const { today, editions, firstMissingDate } = await calendarResponse.json();
if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || !editions?.length || editions.some(issue => issue.date > today)) {
  throw new Error('Invalid or premature edition in calendar');
}
const day = date => Date.parse(date + 'T00:00:00Z');
if (!/^\d{4}-\d{2}-\d{2}$/.test(firstMissingDate) || !(day(firstMissingDate) > day(today)) ||
    new Date(day(firstMissingDate)).toISOString().slice(0, 10) !== firstMissingDate || editions[0].date !== today) {
  throw new Error('Missing daily edition or invalid coverage report');
}
console.log('PASS daily coverage. First uncovered date is ' + firstMissingDate);
const current = await get('/api/editions/' + editions[0].date);
if (!current.ok) throw new Error(`Current edition: HTTP ${current.status}`);
const puzzle = await current.json();
if (puzzle.title !== editions[0].title || !puzzle.prompt?.length || puzzle.serverChecked !== true ||
    ['answer', 'answerDisplay', 'aliases', 'solution'].some(key => Object.hasOwn(puzzle, key))) {
  throw new Error('Invalid public edition');
}
const tomorrow = new Date(today + 'T12:00:00Z');
tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
const future = await get('/api/editions/' + tomorrow.toISOString().slice(0, 10));
if (future.status !== 404) throw new Error('An unpublished date should return 404');
console.log('PASS edition calendar, current clues and unpublished date');
