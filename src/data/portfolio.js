// Shared content used by sections, the hero terminal and the command palette.
import { scrollToElement } from '../motion/smoothScroll';

// `level` is shown on the card in plain words; `proficiency` drives the
// kubectl-style status (Running / ContainerCreating) in the index.
export const skills = [
  { pod: 'aws-cloud', level: 'Used at work', summary: 'At Brandskey I planned the move from hard drives to Amazon S3, with storage classes and lifecycle rules. In my projects I run containers, serverless functions and load-balanced apps on AWS.', evidence: ['Brandskey S3 migration', 'FargateFlow', 'EC2 Auto Scaling', 'Text-to-Speech API'], domain: 'Cloud (AWS)', proficiency: 'Proficient', items: ['EC2', 'S3', 'S3 storage classes & lifecycle', 'S3 Glacier', 'VPC', 'IAM', 'Route 53', 'CloudFront', 'ALB', 'Auto Scaling', 'Lambda', 'API Gateway', 'ECS', 'Fargate', 'ECR', 'CloudWatch', 'CloudTrail', 'AWS Config', 'SSM Parameter Store', 'AWS CLI', 'Oracle Cloud (OCI)'] },
  { pod: 'cicd', level: 'Used at work', summary: 'Pipelines that test, build and ship on every push, and fixing them when they break.', evidence: ['Brandskey: fixed a client CI/CD pipeline', 'FargateFlow', 'DockerDeploy', 'Jenkins server'], domain: 'CI/CD', proficiency: 'Proficient', items: ['GitHub Actions', 'Jenkins', 'Pipeline-as-code', 'YAML', 'Continuous integration', 'Continuous deployment'] },
  { pod: 'iac-terraform', level: 'Used in projects', summary: 'I write infrastructure in Terraform, so it gets reviewed like any other code and can be rebuilt in minutes.', evidence: ['Terraform AWS Modules'], domain: 'Infrastructure as Code', proficiency: 'Proficient', items: ['Terraform', 'Reusable modules', 'S3 remote state', 'DynamoDB state locking', 'Plan/apply workflow'] },
  { pod: 'containers', level: 'Used in projects', summary: 'Small Docker images that build the same way on every machine, deployed to ECS and Fargate.', evidence: ['FargateFlow', 'DockerDeploy'], domain: 'Containers', proficiency: 'Proficient', items: ['Docker', 'Multi-stage builds', 'Docker Compose', 'ECR', 'ECS', 'Fargate'] },
  { pod: 'linux-networking', level: 'Comfortable', summary: 'I am at home on a Linux server and its network: services, Nginx, DNS, certificates and security groups.', evidence: ['Jenkins server', 'EC2 Auto Scaling', 'Red Hat RH104 course'], domain: 'Linux & Networking', proficiency: 'Proficient', items: ['RHEL', 'systemd', 'SSH', 'Bash scripting', 'Nginx reverse proxy', 'DNS', 'SSL/TLS', 'Load balancing', 'Security groups'] },
  { pod: 'security', level: 'Used in projects', summary: 'I start from least privilege: tight IAM roles, secrets kept out of code and an audit trail for every change.', evidence: ['AWS IAM RBAC', 'FargateFlow'], domain: 'Security', proficiency: 'Proficient', items: ['IAM least privilege', 'IAM roles and policies', 'RBAC', 'MFA', 'Secrets in SSM Parameter Store', 'CloudTrail audit logging', 'AWS Config'] },
  { pod: 'monitoring', level: 'Used in projects', summary: 'Metrics, logs and alarms, so I see problems before users do and can trace them to the cause.', evidence: ['SysMonX', 'FargateFlow (CloudWatch logs)', 'EC2 Auto Scaling'], domain: 'Monitoring', proficiency: 'Proficient', items: ['CloudWatch logs & alarms', 'Prometheus Node Exporter', 'Troubleshooting', 'Root cause analysis'] },
  { pod: 'tools-languages', level: 'Used at work', summary: 'The everyday kit for building client sites and tools, testing APIs and keeping track of the work.', evidence: ['Brandskey: React, WordPress and Shopify sites', 'SysMonX', 'Websenor QA'], domain: 'Development & Tools', proficiency: 'Proficient', items: ['Git', 'GitHub', 'Python', 'JavaScript (ES6+)', 'TypeScript', 'Node.js', 'React.js', 'REST APIs', 'WordPress', 'Shopify Liquid', 'Postman', 'JIRA', 'Agile / Scrum'] },
  { pod: 'kubernetes', level: 'Learning', summary: 'What I am learning next, now that I have run containers on ECS and want to go further.', evidence: ['Working through the basics'], domain: 'Kubernetes', proficiency: 'Learning', items: ['Kubernetes basics'] },
];

