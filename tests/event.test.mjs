import { existsSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  event,
  passes,
  display,
  bookable,
  calendar,
  sections,
  districts,
  questions,
} from '../src/config/event.ts'
test('pending values keep their type and render consistently', () => {
  assert.equal(display(null), 'Unconfirmed')
  assert.equal(display(undefined), 'Unconfirmed')
  assert.equal(display(0), 0)
})
test('initial content holds no provisional event data', () => {
  for (const key of [
    'date',
    'domain',
    'maps',
    'start',
    'close',
    'capacity',
    'agenda',
    'partners',
    'speakers',
    'support',
    'officialTitle',
    'officialChapter',
    'approvedTagline',
  ])
    assert.equal(event[key], null)
  for (const group of [
    event.venue,
    event.cfp,
    event.booking,
    event.partnership,
    event.challenge,
    event.social,
  ])
    assert.ok(Object.values(group).every((v) => v === null))
  assert.ok(questions.every((q) => q.answer === null))
  assert.ok(passes.every((p) => p.price === null && !bookable(p)))
})
test('free pass needs a real provider and valid phase', () => {
  const pass = { ...passes[0], price: 0, status: 'open' }
  const config = { provider: 'konfhub', url: 'https://example.org', endpoint: null }
  assert.equal(bookable(pass), false)
  assert.equal(bookable(pass, config), true)
  assert.equal(bookable({ ...pass, closes: '2000-01-01' }, config), false)
  assert.equal(bookable({ ...pass, opens: '2100-01-01' }, config), false)
  assert.equal(bookable({ ...pass, status: null }, config), false)
  assert.equal(bookable({ ...pass, price: null }, config), false)
})
test('calendar converts offsets and escapes session titles', () => {
  const file = calendar([
    { start: '2030-04-01T06:30:00+05:30', end: '2030-04-01T07:00:00+05:30', title: 'A,B' },
  ])
  assert.ok(file.includes('DTSTART:20300401T010000Z'))
  assert.ok(file.includes('SUMMARY:A\\,B'))
})
test('district routes exist and route ids are unique', () => {
  assert.equal(new Set(sections).size, sections.length)
  for (const d of districts) assert.ok(sections.includes(d.id))
})

test('SCD 2026 has six distinct photos with real thumbnails and no unverified claims', () => {
  assert.equal(event.memories.length, 6)
  assert.equal(new Set(event.memories.map((p) => p.src)).size, 6)
  for (const photo of event.memories) {
    assert.ok(existsSync('public' + photo.src))
    assert.ok(existsSync('public' + photo.thumb))
    assert.ok(photo.title && photo.caption)
    assert.equal(photo.date, null)
    assert.equal(photo.stat, null)
  }
})
