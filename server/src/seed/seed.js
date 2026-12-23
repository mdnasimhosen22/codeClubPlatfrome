import mongoose from 'mongoose';
import env from '../config/env.js';
import logger from '../utils/logger.js';
import { connectDB, disconnectDB } from '../config/db.js';

import { User } from '../models/User.js';
import { Wing } from '../models/Wing.js';
import { WingMembership } from '../models/WingMembership.js';
import { Setting } from '../models/Setting.js';
import { Event } from '../models/Event.js';
import { Notice } from '../models/Notice.js';
import { CommitteeMember } from '../models/CommitteeMember.js';
import { Album } from '../models/Album.js';
import { Photo } from '../models/Photo.js';
import { Problem } from '../models/Problem.js';
import { Contest } from '../models/Contest.js';
import { Resource } from '../models/Resource.js';
import { Roadmap } from '../models/Roadmap.js';
import { Blog } from '../models/Blog.js';
import { Project } from '../models/Project.js';
import { Alumni } from '../models/Alumni.js';
import { USER_STATUS } from '../utils/constants.js';

const WINGS = [
  {
    name: 'Competitive Programming',
    slug: 'competitive-programming',
    tagline: 'Master algorithms and climb the ranks',
    description: 'Train for Codeforces, LeetCode and ICPC. Weekly contests, topic sheets and upsolving culture.',
  },
  {
    name: 'Web Development',
    slug: 'web-development',
    tagline: 'Build fast, modern, accessible web apps',
    description: 'Frontend to backend: React, Node, databases and deployment. Ship real projects.',
  },
  {
    name: 'App Development',
    slug: 'app-development',
    tagline: 'From idea to App Store',
    description: 'Mobile development with Flutter and React Native. UI, state, APIs and publishing.',
  },
  {
    name: 'AI and Machine Learning',
    slug: 'ai-machine-learning',
    tagline: 'Turn data into intelligence',
    description: 'Python, ML fundamentals, deep learning and applied AI projects.',
  },
  {
    name: 'Cyber Security',
    slug: 'cyber-security',
    tagline: 'Think like an attacker, build like a defender',
    description: 'CTFs, web security, cryptography, networking and ethical hacking.',
  },
  {
    name: 'Game Development',
    slug: 'game-development',
    tagline: 'Create worlds and gameplay',
    description: 'Unity and Godot, game design, graphics and interactive experiences.',
  },
];

const SAMPLE_FIRST = ['Rahim', 'Karim', 'Sumon', 'Tania', 'Farhan', 'Nusrat', 'Shakil', 'Mim', 'Arif', 'Priya', 'Sajid', 'Tasnim', 'Rafi', 'Mehedi', 'Sabrina', 'Tanvir', 'Labiba', 'Zahid', 'Riya', 'Nayeem'];
const SAMPLE_LAST = ['Ahmed', 'Hasan', 'Chowdhury', 'Islam', 'Rahman', 'Khan', 'Uddin', 'Akter', 'Hossain', 'Sultana'];

// Plain password for sample members; the User model hashes it via pre-save.
const MEMBER_PASSWORD = 'Member@123';

async function createSettings() {
  const existing = await Setting.findOne({ key: 'site' });
  if (existing) return existing;
  return Setting.create({ key: 'site' });
}

async function createSuperadmin() {
  const existing = await User.findOne({ email: env.seed.adminEmail });
  if (existing) return existing;

  const admin = await User.create({
    name: 'Super Admin',
    email: env.seed.adminEmail,
    studentId: 'ADMIN-0001',
    password: env.seed.adminPassword,
    role: 'superadmin',
    status: USER_STATUS.ACTIVE,
    emailVerifiedAt: new Date(),
    approvedAt: new Date(),
  });
  logger.info(`Superadmin created: ${admin.email} / ${env.seed.adminPassword}`);
  return admin;
}

async function createWings() {
  const wings = {};
  for (const w of WINGS) {
    let wing = await Wing.findOne({ slug: w.slug });
    if (!wing) {
      wing = await Wing.create({
        ...w,
        enabledTabs: ['overview', 'events', 'resources', 'problems', 'projects', 'members', 'leaderboard', 'gallery'],
      });
    }
    wings[w.slug] = wing;
  }
  return wings;
}