// `repo` is the repository name under the GitHub profile; null when the
// project has no public repository yet (the card then links to the profile).
// `result` is the headline figure, `problem` what was wrong before, and `flow`
// the path a change or request takes, drawn as a small diagram on the card.
// `live` is a working demo, when there is one.
export const projects = [
  {
    title: 'FargateFlow: CI/CD Pipeline to AWS Fargate',
    repo: 'FargateFlow_SSP',
    result: { value: '4', label: 'Jest and supertest checks gate every deploy' },
    problem: 'Shipping a full-stack app by hand means testing, building two images, pushing them and updating two services, and any step can be skipped.',
    flow: ['git push', 'Jest + PostgreSQL', 'Amazon ECR', 'ECS Fargate'],
    description: 'A GitHub Actions pipeline for a React, Node.js and PostgreSQL app: it tests the backend, pushes images tagged with the commit SHA to ECR and updates two ECS Fargate services.',
    highlights: [
      'Backend tests run against a PostgreSQL service container; only commits on main that pass are deployed.',
      'Separate task and execution IAM roles, database credentials injected at runtime from SSM Parameter Store, and container logs in CloudWatch.',
    ],
    tags: ['ECS', 'Fargate', 'ECR', 'GitHub Actions', 'Docker', 'CloudWatch'],
  },
  {
    title: 'Terraform Reusable AWS Modules',
    repo: null,
    result: { value: '< 5 min', label: 'to rebuild the whole stack from code' },
    problem: 'Infrastructure clicked together in the console cannot be reviewed, repeated or recovered quickly.',
    flow: ['terraform apply', 'S3 state + DynamoDB lock', 'VPC · EC2 · S3 · IAM'],
    description: 'Four reusable Terraform modules (EC2, VPC subnets, S3 and IAM), written so I stop building the same infrastructure by hand.',
    highlights: [
      'State lives in S3 with DynamoDB locking, so two people can never overwrite each other’s changes.',
      'The whole stack comes back from a single terraform apply in under 5 minutes.',
    ],
    tags: ['Terraform', 'EC2', 'VPC', 'S3', 'IAM', 'DynamoDB'],
  },
  {
    title: 'SysMonX: Remote VM Monitoring',
    repo: 'SysMonX',
    result: { value: '5 s', label: 'refresh of live metrics and a health score for every VM' },
    problem: 'Raw metrics from several remote VMs are hard to read at a glance, and a browser should never be handed the VMs’ addresses.',
    flow: ['Node Exporter', 'TypeScript gateway', 'REST API', 'React dashboard'],
    description: 'A TypeScript gateway that scrapes Prometheus Node Exporter on remote VMs and turns the raw metrics into a health score for each one.',
    highlights: [
      'The React dashboard only talks to the gateway, so VM addresses never reach the browser.',
      'The gateway validates every VM IP before it polls it.',
    ],
    tags: ['TypeScript', 'Node.js', 'Prometheus', 'Node Exporter', 'React'],
  },
  {
    title: 'DockerDeploy: Multi-Stage Docker Build and CI/CD',
    repo: 'DockerDeploy',
    live: 'https://ayanakhtar04.github.io/DockerDeploy/',
    result: { value: '3', label: 'pipeline failures fixed and documented' },
    problem: 'Shipping the whole Node.js toolchain in the image makes it big, and a release should never depend on someone remembering the steps.',
    flow: ['lint + build', 'docker build', 'smoke test', 'GitHub Pages'],
    description: 'A React app in a small Nginx container, linted, built, smoke-tested and deployed to GitHub Pages on every push.',
    highlights: [
      'A two-stage Dockerfile builds on Node.js 20 and ships only the static files on Nginx.',
      'Fixed and documented three pipeline failures: subfolder detection, a Node.js version mismatch and broken asset paths.',
    ],
    tags: ['Docker', 'Nginx', 'GitHub Actions', 'React'],
  },
  {
    title: 'AWS IAM Role-Based Access Control',
    repo: 'AWS-IAM-User-Management',
    result: { value: '3', label: 'access groups, each with least-privilege policies' },
    problem: 'Permissions handed out user by user drift apart, and some accounts never get MFA.',
    flow: ['setup-iam.sh', 'IAM groups', 'MFA policy', 'CloudTrail + Config', 'S3 audit bucket'],
    description: 'Admin, Developer and Read-only groups with least-privilege JSON policies, all set up with the AWS CLI.',
    highlights: [
      'MFA is enforced by IAM policy: until a user signs in with it, they can do nothing but set it up.',
      'Access keys older than 90 days are flagged for rotation; CloudTrail and AWS Config record every privilege change.',
    ],
    tags: ['IAM', 'RBAC', 'CloudTrail', 'AWS Config', 'AWS CLI', 'Bash'],
  },
  {
    title: 'EC2 Auto Scaling Web Application',
    repo: 'Dynamic-Web-App-on-EC2-with-Auto-Scaling',
    result: { value: '2 zones', label: 'so one failed server does not take the site down' },
    problem: 'A site on a single server goes down when that server does, and cannot grow with traffic.',
    flow: ['ALB', 'EC2 in 2 zones', 'CPU target 50%', 'Auto Scaling'],
    description: 'A web app on 2 to 4 servers across availability zones behind an Application Load Balancer, so losing a server does not take it down.',
    highlights: [
      'CloudWatch CPU target tracking adds and removes servers; I tested failover by terminating servers under load.',
      'A launch template and user-data script boot each server, and EBS snapshots protect the data.',
    ],
    tags: ['EC2', 'ALB', 'Auto Scaling', 'CloudWatch', 'EBS', 'AWS CLI'],
  },
  {
    title: 'Self-Hosted Jenkins CI Server',
    repo: null,
    result: { value: '5', label: 'outages traced and fixed from the logs' },
    problem: 'A CI server started by hand stays down after a reboot and has no HTTPS in front of it.',
    flow: ['Browser', 'Nginx + HTTPS', 'Jenkins', 'systemd on RHEL'],
    description: 'Jenkins on Red Hat Linux, running as a systemd service behind Nginx with HTTPS, so it comes back on its own after a reboot.',
    highlights: [
      'Fixed 5 outages by reading the systemd journal and Nginx logs, then correcting the service and proxy config.',
    ],
    tags: ['Jenkins', 'Nginx', 'RHEL', 'systemd', 'SSL/TLS'],
  },
  {
    title: 'Serverless Text-to-Speech API',
    repo: 'AWS-Project-TextToSpeech',
    result: { value: '0', label: 'servers to run: Lambda only runs when a request comes in' },
    problem: 'Text-to-speech should not need a server sitting idle between requests.',
    flow: ['Request', 'API Gateway', 'Lambda', 'Amazon Polly'],
    description: 'A serverless API that turns text into MP3 audio: a Python Lambda behind API Gateway calls Amazon Polly.',
    highlights: [
      'The Lambda role can call Polly and write logs, and nothing else.',
    ],
    tags: ['Lambda', 'Python', 'API Gateway', 'Amazon Polly', 'IAM'],
  },
];

export const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (el) scrollToElement(el);
};
