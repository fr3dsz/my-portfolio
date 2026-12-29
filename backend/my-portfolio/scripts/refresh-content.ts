// Brings the live content up to date with site-content.ts. A dry run unless --apply is given.
//
//   npx sanity exec scripts/refresh-content.ts
//   npx sanity exec scripts/refresh-content.ts --with-user-token -- --apply
import {createHash} from 'node:crypto'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {getCliClient} from 'sanity/cli'
import {
  bedazzledProject,
  bio,
  hero,
  idrisProject,
  projectsNav,
  role,
  workSection,
} from './site-content'

type Fields = Record<string, unknown>
type Doc = Fields & {_id: string; _rev: string}
type Item = Fields & {_key: string; _type: string}
type Ref = {_key: string; _type: string; _ref: string}
type Photo = {alt?: string; asset?: {_ref?: string}}
type Tag = {_id: string; name: string}
type Change = {field: string; old: unknown; new: unknown}
type Plan = {doc: Doc; set: Fields; changes: Change[]}

class Stop extends Error {
  next: string
  constructor(message: string, next: string) {
    super(message)
    this.next = next
  }
}

const RUN = 'npx sanity exec scripts/refresh-content.ts'
const TARGETS = ['siteSettings', 'about', 'homePage', idrisProject.id, bedazzledProject.id]
const IMAGE_PATH = 'public/idris/showcase/office.webp'
const IMAGE = new URL(`../../../${IMAGE_PATH}`, import.meta.url)
const BACKUPS = new URL('backups.local/', import.meta.url)

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({
  useCdn: false,
  perspective: 'raw',
})

const stable = (value: unknown) =>
  JSON.stringify(value, (_, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort())
      : v,
  )

const changed = (before: Fields, wanted: Fields, prefix = ''): Change[] =>
  Object.entries(wanted)
    .filter(([field, value]) => stable(before[field]) !== stable(value))
    .map(([field, value]) => ({field: prefix + field, old: before[field], new: value}))

const planFields = (doc: Doc, wanted: Fields): Plan => {
  const changes = changed(doc, wanted)
  const set = Object.fromEntries(changes.map(({field}) => [field, wanted[field]]))
  return {doc, set, changes}
}

function planHomePage(doc: Doc): Plan {
  const sections = [...((doc.sections as Item[] | undefined) ?? [])]
  const changes: Change[] = []
  const update = (type: string, wanted: Fields) => {
    const index = sections.findIndex((section) => section._type === type)
    if (index < 0) {
      throw new Stop(`homePage is missing its ${type}.`, 'add it in /admin, then run again.')
    }
    changes.push(...changed(sections[index], wanted, `sections[${sections[index]._key}].`))
    sections[index] = {...sections[index], ...wanted}
    return index
  }

  update('heroSection', hero)
  const projects = update('projectsSection', projectsNav)

  const {_key, _type, enabled, ...copy} = workSection
  const work = sections.findIndex(
    (s) => s._key === _key || (s._type === _type && s.anchor === copy.anchor),
  )
  if (work < 0) {
    sections.splice(projects + 1, 0, workSection)
    changes.push({field: `sections[${_key}]`, old: undefined, new: workSection})
  } else {
    changes.push(...changed(sections[work], copy, `sections[${sections[work]._key}].`))
    sections[work] = {...sections[work], ...copy}
  }

  return {doc, set: changes.length ? {sections} : {}, changes}
}

function tagRefs(doc: Doc, names: string[], tags: Tag[]): Ref[] {
  const current = (doc.tags as Ref[] | undefined) ?? []
  return names.map((name) => {
    const tag = tags.find((candidate) => candidate.name === name)
    if (!tag) {
      throw new Stop(
        `The tech stack entry "${name}" is missing.`,
        `add "${name}" under Tech Stack, then run again.`,
      )
    }
    return (
      current.find((ref) => ref._ref === tag._id) ?? {
        _key: tag._id,
        _type: 'reference',
        _ref: tag._id,
      }
    )
  })
}

// An asset id starts with the sha1 of the uploaded file, so the same picture is recognised.
function photosFor(doc: Doc, sha: string, assetId: string) {
  const current = doc.photos as Photo[] | undefined
  const upToDate =
    current?.length === 1 &&
    current[0].asset?._ref?.startsWith(`image-${sha}-`) &&
    current[0].alt === idrisProject.photoAlt
  if (upToDate) return current
  return [
    {
      _key: 'idris-office',
      _type: 'image',
      alt: idrisProject.photoAlt,
      asset: {_type: 'reference', _ref: assetId},
    },
  ]
}

function planAll(docs: Doc[], tags: Tag[], sha: string, assetId: string): Plan[] {
  const byId = (id: string) => docs.find((doc) => doc._id === id)!
  const idris = byId(idrisProject.id)
  const bedazzled = byId(bedazzledProject.id)
  return [
    planFields(byId('siteSettings'), {role}),
    planFields(byId('about'), {bio}),
    planHomePage(byId('homePage')),
    planFields(idris, {
      ...idrisProject.fields,
      tags: tagRefs(idris, idrisProject.tags, tags),
      photos: photosFor(idris, sha, assetId),
    }),
    planFields(bedazzled, {
      ...bedazzledProject.fields,
      tags: tagRefs(bedazzled, bedazzledProject.tags, tags),
    }),
  ]
}

const countChanges = (plans: Plan[]) =>
  plans.reduce((total, plan) => total + plan.changes.length, 0)

