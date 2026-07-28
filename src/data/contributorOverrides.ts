/**
 * Curated overrides for contributors fetched automatically from GitHub.
 *
 * The list of contributors comes automatically from the GitHub API (see
 * `src/data/contributors.ts`). GitHub only exposes login, avatar, contribution
 * count and — via the user profile — name, bio and website. It does NOT expose
 * `role`, `linkedin` or `instagram`, and its bio is often empty or in English.
 *
 * This file lets us enrich known contributors with those curated fields. It is
 * keyed by GitHub username (case-sensitive, exactly as on GitHub). Anyone who
 * contributes to the repo but is not listed here still shows up automatically,
 * filled in from their public GitHub profile.
 */

export interface ContributorOverride {
  name?: string
  role?: string
  bio?: string
  linkedin?: string
  github?: string
  instagram?: string
  email?: string
  website?: string
}

const contributorOverrides: Record<string, ContributorOverride> = {
  SWAGGATH4K1NG: {
    name: 'Luis Moreira',
    role: 'Software Engineer @ FashableAI',
    bio: 'Engenheiro de Software apaixonado por tecnologia, inovação e inteligência artificial.',
    linkedin: 'https://www.linkedin.com/in/luis-moreira-dev',
    email: 'lm.network.pt@proton.me',
  },
  RafaelJ13: {
    name: 'Rafael Januário',
    role: 'Software Engineer @ RCoders',
    bio: 'Desenvolvedor de Software especializado em Java, Spring Boot, React e PostgreSQL, com foco no desenvolvimento de aplicações backend e full-stack.',
    linkedin: 'https://www.linkedin.com/in/rafael-janu%C3%A1rio-a145bb347',
  },
  AlexandraHockett: {
    name: 'Alexandra Hockett',
    role: 'Software Engineer @ Freelance',
    bio: 'Desenvolvedora FullStack especializada em Next.js e integrações de AI. Antiga gestora que trocou 21 anos de operações pela programação, sem olhar para trás.',
    linkedin: 'https://www.linkedin.com/in/alexandra-hockett',
    website: 'https://alexandrahockett.com',
  },
  mrpotato5555: {
    name: 'Sandro Alves',
    role: 'Software Developer',
    bio: 'Desenvolvedor de software com um grande interesse por programação, administração de sistemas e inteligência artificial.',
    github: 'https://git.vortexia.wiki/explore/repos',
    website: 'https://vortexia.wiki',
    email: 'sandro@vortexia.wiki',
  },
  LuiSilvaPT: {
    name: 'Luis Silva',
    role: 'Senior Cloud Architect @ Siemens',
    bio: 'Biografia em atualização. Em breve poderás conhecer melhor o seu percurso e experiência.',
    linkedin: 'https://www.linkedin.com/in/l-silva',
    website: 'https://steamreport.net',
  },
  spars57: {
    name: 'Bruno Moisão',
    role: 'Software Engineer @ Pixelmatters',
  },
}

export default contributorOverrides
