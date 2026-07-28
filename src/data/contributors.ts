import contributorOverrides, { type ContributorOverride } from './contributorOverrides'

/**
 * Shape consumed by the UI (ContributorCard / ContributorsTeaser).
 *
 * The list is fetched automatically from the GitHub REST API and merged with
 * the curated data in `contributorOverrides.ts`. Override > GitHub profile >
 * sensible default.
 */
export interface Contributor {
  name: string
  role: string
  bio: string
  githubUsername: string
  contributions: number
  linkedin?: string | null
  github?: string | null
  instagram?: string | null
  email?: string | null
  website?: string | null
}

/** GitHub organization whose repositories are aggregated. */
const ORG = 'commitpt'
/** ISR window — GitHub data is re-fetched at most once per hour. */
const REVALIDATE = 60 * 60
const DEFAULT_BIO = 'Contribuidor da comunidade CommitPT.'
const DEFAULT_ROLE = 'Contribuidor'

interface GitHubContributor {
  login: string
  type: string
  contributions: number
  html_url: string
}

interface GitHubRepo {
  full_name: string
  fork: boolean
}

interface GitHubUser {
  login: string
  name: string | null
  bio: string | null
  blog: string | null
  company: string | null
  html_url: string
}

function ghHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  // Optional: raises the rate limit from 60 to 5000 req/hour. Not required.
  const token = process.env.GITHUB_TOKEN
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

/** Prefix bare hostnames with https:// so hrefs are always valid. */
function normalizeUrl(url?: string | null): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/** Public, non-fork repositories owned by the organization. */
async function fetchOrgRepos(): Promise<string[]> {
  const res = await fetch(
    `https://api.github.com/orgs/${ORG}/repos?per_page=100&type=public&sort=full_name`,
    { headers: ghHeaders(), next: { revalidate: REVALIDATE } }
  )
  if (!res.ok) throw new Error(`GitHub org repos request failed: ${res.status}`)
  const data = (await res.json()) as GitHubRepo[]
  return data.filter((r) => !r.fork).map((r) => r.full_name)
}

/** Contributors of a single repo. Returns [] on failure so one bad repo can't break the page. */
async function fetchRepoContributors(repo: string): Promise<GitHubContributor[]> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/contributors?per_page=100`, {
      headers: ghHeaders(),
      next: { revalidate: REVALIDATE },
    })
    if (!res.ok) return []
    const data = (await res.json()) as GitHubContributor[]
    return data.filter((c) => c.type === 'User' && !c.login.endsWith('[bot]'))
  } catch {
    return []
  }
}

/** Aggregate contributors across every org repo, summing contributions per user. */
async function fetchContributorList(): Promise<GitHubContributor[]> {
  const repos = await fetchOrgRepos()
  const perRepo = await Promise.all(repos.map(fetchRepoContributors))

  const byLogin = new Map<string, GitHubContributor>()
  for (const list of perRepo) {
    for (const c of list) {
      const existing = byLogin.get(c.login)
      if (existing) existing.contributions += c.contributions
      else byLogin.set(c.login, { ...c })
    }
  }
  return [...byLogin.values()]
}

async function fetchProfile(login: string): Promise<GitHubUser | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${login}`, {
      headers: ghHeaders(),
      next: { revalidate: REVALIDATE },
    })
    if (!res.ok) return null
    return (await res.json()) as GitHubUser
  } catch {
    return null
  }
}

/** A curated override with name, role and bio needs no GitHub profile call. */
function isComplete(override?: ContributorOverride): boolean {
  return Boolean(override?.name && override?.role && override?.bio)
}

function merge(
  contributor: GitHubContributor,
  profile: GitHubUser | null,
  override?: ContributorOverride
): Contributor {
  const company = profile?.company?.replace(/^@/, '').trim() || null
  return {
    githubUsername: contributor.login,
    contributions: contributor.contributions,
    name: override?.name ?? profile?.name ?? contributor.login,
    role: override?.role ?? company ?? DEFAULT_ROLE,
    bio: override?.bio ?? profile?.bio ?? DEFAULT_BIO,
    github: normalizeUrl(override?.github) ?? contributor.html_url,
    linkedin: normalizeUrl(override?.linkedin),
    instagram: normalizeUrl(override?.instagram),
    email: override?.email ?? null,
    website: normalizeUrl(override?.website ?? profile?.blog),
  }
}

/** Fallback list built purely from curated overrides (used if GitHub is unreachable). */
function fallbackFromOverrides(): Contributor[] {
  return Object.entries(contributorOverrides)
    .filter(([, o]) => isComplete(o))
    .map(([login, o]) => ({
      githubUsername: login,
      contributions: 0,
      name: o.name ?? login,
      role: o.role ?? DEFAULT_ROLE,
      bio: o.bio ?? DEFAULT_BIO,
      github: normalizeUrl(o.github) ?? `https://github.com/${login}`,
      linkedin: normalizeUrl(o.linkedin),
      instagram: normalizeUrl(o.instagram),
      email: o.email ?? null,
      website: normalizeUrl(o.website),
    }))
}

/**
 * Returns the repository's contributors, sorted by contribution count (desc),
 * enriched with curated overrides and public GitHub profile data.
 *
 * Falls back to the curated overrides if the GitHub API is unreachable so the
 * page never renders empty.
 */
export async function getContributors(): Promise<Contributor[]> {
  let list: GitHubContributor[]
  try {
    list = await fetchContributorList()
  } catch {
    return fallbackFromOverrides()
  }

  const enriched = await Promise.all(
    list.map(async (contributor) => {
      const override = contributorOverrides[contributor.login]
      const profile = isComplete(override) ? null : await fetchProfile(contributor.login)
      return merge(contributor, profile, override)
    })
  )

  return enriched.sort((a, b) => b.contributions - a.contributions)
}