async function createMembers(wings, admin) {
  const existingCount = await User.countDocuments({ role: 'member' });
  if (existingCount >= 20) return;

  const members = [];
  for (let i = 0; i < 20; i++) {
    const first = SAMPLE_FIRST[i];
    const last = SAMPLE_LAST[i % SAMPLE_LAST.length];
    const email = `member${i + 1}@student.edu`;
    const studentId = `STU-${String(1001 + i)}`;

    const existing = await User.findOne({ $or: [{ email }, { studentId }] });
    if (existing) {
      members.push(existing);
      continue;
    }

    // ~18 active members, 2 pending approval (to demo the approval workflow).
    const status = i < 18 ? USER_STATUS.ACTIVE : USER_STATUS.PENDING_APPROVAL;
    const member = await User.create({
      name: `${first} ${last}`,
      email,
      studentId,
      batch: `${2019 + (i % 6)}`,
      session: '2022-2023',
      phone: `+8801${String(700000000 + i * 137).slice(0, 9)}`,
      password: MEMBER_PASSWORD,
      role: 'member',
      status,
      emailVerifiedAt: i < 18 ? new Date() : null,
      approvedAt: i < 18 ? new Date() : null,
      approvedBy: i < 18 ? admin._id : null,
      skills: ['JavaScript', 'Python', 'C++'].slice(0, (i % 3) + 1),
    });
    members.push(member);
  }

  // Assign leads to first 6 active members (one per wing).
  const wingSlugs = Object.keys(wings);
  for (let i = 0; i < wingSlugs.length; i++) {
    const wing = wings[wingSlugs[i]];
    const lead = members[i];
    await Wing.updateOne({ _id: wing._id }, { leadId: lead._id });
    await WingMembership.updateOne(
      { wing: wing._id, user: lead._id },
      { $set: { status: 'approved', decidedAt: new Date(), decidedBy: admin._id } },
      { upsert: true },
    );
  }

  // Add a few members to a couple of wings (memberships).
  for (let i = 6; i < 14; i++) {
    const wing = wings[wingSlugs[i % wingSlugs.length]];
    const member = members[i];
    await WingMembership.updateOne(
      { wing: wing._id, user: member._id },
      { $set: { status: 'approved', decidedAt: new Date(), decidedBy: admin._id } },
      { upsert: true },
    );
  }

  logger.info(`Members ensured: ${members.length}`);
  return members;
}

async function createEvents(wings, admin) {
  if ((await Event.countDocuments({})) > 0) return;

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const events = [
    {
      title: 'Intro to Competitive Programming',
      slug: 'intro-to-competitive-programming',
      type: 'workshop',
      description: 'Kickstart your CP journey: complexity, arrays, and your first Codeforces problems.',
      wing: wings['competitive-programming']._id,
      start: new Date(now + 2 * day),
      end: new Date(now + 2 * day + 2 * 60 * 60 * 1000),
      venue: 'Lab 1',
      capacity: 60,
      registrationDeadline: new Date(now + 1 * day),
      status: 'published',
      speakers: [{ name: 'Rahim Ahmed', role: 'Wing Lead' }],
    },
    {
      title: 'Build your first REST API',
      slug: 'build-your-first-rest-api',
      type: 'workshop',
      description: 'Node.js + Express + MongoDB: build and deploy a real REST API in one session.',
      wing: wings['web-development']._id,
      start: new Date(now + 4 * day),
      end: new Date(now + 4 * day + 3 * 60 * 60 * 1000),
      venue: 'Lab 2',
      capacity: 40,
      registrationDeadline: new Date(now + 3 * day),
      status: 'published',
      speakers: [{ name: 'Karim Hasan', role: 'Wing Lead' }],
    },
    {
      title: 'Intra-University Hackathon 2026',
      slug: 'intra-university-hackathon-2026',
      type: 'hackathon',
      description: '48-hour hackathon across all wings. Build, demo, win prizes.',
      start: new Date(now + 10 * day),
      end: new Date(now + 12 * day),
      venue: 'Auditorium',
      capacity: 100,
      registrationDeadline: new Date(now + 8 * day),
      status: 'published',
      speakers: [{ name: 'Club President', role: 'Organiser' }],
    },
    {
      title: 'CTF 101: Web Exploitation',
      slug: 'ctf-101-web-exploitation',
      type: 'seminar',
      description: 'Hands-on introduction to web security challenges and CTF culture.',
      wing: wings['cyber-security']._id,
      start: new Date(now - 2 * day),
      end: new Date(now - 2 * day + 2 * 60 * 60 * 1000),
      venue: 'Lab 3',
      capacity: 30,
      status: 'completed',
      speakers: [{ name: 'Shakil Uddin', role: 'Security Enthusiast' }],
    },
  ];

  for (const e of events) {
    await Event.create({ ...e, createdBy: admin._id });
  }
  logger.info(`Events created: ${events.length}`);
}

