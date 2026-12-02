import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { createClient } from '@supabase/supabase-js'
import { assertTestEnvironment } from '../../src/lib/environment.mjs'
assertTestEnvironment()
if(!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Nonproduction service key required')
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false}})
test.beforeEach(async({request})=>{
  const response=await request.get('/api/health')
  expect(response.ok()).toBe(true)
  expect((await response.json()).environment).toBe(process.env.PUDDLE_ENV || 'dev')
})
test('classic visitor uses a hint, solves, and persists one anonymous solve',async({page,request})=>{
  const response=await request.get('/api/puzzle/today');expect(response.ok()).toBe(true)
  const {puzzle}=await response.json()
  expect(puzzle).not.toHaveProperty('answer');expect(puzzle).not.toHaveProperty('solution_lede')
  const {data:answer,error}=await db.from('puzzles').select('answer,input_type,input_config').eq('id',puzzle.id).single()
  expect(error).toBeNull()
  await page.goto('/classic');await page.getByRole('link',{name:/Begin today's puzzle/}).click()
  await expect(page.getByRole('heading',{name:puzzle.title,exact:true})).toBeVisible()
  await expect(page.getByText(`Vol. ${String(puzzle.vol).padStart(2,'0')} · No. ${puzzle.issue_no}`,{exact:true})).toBeVisible()
  await page.getByRole('button',{name:/Hint 0\//}).click()
  await expect(page.getByText(puzzle.hints[0])).toBeVisible()
  if(answer!.input_type==='choice') {
    const options=answer!.input_config.options as string[]
    const option=options.find(v=>v.trim().toLowerCase()===answer!.answer)!
    await page.getByRole('button').filter({hasText:option}).click()
  } else await page.getByRole('textbox',{name:'Your answer'}).fill(answer!.answer)
  try {
    await page.getByRole('button',{name:'Check answer'}).click()
    await expect(page.getByRole('button',{name:'✓ Done'})).toBeDisabled()
    const clientId=await page.evaluate(()=>localStorage.getItem('puddle.cid'))
    expect(clientId).toBeTruthy()
    await expect.poll(async()=>{
      const {data}=await db.from('anon_solves').select('status,hints_used').eq('client_id',clientId!).eq('puzzle_id',puzzle.id)
      return data
    }).toEqual([{status:'solved',hints_used:1}])
  } finally {
    const clientId=await page.evaluate(()=>localStorage.getItem('puddle.cid'))
    if(clientId) expect((await db.from('anon_solves').delete().eq('client_id',clientId).eq('puzzle_id',puzzle.id)).error).toBeNull()
  }
})
test('protected pages and admin APIs reject anonymous visitors',async({page,request})=>{
  await page.goto('/settings');await expect(page).toHaveURL(/\/sign-in\?returnTo=/)
  expect((await request.post('/api/admin/puzzles',{data:{title:'Unauthorized'}})).status()).toBe(403)
  expect((await request.get('/api/cron/sync-puzzles')).status()).toBe(404)
})
test('puzzle has no serious accessibility violations or horizontal overflow',async({page})=>{
  await page.goto('/classic/puzzle')
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
  expect(results.violations.filter(v=>['critical','serious'].includes(v.impact ?? ''))).toEqual([])
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('daily player can use a hint, check an answer, and reopen a solved edition from the archive', async ({ page, request }) => {
  const calendar = await (await request.get('/api/editions')).json()
  const latest = calendar.editions[0]
  const url = '/api/editions/' + latest.date
  const edition = await (await request.get(url)).json()
  const solution = await (await request.post(url, { data: { reveal: true } })).json()

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: latest.title, exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Get a hint' }).click()
  await expect(page.getByText(edition.hints[0], { exact: true })).toBeVisible()
  const field = page.getByRole('textbox', { name: edition.inputLabel, exact: true })
  const check = page.getByRole('button', { name: 'Check answer' })
  if (edition.choices) {
    const otherChoice = edition.choices.find((choice: string) => choice !== solution.answer)
    await page.getByRole('radio', { name: otherChoice, exact: true }).check()
  } else {
    await field.fill('incorrect answer for this test')
  }
  await check.click()
  await expect(page.getByText('That answer doesn’t fit. Try again.')).toBeVisible()
  if (edition.choices) {
    await page.getByRole('radio', { name: solution.answer, exact: true }).check()
  } else {
    await field.fill(solution.answer)
  }
  await check.click()
  const solved = page.getByRole('heading', { name: 'Solved', exact: true })
  await expect(solved).toBeVisible()
  await expect(page.getByText(solution.solution[0], { exact: true })).toBeVisible()
  await page.reload()
  await expect(solved).toBeVisible()

  await page.getByRole('link', { name: 'Archive', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Puzzle archive' })).toBeVisible()
  await page.getByRole('searchbox', { name: 'Search puzzles' }).fill(latest.title)
  await page.getByRole('combobox', { name: 'Filter by progress' }).selectOption('solved')
  await expect(page.getByText('1 edition', { exact: true })).toBeVisible()
  await page.getByRole('link').filter({ has: page.getByRole('heading', { name: latest.title, exact: true }) }).click()
  await expect(solved).toBeVisible()
})

test('daily puzzle and archive have no serious accessibility violations or horizontal overflow', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeVisible()
  for (const view of ['daily', 'archive']) {
    if (view === 'archive') {
      await page.getByRole('link', { name: 'Archive', exact: true }).click()
      await expect(page.getByRole('searchbox', { name: 'Search puzzles' })).toBeVisible()
    }
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations.filter(v => ['critical', 'serious'].includes(v.impact ?? '')), view).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), view).toBe(true)
  }
})
