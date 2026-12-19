// One place for everything the build writes into <head>, the sitemap, the
// structured data and the share image. Change SITE_URL when the real domain
// is live; every absolute URL is derived from it.
export const SITE_URL = 'https://portfolio-exgmiiao.onslate.in';

export const site = {
  url: SITE_URL,
  name: 'Ayan Akhtar',
  firstName: 'Ayan',
  lastName: 'Akhtar',
  jobTitle: 'Junior Cloud & DevOps Engineer',
  title: 'Ayan Akhtar | Junior Cloud & DevOps Engineer | AWS, Terraform, Docker | Open to Work',
  description: 'Junior Cloud and DevOps Engineer with work experience on AWS: a cloud migration to Amazon S3, CI/CD, Terraform, Docker, ECS and Fargate. Available immediately.',
  themeColor: '#070a14',
  backgroundColor: '#070a14',
  locale: 'en_US',
  email: 'ayanakhtar37.35@gmail.com',
  // Web3Forms access key: the contact form delivers messages to `email`
  // through it. Get one free at web3forms.com. The key is public by design
  // (it only lets people send to you). Empty = the form opens the visitor's
  // email app instead.
  contactFormKey: 'f353f4bc-a66e-4193-b8e7-c066a21080d4',
  address: { locality: 'Udaipur', region: 'Rajasthan', country: 'IN' },
  alumniOf: 'Sir Padampat Singhania University',
  knowsAbout: ['AWS', 'Terraform', 'Docker', 'GitHub Actions', 'Jenkins', 'Amazon ECS', 'AWS Fargate', 'CI/CD', 'Linux', 'IAM'],
  credentials: [
    { name: 'Oracle Cloud Infrastructure Foundations Associate', issuer: 'Oracle', year: '2025' },
  ],
  sameAs: ['https://www.linkedin.com/in/ayan-akhtar2004', 'https://github.com/ayanakhtar04'],
  ogImage: '/og-image.png',
  ogImageAlt: 'Ayan Akhtar, Junior Cloud & DevOps Engineer. Open to work.',
};

// Absolute URL for a site path ('/' stays the bare origin plus slash).
export const absolute = (path = '/') => new URL(path, `${SITE_URL}/`).href;