function printPlans(plans: Plan[], tags: Tag[], sha: string) {
  const show = (field: string, value: unknown) => {
    if (value === undefined) return '(not set)'
    if (field === 'tags') {
      return (value as Ref[])
        .map((ref) => tags.find((tag) => tag._id === ref._ref)?.name ?? ref._ref)
        .join(', ')
    }
    if (field === 'photos') {
      return JSON.stringify(
        (value as Photo[]).map(({alt, asset}) => ({
          image: asset?._ref === `image-${sha}-pending-webp` ? IMAGE_PATH : asset?._ref,
          alt,
        })),
      )
    }
    return JSON.stringify(value)
  }
  for (const {doc, changes} of plans.filter((plan) => plan.changes.length)) {
    console.log(`\n${doc._id}`)
    for (const change of changes) {
      console.log(`  ${change.field}`)
      console.log(`    old: ${show(change.field, change.old)}`)
      console.log(`    new: ${show(change.field, change.new)}`)
    }
  }
}

async function backUp(docs: Doc[]) {
  await mkdir(BACKUPS, {recursive: true})
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const file = new URL(`refresh-content-${stamp}.ndjson`, BACKUPS)
  // Sanity sets these itself on import.
  const lines = docs.map(({_rev, _updatedAt, _system, ...doc}) => JSON.stringify(doc))
  await writeFile(file, `${lines.join('\n')}\n`, {flag: 'wx'})
  return fileURLToPath(file)
}

async function main() {
  console.log(
    'Order: merge and deploy to main, check https://fr3dsz-portfolio.vercel.app/idris/ loads, ' +
      'review this dry run, then run with --apply. Applied before the deploy, the IDRIS card ' +
      'links to a missing page.',
  )
  const token = client.config().token
  if (apply && !token) {
    throw new Stop('--apply needs your login token.', `run: ${RUN} --with-user-token -- --apply`)
  }

  const image = await readFile(IMAGE).catch(() => {
    throw new Stop(
      `${IMAGE_PATH} is missing.`,
      'check out a version that has the IDRIS showcase, then run again.',
    )
  })
  const sha = createHash('sha1').update(image).digest('hex')

  const found = await client.fetch<Doc[]>('*[_id in $ids]', {
    ids: [...TARGETS, ...TARGETS.map((id) => `drafts.${id}`)],
  })
  const drafts = found.filter((doc) => doc._id.startsWith('drafts.'))
  if (drafts.length) {
    throw new Stop(
      `Unpublished draft of: ${drafts.map((doc) => doc._id.slice('drafts.'.length)).join(', ')}.`,
      'publish or discard it in /admin or the Studio, then run again.',
    )
  }
  const missing = TARGETS.filter((id) => !found.some((doc) => doc._id === id))
  if (missing.length) {
    throw new Stop(
      `Missing document: ${missing.join(', ')}.`,
      'restore or create it in the Studio (scripts/seed-singletons.ts creates the singletons), then run again.',
    )
  }
  const tags = await client.fetch<Tag[]>(
    '*[_type == "techStack" && !(_id in path("drafts.**"))]{_id, name}',
  )

  const pending = `image-${sha}-pending-webp`
  const plans = planAll(found, tags, sha, pending)
  const total = countChanges(plans)
  if (!total) {
    console.log('\n0 changes. The content is up to date and nothing was written.')
    return
  }
  printPlans(plans, tags, sha)
  const after = plans.map(({doc, set}) => ({...doc, ...set}))
  const remaining = countChanges(planAll(after, tags, sha, pending))
  console.log(
    `\n${total} changes. Planned again after applying them in memory: ${remaining} remaining changes.`,
  )

  if (!apply) {
    console.log('Dry run: nothing was written.')
    if (!token) {
      console.log('Without a token this run cannot see drafts. --apply checks them before writing.')
    }
    console.log(`To write: ${RUN} --with-user-token -- --apply`)
    return
  }

  const backup = await backUp(found)
  console.log(`\nBackup: ${backup}`)
  console.log(
    'To restore it (from backend/my-portfolio; replaces these documents, later edits included):\n' +
      `  npx sanity datasets import "${backup}" --dataset production --replace`,
  )

  let writes = plans
  if (plans.some((plan) => 'photos' in plan.set)) {
    const asset = await client.assets
      .upload('image', image, {filename: 'idris-office.webp', contentType: 'image/webp'})
      .catch((error: Error) => {
        throw new Stop(
          `The image upload failed: ${error.message}. No document was changed.`,
          'check your connection and permissions, then run again.',
        )
      })
    writes = planAll(found, tags, sha, asset._id)
  }

  const transaction = client.transaction()
  for (const {doc, set, changes} of writes) {
    if (changes.length) {
      transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set(set))
    }
  }
  await transaction.commit().catch((error: Error & {statusCode?: number}) => {
    if (error.statusCode === 409) {
      throw new Stop(
        'A document changed after it was read. Nothing was written.',
        'run the dry run again, review it, then apply.',
      )
    }
    throw new Stop(
      `The write failed: ${error.message}.`,
      'run the dry run to see what is still to change.',
    )
  })
  console.log('Applied in one transaction. The site can take a minute to show it.')
}

await main().catch((error: Error) => {
  console.error(`\nStopped: ${error.message}`)
  console.error(
    `Next: ${error instanceof Stop ? error.next : 'fix the error above, then run the dry run again.'}`,
  )
  process.exitCode = 1
})