async function createNotices(wings, admin) {
  if ((await Notice.countDocuments({})) > 0) return;

  const notices = [
    {
      title: 'Welcome to CodeClub 2026!',
      body: 'Registrations are open. Join your favourite wing and start your journey.',
      audience: 'all',
      pinned: true,
    },
    {
      title: 'Weekly CP Contest #12 this Friday',
      body: 'Codeforces round this Friday 8 PM. Everyone in the Competitive Programming wing should attend.',
      audience: 'wing',
      wing: wings['competitive-programming']._id,
      pinned: false,
    },
    {
      title: 'Web Wing: New roadmap released',
      body: 'Check the updated web development roadmap under the Resources tab.',
      audience: 'wing',
      wing: wings['web-development']._id,
      pinned: false,
    },
  ];

  for (const n of notices) {
    await Notice.create({ ...n, createdBy: admin._id });
  }
  logger.info(`Notices created: ${notices.length}`);
}

async function createCommittee(admin) {
  if ((await CommitteeMember.countDocuments({})) > 0) return;

  const year = new Date().getFullYear();
  const committee = [
    { name: 'Farhan Islam', position: 'President', type: 'committee', year, order: 1 },
    { name: 'Nusrat Akter', position: 'Secretary', type: 'committee', year, order: 2 },
    { name: 'Tasnim Sultana', position: 'Treasurer', type: 'committee', year, order: 3 },
    { name: 'Dr. Sample Faculty', position: 'Faculty Advisor', type: 'advisor', year, order: 4 },
  ];
  await CommitteeMember.insertMany(committee);
  logger.info(`Committee created: ${committee.length}`);
}

async function createGallery(admin) {
  if ((await Album.countDocuments({})) > 0) return;
  const album = await Album.create({
    title: 'Club Inauguration 2026',
    description: 'Highlights from the annual inauguration ceremony.',
    createdBy: admin._id,
  });
  await Photo.insertMany([
    { album: album._id, url: 'https://placehold.co/800x600?text=CodeClub+1', caption: 'Opening ceremony', order: 1 },
    { album: album._id, url: 'https://placehold.co/800x600?text=CodeClub+2', caption: 'Wing fair', order: 2 },
  ]);
  logger.info('Gallery album created');
}

async function createProblems(wings, admin) {
  if ((await Problem.countDocuments({})) > 0) return;

  const cp = wings['competitive-programming']._id;
  const web = wings['web-development']._id;
  const ml = wings['ai-machine-learning']._id;
  const problems = [
    { title: 'Watermelon', externalUrl: 'https://codeforces.com/problemset/problem/4/A', platform: 'Codeforces', difficulty: 'easy', tags: ['math'], wing: cp },
    { title: 'Two Sum', externalUrl: 'https://leetcode.com/problems/two-sum/', platform: 'LeetCode', difficulty: 'easy', tags: ['arrays', 'hashmap'], wing: cp },
    { title: 'Longest Increasing Subsequence', externalUrl: 'https://leetcode.com/problems/longest-increasing-subsequence/', platform: 'LeetCode', difficulty: 'medium', tags: ['dp'], wing: cp },
    { title: 'N-Queens', externalUrl: 'https://leetcode.com/problems/n-queens/', platform: 'LeetCode', difficulty: 'hard', tags: ['backtracking'], wing: cp },
    { title: 'Fibonacci Numbers', externalUrl: 'https://atcoder.jp/contests/dp/tasks/dp_a', platform: 'AtCoder', difficulty: 'easy', tags: ['dp'], wing: cp },
    { title: 'React Tic-Tac-Toe', externalUrl: 'https://react.dev/learn/tutorial-tic-tac-toe', platform: 'Codeforces', difficulty: 'easy', tags: ['react'], wing: web },
    { title: 'Neural Network Basics', externalUrl: 'https://www.codechef.com/', platform: 'CodeChef', difficulty: 'medium', tags: ['ml', 'python'], wing: ml },
  ];
  await Problem.insertMany(problems.map((p) => ({ ...p, createdBy: admin._id })));
  logger.info(`Problems created: ${problems.length}`);
}

async function createContests(wings, admin) {
  if ((await Contest.countDocuments({})) > 0) return;

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const contests = [
    {
      title: 'Weekly CP Contest #12',
      slug: 'weekly-cp-contest-12',
      description: 'Codeforces round. 5 problems, 2 hours.',
      start: new Date(now + 3 * day),
      end: new Date(now + 3 * day + 2 * 60 * 60 * 1000),
      externalUrl: 'https://codeforces.com/contests',
      wing: wings['competitive-programming']._id,
      status: 'upcoming',
    },
    {
      title: 'Intra-University Contest (Practice)',
      slug: 'intra-university-contest-practice',
      description: 'Practice contest for the whole club.',
      start: new Date(now - 5 * day),
      end: new Date(now - 5 * day + 2 * 60 * 60 * 1000),
      wing: null,
      status: 'ended',
    },
  ];
  for (const c of contests) {
    await Contest.create({ ...c, createdBy: admin._id });
  }
  logger.info(`Contests created: ${contests.length}`);
}

