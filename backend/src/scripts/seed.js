/**
 * Database seed script — demo users + sample data for every module.
 * Run: npm run seed
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/user.model');
const Profile = require('../models/profile.model');
const Post = require('../models/post.model');
const Comment = require('../models/comment.model');
const Like = require('../models/like.model');
const Connection = require('../models/connection.model');
const Community = require('../models/community.model');
const CommunityMember = require('../models/communityMember.model');
const Job = require('../models/job.model');
const JobApplication = require('../models/jobApplication.model');
const Referral = require('../models/referral.model');
const ReferralApplication = require('../models/referralApplication.model');
const Event = require('../models/event.model');
const EventRegistration = require('../models/eventRegistration.model');
const Conversation = require('../models/conversation.model');
const Message = require('../models/message.model');
const Notification = require('../models/notification.model');
const MentorshipRequest = require('../models/mentorshipRequest.model');
const Resource = require('../models/resource.model');

const DEMO_EMAIL = 'demo21@yopmail.com';
const DEMO_PASSWORD = '123456';

const hash = (pw) => bcrypt.hash(pw, 12);

const clearDatabase = async () => {
  await Promise.all([
    User.deleteMany({}),
    Profile.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Like.deleteMany({}),
    Connection.deleteMany({}),
    Community.deleteMany({}),
    CommunityMember.deleteMany({}),
    Job.deleteMany({}),
    JobApplication.deleteMany({}),
    Referral.deleteMany({}),
    ReferralApplication.deleteMany({}),
    Event.deleteMany({}),
    EventRegistration.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    Notification.deleteMany({}),
    MentorshipRequest.deleteMany({}),
    Resource.deleteMany({}),
  ]);
};

const createUser = async ({ name, email, password, role, extra = {} }) => {
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: await hash(password),
    role,
    isEmailVerified: true,
    status: role === 'alumni' ? 'verified' : 'active',
    ...extra,
  });
  return user;
};

const createProfile = async (user, data) => {
  const profile = await Profile.create({
    user: user._id,
    role: user.role,
    ...data,
  });
  user.profile = profile._id;
  await user.save();
  return profile;
};

const seed = async () => {
  await connectDB();
  console.log('Clearing existing data...');
  await clearDatabase();

  console.log('Creating users...');

  const demo = await createUser({
    name: 'Demo Student',
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    role: 'student',
    extra: { enrollmentNumber: 'CS2021001', batchYear: 2025 },
  });

  await createUser({
    name: 'Campus Admin',
    email: 'admin@campus.edu',
    password: 'admin12345',
    role: 'admin',
  });

  const alumni1 = await createUser({
    name: 'Rahul Sharma',
    email: 'rahul.alumni@campus.edu',
    password: 'alumni1234',
    role: 'alumni',
    extra: { enrollmentNumber: 'CS2018001', batchYear: 2018, universityEmail: 'rahul@campus.edu' },
  });

  const alumni2 = await createUser({
    name: 'Priya Mehta',
    email: 'priya.alumni@campus.edu',
    password: 'alumni1234',
    role: 'alumni',
    extra: { enrollmentNumber: 'CS2019002', batchYear: 2019, universityEmail: 'priya@campus.edu' },
  });

  const faculty = await createUser({
    name: 'Dr. Anil Kumar',
    email: 'faculty@campus.edu',
    password: 'faculty123',
    role: 'faculty',
  });

  const placement = await createUser({
    name: 'Placement Officer',
    email: 'placement@campus.edu',
    password: 'placement1',
    role: 'placement',
  });

  const student2 = await createUser({
    name: 'Amit Singh',
    email: 'amit.student@campus.edu',
    password: 'student123',
    role: 'student',
    extra: { enrollmentNumber: 'CS2022002', batchYear: 2026 },
  });

  const student3 = await createUser({
    name: 'Sneha Patel',
    email: 'sneha.student@campus.edu',
    password: 'student123',
    role: 'student',
    extra: { enrollmentNumber: 'CS2023003', batchYear: 2027 },
  });

  console.log('Creating profiles...');

  await createProfile(demo, {
    department: 'Computer Science',
    course: 'B.Tech CSE',
    year: '4th Year',
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'DSA'],
    projects: [
      { title: 'Campus Network App', description: 'Full-stack placement platform', link: 'https://github.com', year: 2025 },
      { title: 'E-Learning Portal', description: 'Online course management', link: 'https://github.com', year: 2024 },
    ],
    achievements: ['Hackathon Winner 2024', 'Dean\'s List 2023'],
    socialLinks: { linkedin: 'https://linkedin.com', github: 'https://github.com' },
    location: 'Delhi, India',
  });

  await createProfile(alumni1, {
    department: 'Computer Science',
    company: 'Amazon',
    designation: 'SDE II',
    experienceYears: 5,
    location: 'Bangalore, India',
    skills: ['Java', 'AWS', 'System Design', 'Mentoring'],
    mentorshipAvailable: true,
    achievements: ['Amazon Bar Raiser', 'Campus Alumni Mentor 2023'],
  });

  await createProfile(alumni2, {
    department: 'Computer Science',
    company: 'Microsoft',
    designation: 'Software Engineer',
    experienceYears: 4,
    location: 'Hyderabad, India',
    skills: ['C#', '.NET', 'Azure', 'React'],
    mentorshipAvailable: true,
    achievements: ['Microsoft MVP Nominee'],
  });

  await createProfile(faculty, {
    department: 'Computer Science',
    designation: 'Associate Professor',
    researchAreas: ['Machine Learning', 'Distributed Systems'],
    publications: ['IEEE Paper on Campus Networks, 2022'],
    skills: ['AI', 'Research', 'Teaching'],
  });

  await createProfile(student2, {
    department: 'Computer Science',
    course: 'B.Tech CSE',
    year: '3rd Year',
    skills: ['Python', 'ML', 'TensorFlow'],
    location: 'Mumbai, India',
  });

  await createProfile(student3, {
    department: 'Information Technology',
    course: 'B.Tech IT',
    year: '2nd Year',
    skills: ['Java', 'Spring Boot', 'MySQL'],
    location: 'Pune, India',
  });

  console.log('Creating communities...');

  await Community.syncIndexes();

  const communities = await Community.insertMany([
    {
      name: 'MERN Stack Developers',
      description: 'Learn and build full-stack projects with MongoDB, Express, React, and Node.js.',
      category: 'Technology',
      tags: ['mern', 'webdev', 'javascript'],
      createdBy: demo._id,
      roles: { owner: demo._id, moderators: [demo._id] },
      memberCount: 3,
      privacy: 'public',
    },
    {
      name: 'AI & Machine Learning Club',
      description: 'Workshops, paper discussions, and ML project collaborations.',
      category: 'Technology',
      tags: ['ai', 'ml', 'data-science'],
      createdBy: faculty._id,
      roles: { owner: faculty._id, moderators: [faculty._id] },
      memberCount: 2,
      privacy: 'public',
    },
    {
      name: 'Batch 2025',
      description: 'Official batch group for graduating class of 2025.',
      category: 'Batch',
      tags: ['batch2025', 'graduation'],
      createdBy: demo._id,
      roles: { owner: demo._id, moderators: [demo._id] },
      memberCount: 2,
      privacy: 'public',
    },
    {
      name: 'Alumni Bangalore Chapter',
      description: 'Connect with alumni working in Bangalore tech companies.',
      category: 'Alumni',
      tags: ['alumni', 'bangalore', 'networking'],
      createdBy: alumni1._id,
      roles: { owner: alumni1._id, moderators: [alumni1._id, alumni2._id] },
      memberCount: 2,
      privacy: 'public',
    },
  ]);

  await CommunityMember.insertMany([
    { community: communities[0]._id, user: demo._id, role: 'owner' },
    { community: communities[0]._id, user: student2._id, role: 'member' },
    { community: communities[0]._id, user: student3._id, role: 'member' },
    { community: communities[1]._id, user: faculty._id, role: 'owner' },
    { community: communities[1]._id, user: demo._id, role: 'member' },
    { community: communities[2]._id, user: demo._id, role: 'owner' },
    { community: communities[2]._id, user: student2._id, role: 'member' },
    { community: communities[3]._id, user: alumni1._id, role: 'owner' },
    { community: communities[3]._id, user: alumni2._id, role: 'member' },
  ]);

  console.log('Creating posts & feed...');

  const posts = await Post.insertMany([
    {
      author: demo._id,
      type: 'text',
      content: 'Excited to start my final year placement journey! Looking for MERN stack internship opportunities. #placement #mern',
      hashtags: ['placement', 'mern'],
      likesCount: 2,
      commentsCount: 1,
    },
    {
      author: alumni1._id,
      type: 'job',
      content: 'Amazon is hiring SDE Interns for Summer 2026. Great opportunity for final year students!',
      jobDetails: { title: 'SDE Intern', company: 'Amazon', location: 'Bangalore', employmentType: 'Internship', skills: ['DSA', 'Java'] },
      hashtags: ['hiring', 'amazon'],
      likesCount: 3,
      commentsCount: 0,
    },
    {
      author: faculty._id,
      type: 'announcement',
      content: 'Placement drive for TCS, Infosys, and Wipro scheduled for next month. Register with the placement cell by Friday.',
      hashtags: ['placement', 'announcement'],
      likesCount: 1,
      commentsCount: 0,
    },
    {
      author: alumni2._id,
      type: 'referral',
      content: 'Microsoft is open for referrals — Backend Engineer role in Hyderabad. DM me your resume!',
      referralDetails: { title: 'Backend Engineer', company: 'Microsoft', eligibility: '2+ years experience or strong projects' },
      hashtags: ['referral', 'microsoft'],
      likesCount: 2,
      commentsCount: 1,
    },
    {
      author: student2._id,
      type: 'text',
      content: 'Just completed my ML project on campus sentiment analysis. Happy to collaborate on AI projects!',
      community: communities[1]._id,
      hashtags: ['ai', 'ml'],
      likesCount: 1,
      commentsCount: 0,
    },
    {
      author: placement._id,
      type: 'announcement',
      content: 'Scholarship applications for merit students are now open. Deadline: 30th June 2026.',
      hashtags: ['scholarship'],
      likesCount: 0,
      commentsCount: 0,
    },
  ]);

  await Comment.create({
    post: posts[0]._id,
    author: alumni1._id,
    content: 'Happy to guide you on Amazon interview prep. Connect with me!',
  });

  await Comment.create({
    post: posts[3]._id,
    author: demo._id,
    content: 'Interested! I have 2 years of project experience in Node.js.',
  });

  await Like.insertMany([
    { user: alumni1._id, targetType: 'Post', targetId: posts[0]._id },
    { user: student2._id, targetType: 'Post', targetId: posts[0]._id },
    { user: demo._id, targetType: 'Post', targetId: posts[1]._id },
    { user: student2._id, targetType: 'Post', targetId: posts[1]._id },
    { user: student3._id, targetType: 'Post', targetId: posts[1]._id },
  ]);

  console.log('Creating connections...');

  await Connection.insertMany([
    { requester: demo._id, recipient: student2._id, status: 'accepted', type: 'connection' },
    { requester: demo._id, recipient: alumni1._id, status: 'accepted', type: 'connection' },
    { requester: student3._id, recipient: demo._id, status: 'pending', type: 'connection' },
    { requester: alumni2._id, recipient: demo._id, status: 'pending', type: 'connection' },
    { requester: demo._id, recipient: alumni2._id, status: 'accepted', type: 'follow' },
  ]);

  console.log('Creating jobs...');

  const jobs = await Job.insertMany([
    {
      postedBy: alumni1._id,
      title: 'SDE Intern — Amazon',
      company: 'Amazon',
      description: '6-month internship for final year CSE students. Strong DSA and problem-solving required.',
      location: 'Bangalore',
      type: 'Internship',
      skills: ['Java', 'DSA', 'System Design'],
      salaryRange: '₹80,000/month',
      status: 'open',
    },
    {
      postedBy: placement._id,
      title: 'Graduate Trainee — TCS',
      company: 'TCS',
      description: 'Campus placement role for 2025 batch. Training provided in NQT and digital technologies.',
      location: 'Pan India',
      type: 'Full-time',
      skills: ['Programming', 'Communication'],
      salaryRange: '₹3.6 LPA',
      status: 'open',
    },
    {
      postedBy: alumni2._id,
      title: 'Frontend Developer — Startup',
      company: 'TechNova',
      description: 'React developer for early-stage product team. Remote friendly.',
      location: 'Remote',
      type: 'Full-time',
      skills: ['React', 'TypeScript', 'CSS'],
      salaryRange: '₹8-12 LPA',
      status: 'open',
      remote: true,
    },
    {
      postedBy: faculty._id,
      title: 'Research Intern — AI Lab',
      company: 'University AI Lab',
      description: 'Research internship on NLP and campus analytics.',
      location: 'On Campus',
      type: 'Internship',
      skills: ['Python', 'NLP', 'Research'],
      status: 'open',
    },
  ]);

  await JobApplication.create({
    job: jobs[0]._id,
    applicant: demo._id,
    resumeUrl: 'https://example.com/resume/demo.pdf',
    coverLetter: 'I am passionate about backend development and have built multiple MERN projects.',
    status: 'reviewing',
  });

  console.log('Creating referrals...');

  const referrals = await Referral.insertMany([
    {
      createdBy: alumni1._id,
      title: 'SDE-1 Referral — Amazon',
      company: 'Amazon',
      eligibility: '0-2 years experience, strong DSA',
      location: 'Bangalore',
      skills: ['Java', 'AWS'],
      status: 'active',
    },
    {
      createdBy: alumni2._id,
      title: 'Software Engineer — Microsoft',
      company: 'Microsoft',
      eligibility: 'Final year or 1 year experience',
      location: 'Hyderabad',
      skills: ['C#', 'Azure'],
      status: 'active',
    },
    {
      createdBy: alumni1._id,
      title: 'Data Analyst — Flipkart',
      company: 'Flipkart',
      eligibility: 'SQL, Python, statistics background',
      location: 'Bangalore',
      skills: ['SQL', 'Python', 'Analytics'],
      status: 'active',
    },
  ]);

  await ReferralApplication.insertMany([
    { referral: referrals[0]._id, applicant: demo._id, resumeUrl: 'https://example.com/resume/demo.pdf', status: 'under_review' },
    { referral: referrals[1]._id, applicant: student2._id, resumeUrl: 'https://example.com/resume/amit.pdf', status: 'pending' },
  ]);

  console.log('Creating events...');

  const events = await Event.insertMany([
    {
      title: 'Annual Alumni Meet 2026',
      description: 'Reconnect with seniors, network, and attend keynote sessions from industry leaders.',
      organizer: alumni1._id,
      category: 'Networking',
      location: 'University Auditorium',
      eventType: 'Alumni Meet',
      startAt: new Date('2026-07-15T10:00:00'),
      endAt: new Date('2026-07-15T18:00:00'),
      capacity: 500,
      attendeesCount: 2,
      status: 'published',
    },
    {
      title: 'MERN Stack Hackathon',
      description: '48-hour hackathon. Build a campus solution using MERN stack.',
      organizer: faculty._id,
      category: 'Competition',
      location: 'CS Lab Block',
      eventType: 'Hackathon',
      startAt: new Date('2026-08-01T09:00:00'),
      endAt: new Date('2026-08-03T18:00:00'),
      capacity: 100,
      attendeesCount: 1,
      status: 'published',
    },
    {
      title: 'Placement Preparation Workshop',
      description: 'Resume building, aptitude, and mock interviews with alumni mentors.',
      organizer: placement._id,
      category: 'Career',
      location: 'Placement Cell',
      eventType: 'Workshop',
      startAt: new Date('2026-06-28T14:00:00'),
      endAt: new Date('2026-06-28T17:00:00'),
      capacity: 80,
      attendeesCount: 1,
      status: 'published',
    },
    {
      title: 'AI in Education Webinar',
      description: 'Faculty-led webinar on AI tools for learning and research.',
      organizer: faculty._id,
      location: 'Online — Zoom',
      eventType: 'Webinar',
      startAt: new Date('2026-07-05T16:00:00'),
      endAt: new Date('2026-07-05T18:00:00'),
      capacity: 200,
      status: 'published',
    },
  ]);

  await EventRegistration.insertMany([
    { event: events[0]._id, user: demo._id, status: 'registered' },
    { event: events[0]._id, user: alumni2._id, status: 'registered' },
    { event: events[1]._id, user: demo._id, status: 'registered' },
    { event: events[2]._id, user: demo._id, status: 'registered' },
  ]);

  console.log('Creating mentorship...');

  await MentorshipRequest.insertMany([
    {
      student: demo._id,
      mentor: alumni1._id,
      subject: 'Amazon SDE Interview Prep',
      message: 'I need guidance on Amazon OA and technical rounds.',
      status: 'accepted',
      scheduledAt: new Date('2026-07-01T15:00:00'),
    },
    {
      student: demo._id,
      mentor: alumni2._id,
      subject: 'Resume Review for Microsoft',
      message: 'Can you review my resume for backend roles?',
      status: 'pending',
    },
    {
      student: student2._id,
      mentor: alumni1._id,
      subject: 'Career in Data Engineering',
      message: 'Want to understand path from CSE to data engineering.',
      status: 'scheduled',
      scheduledAt: new Date('2026-07-10T11:00:00'),
    },
  ]);

  console.log('Creating messages...');

  const conv1 = await Conversation.create({
    participants: [demo._id, alumni1._id],
    isGroup: false,
    lastMessage: 'Sure, I can help with your Amazon preparation!',
  });

  const conv2 = await Conversation.create({
    participants: [demo._id, student2._id],
    isGroup: false,
    lastMessage: 'Let\'s team up for the hackathon!',
  });

  await Message.insertMany([
    { conversation: conv1._id, sender: demo._id, content: 'Hello Sir, can you guide me regarding Amazon SDE interviews?', isRead: true },
    { conversation: conv1._id, sender: alumni1._id, content: 'Sure, I can help with your Amazon preparation! Let\'s schedule a call.', isRead: false },
    { conversation: conv1._id, sender: demo._id, content: 'Thank you! I am available this weekend.', isRead: true },
    { conversation: conv2._id, sender: student2._id, content: 'Hey, want to form a team for the MERN hackathon?', isRead: true },
    { conversation: conv2._id, sender: demo._id, content: 'Let\'s team up for the hackathon!', isRead: false },
  ]);

  console.log('Creating notifications...');

  await Notification.insertMany([
    { recipient: demo._id, actor: student3._id, type: 'connection', title: 'New connection request', body: 'Sneha Patel sent you a connection request', read: false },
    { recipient: demo._id, actor: alumni2._id, type: 'connection', title: 'New connection request', body: 'Priya Mehta sent you a connection request', read: false },
    { recipient: demo._id, actor: alumni1._id, type: 'mentor', title: 'Mentorship accepted', body: 'Rahul Sharma accepted your mentorship request', read: true },
    { recipient: demo._id, actor: placement._id, type: 'event', title: 'Event reminder', body: 'Placement Preparation Workshop starts on 28 June', read: false },
    { recipient: demo._id, actor: alumni1._id, type: 'job', title: 'Job application update', body: 'Your Amazon SDE Intern application is under review', read: false },
    { recipient: demo._id, actor: alumni1._id, type: 'referral', title: 'Referral update', body: 'Your Amazon referral application is under review', read: false },
    { recipient: demo._id, actor: alumni1._id, type: 'message', title: 'New message', body: 'Sure, I can help with your Amazon preparation!', read: false },
    { recipient: demo._id, actor: faculty._id, type: 'announcement', title: 'Placement drive announced', body: 'TCS, Infosys, Wipro drive next month', read: true },
  ]);

  console.log('Creating career resources...');

  await Resource.syncIndexes();

  await Resource.insertMany([
    { title: 'Top 50 DSA Interview Questions', description: 'Curated list for product company interviews.', category: 'Interview', type: 'pdf', url: 'https://example.com/dsa-questions.pdf', createdBy: faculty._id, tags: ['dsa', 'interview'] },
    { title: 'MERN Stack Career Roadmap', description: 'Step-by-step guide from beginner to job-ready.', category: 'Career Roadmap', type: 'link', url: 'https://roadmap.sh/full-stack', createdBy: placement._id, tags: ['mern', 'roadmap'] },
    { title: 'Resume Template — Fresher CSE', description: 'ATS-friendly resume template for campus placements.', category: 'Resume', type: 'template', url: 'https://example.com/resume-template.docx', createdBy: placement._id, tags: ['resume', 'placement'] },
    { title: 'Aptitude Mock Test — Set 1', description: '30 questions, 30 minutes — TCS NQT pattern.', category: 'Mock Test', type: 'link', url: 'https://example.com/mock-test-1', createdBy: placement._id, tags: ['aptitude', 'nqt'] },
    { title: 'System Design Basics', description: 'Introduction to scalable system design for interviews.', category: 'Coding', type: 'article', url: 'https://example.com/system-design', createdBy: alumni1._id, tags: ['system-design'] },
    { title: 'Behavioral Interview Guide', description: 'STAR method and common HR questions.', category: 'Career Guide', type: 'pdf', url: 'https://example.com/behavioral-guide.pdf', createdBy: faculty._id, tags: ['hr', 'interview'] },
  ]);

  console.log('\n✅ Seed completed successfully!\n');
  console.log('══════════════════════════════════════════');
  console.log('  DEMO LOGIN (main account)');
  console.log('  Email:    demo21@yopmail.com');
  console.log('  Password: 123456');
  console.log('  Role:     student');
  console.log('══════════════════════════════════════════');
  console.log('  Other test accounts (password in seed):');
  console.log('  admin@campus.edu       / admin12345');
  console.log('  rahul.alumni@campus.edu / alumni1234');
  console.log('  faculty@campus.edu     / faculty123');
  console.log('  placement@campus.edu     / placement1');
  console.log('══════════════════════════════════════════\n');

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
