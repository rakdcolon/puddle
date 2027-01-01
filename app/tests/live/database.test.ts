import { beforeAll, afterAll, expect, test } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { assertTestEnvironment } from '@/lib/environment.mjs'
import { puzzle } from '../fixtures/puzzle'
let service: SupabaseClient, anon: SupabaseClient
const clientId=randomUUID()
let puzzleId:string
beforeAll(async()=>{
  assertTestEnvironment()
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Service key required for nonproduction live tests')
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL!
  service=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false}})
  anon=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{auth:{persistSession:false}})
  const {data,error}=await service.from('puzzles').select('id').is('deleted_at',null).limit(1).single()
  expect(error).toBeNull();puzzleId=data!.id
})
afterAll(async()=>{
  if(service && puzzleId) {
    const {error}=await service.from('anon_solves').delete().eq('client_id',clientId).eq('puzzle_id',puzzleId)
    expect(error).toBeNull()
  }
})
test('real PostgREST upserts are idempotent and anon RLS hides solve rows',async()=>{
  const row={client_id:clientId,puzzle_id:puzzleId,status:'solved',attempts:1,hints_used:0}
  for(let i=0;i<2;i++) expect((await service.from('anon_solves').upsert(row,{onConflict:'client_id,puzzle_id'})).error).toBeNull()
  const persisted=await service.from('anon_solves').select('*').eq('client_id',clientId)
  expect(persisted.error).toBeNull();expect(persisted.data).toHaveLength(1)
  const hidden=await anon.from('anon_solves').select('*').eq('client_id',clientId)
  expect(hidden.error).toBeNull();expect(hidden.data).toEqual([])
})
test('anon cannot bypass the submissions API or write puzzle content',async()=>{
  expect((await anon.from('submissions').insert({submitter_email:'test@example.invalid',submitter_name:'CI',payload:{}})).error).not.toBeNull()
  const update=await anon.from('puzzles').update({title:'Forbidden'}).eq('id',puzzleId).select('id')
  expect(update.data ?? []).toEqual([])
})

test('importing a published correction twice preserves the puzzle and both solve histories', async ({ skip, onTestFinished }) => {
  if (assertTestEnvironment() !== 'dev') skip('Only import fixtures into disposable local Supabase')

  // Insert first so a date collision fails without overwriting an existing edition.
  // Real puzzle files omit the database ID. Including it could mask a broken upsert.
  const { id: _id, ...original } = puzzle
  const { data: inserted } = await service.from('puzzles').insert(original).select('id').single().throwOnError()
  onTestFinished(async () => {
    await service.from('puzzles').delete().eq('id', inserted.id).throwOnError()
  })

  const userId = randomUUID()
  await service.from('users').insert({
    id: userId, display_name: 'Import test', email: `${userId}@example.invalid`,
  }).throwOnError()
  onTestFinished(async () => {
    // Deleting the test user also removes their signed-in solve.
    await service.from('users').delete().eq('id', userId).throwOnError()
  })
  const solve = { puzzle_id: inserted.id, status: 'solved', attempts: 2, hints_used: 1, elapsed_seconds: 42 }
  const { data: signedIn } = await service.from('solves')
    .insert({ ...solve, user_id: userId }).select().single().throwOnError()
  const { data: guest } = await service.from('anon_solves')
    .insert({ ...solve, client_id: clientId }).select().single().throwOnError()
  onTestFinished(async () => {
    await service.from('anon_solves').delete().eq('client_id', clientId).eq('puzzle_id', inserted.id).throwOnError()
  })

  const prompt = ['Two frogs join three others. How many frogs are there in all?']
  const file = join(tmpdir(), `puddle-${randomUUID()}.json`)
  await writeFile(file, JSON.stringify({ ...original, prompt }), { flag: 'wx' })
  onTestFinished(() => unlink(file))

  for (let run = 0; run < 2; run++) {
    await promisify(execFile)(process.execPath, ['scripts/import-puzzle.mjs', file])
    const { data } = await service.from('puzzles')
      .select('id,prompt,deleted_at,solves(*),anon_solves(*)').eq('date_active', original.date_active).throwOnError()
    expect(data).toEqual([{ id: inserted.id, prompt, deleted_at: null, solves: [signedIn], anon_solves: [guest] }])
  }
})