async function createContent(wings, admin) {
  if ((await Resource.countDocuments({})) === 0) {
    const cp = wings['competitive-programming']._id;
    const web = wings['web-development']._id;
    const resources = [
      { title: 'Competitive Programmer\'s Handbook', type: 'book', url: 'https://cses.fi/book/book.pdf', wing: cp, level: 'beginner', tags: ['algorithms'] },
      { title: 'React Official Tutorial', type: 'video', url: 'https://react.dev/learn', wing: web, level: 'beginner', tags: ['react'] },
      { title: 'Big-O Cheatsheet', type: 'cheatsheet', url: 'https://www.bigocheatsheet.com/', wing: cp, level: 'beginner', tags: ['complexity'] },
      { title: 'Flexbox Guide', type: 'article', url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/', wing: web, level: 'beginner', tags: ['css'] },
    ];
    await Resource.insertMany(resources.map((r) => ({ ...r, createdBy: admin._id })));

    const roadmap = await Roadmap.create({
      title: 'Beginner Competitive Programming Roadmap',
      slug: 'beginner-cp-roadmap',
      description: 'From zero to your first rated contest.',
      wing: cp,
      steps: [
        { title: 'Learn a language (C++)', description: 'Master syntax, STL and input/output.' },
        { title: 'Time complexity', description: 'Big-O and why it matters.' },
        { title: 'Sorting & searching', description: 'Binary search and sorting algorithms.' },
      ],
      createdBy: admin._id,
    });
    logger.info(`Resources created: ${resources.length} + 1 roadmap`);
  }

  if ((await Blog.countDocuments({})) === 0) {
    const author = await User.findOne({ role: 'member' });
    await Blog.create({
      title: 'My Journey into Competitive Programming',
      slug: 'my-journey-into-competitive-programming',
      content: '# Getting started\n\nCompetitive programming changed how I think about problem solving. Start with easy problems and be consistent.',
      excerpt: 'Competitive programming changed how I think about problem solving.',
      author: author._id,
      status: 'published',
      publishedAt: new Date(),
      tags: ['cp', 'beginner'],
    });
    logger.info('Blog created');
  }

  if ((await Project.countDocuments({})) === 0) {
    const creator = await User.findOne({ role: 'member' });
    await Project.create({
      title: 'CodeClub Platform',
      slug: 'codeclub-platform',
      description: 'The official management system of our programming club. Wings, events, points, certificates and more.',
      techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
      github: 'https://github.com/example/codeclub',
      wing: wings['web-development']._id,
      year: new Date().getFullYear(),
      status: 'approved',
      featured: true,
      createdBy: creator._id,
    });
    logger.info('Project created');
  }

  if ((await Alumni.countDocuments({})) === 0) {
    await Alumni.insertMany([
      { name: 'Arif Chowdhury', batch: '2018', company: 'Google', position: 'Software Engineer', linkedin: 'https://linkedin.com/in/example', offersMentorship: true },
      { name: 'Priya Sultana', batch: '2019', company: 'Meta', position: 'Frontend Engineer', linkedin: 'https://linkedin.com/in/example' },
    ]);
    logger.info('Alumni created');
  }
}

async function seed({ refresh = false } = {}) {
  // In tests the harness already holds a live connection (in-memory Mongo);
  // connect only when we are the ones managing the connection lifecycle.
  const alreadyConnected = mongoose.connection.readyState === 1;
  if (!alreadyConnected) {
    await connectDB();
  }

  if (refresh) {
    logger.warn('Dropping collections (--refresh)');
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    for (const c of collections) {
      await db.collection(c.name).deleteMany({});
    }
  }

  await createSettings();
  const admin = await createSuperadmin();
  const wings = await createWings();
  await createMembers(wings, admin);
  await createEvents(wings, admin);
  await createNotices(wings, admin);
  await createCommittee(admin);
  await createGallery(admin);
  await createProblems(wings, admin);
  await createContests(wings, admin);
  await createContent(wings, admin);

  logger.info('Seed complete.');
  logger.info('Credentials -> superadmin: admin@codeclub.edu / Admin@12345');
  logger.info('Sample members -> member1@student.edu ... member20@student.edu (password: Member@123)');

  if (!alreadyConnected) {
    await disconnectDB();
  }
}

export default seed;

// Auto-run when executed directly: `node src/seed/seed.js [--refresh]`
const isDirectRun =
  process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isDirectRun) {
  const refresh = process.argv.includes('--refresh');
  seed({ refresh })
    .then(() => process.exit(0))
    .catch((e) => {
      logger.error('Seed failed', { message: e.message, stack: e.stack });
      process.exit(1);
    });
}
