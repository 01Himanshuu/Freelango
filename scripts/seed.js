/**
 * scripts/seed.js
 * Seeds 30 realistic Indian freelancer profiles into MongoDB.
 * Run: npm run seed
 *
 * Creates both User + Freelancer documents, generates HuggingFace
 * embeddings for each (with retry), and stores 384-dim vectors.
 */

const { MongoClient, ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");
const https = require("https");

const MONGODB_URI   = process.env.MONGODB_URI;
const HF_API_KEY    = process.env.HUGGINGFACE_API_KEY;
const DB_NAME       = "freelango";
const HF_MODEL_URL  =
  "https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2";

if (!MONGODB_URI) { console.error("❌ MONGODB_URI not set"); process.exit(1); }

// ─── Seed profiles ────────────────────────────────────────────────────────────

const FREELANCERS = [
  // Web Developers (6)
  {
    name: "Rohan Sharma", email: "rohan.sharma@freelango.seed",
    title: "Senior MERN Stack Developer",
    bio: "I build scalable full-stack web applications using MongoDB, Express, React, and Node.js. Worked with 20+ startups across India to launch their MVPs. I write clean, maintainable code and love solving complex backend problems.",
    skills: ["React", "Node.js", "MongoDB", "Express", "TypeScript", "Redux"],
    hourlyRate: 2500, location: "Bangalore, India", experience: 5,
    githubUrl: "https://github.com/rohansharma", category: "Web Dev",
    rating: 4.9, completedProjects: 42,
  },
  {
    name: "Priya Patel", email: "priya.patel@freelango.seed",
    title: "React & Next.js Developer",
    bio: "Frontend specialist with 4 years of experience building pixel-perfect, high-performance web apps. I specialise in Next.js 14 App Router, Tailwind CSS, and TypeScript. Available for both short sprints and long-term contracts.",
    skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GraphQL"],
    hourlyRate: 2000, location: "Mumbai, India", experience: 4,
    githubUrl: "https://github.com/priyapatel", category: "Web Dev",
    rating: 4.8, completedProjects: 31,
  },
  {
    name: "Amit Kumar", email: "amit.kumar@freelango.seed",
    title: "Full Stack Developer (React + Node)",
    bio: "Passionate full-stack developer from Hyderabad with expertise in building REST APIs and React SPAs. Comfortable with AWS deployment, Docker, and CI/CD pipelines. Let's build something great together.",
    skills: ["React", "Node.js", "PostgreSQL", "AWS", "Docker", "REST APIs"],
    hourlyRate: 1800, location: "Hyderabad, India", experience: 3,
    githubUrl: "https://github.com/amitkumar", category: "Web Dev",
    rating: 4.7, completedProjects: 25,
  },
  {
    name: "Divya Menon", email: "divya.menon@freelango.seed",
    title: "Frontend Developer & UI Engineer",
    bio: "I turn Figma designs into responsive, accessible React components. Expert in animations with Framer Motion, performance optimisation, and cross-browser compatibility. Based in Pune, working globally.",
    skills: ["React", "JavaScript", "CSS", "Framer Motion", "Webpack", "Figma"],
    hourlyRate: 1500, location: "Pune, India", experience: 3,
    portfolioUrl: "https://divyamenon.dev", category: "Web Dev",
    rating: 4.6, completedProjects: 19,
  },
  {
    name: "Vikram Singh", email: "vikram.singh@freelango.seed",
    title: "Backend Developer — Node.js & Python",
    bio: "Backend engineer specialising in high-traffic APIs, microservices, and database optimisation. Built systems handling 1M+ requests/day. Strong in Node.js, Python FastAPI, Redis caching, and MongoDB aggregation pipelines.",
    skills: ["Node.js", "Python", "FastAPI", "Redis", "MongoDB", "Microservices"],
    hourlyRate: 2200, location: "Delhi, India", experience: 6,
    githubUrl: "https://github.com/vikramsingh", category: "Web Dev",
    rating: 4.9, completedProjects: 55,
  },
  {
    name: "Neha Gupta", email: "neha.gupta@freelango.seed",
    title: "MERN Stack Developer (Remote)",
    bio: "Freelance MERN developer working remotely for clients across India, US, and UK. Specialise in e-commerce platforms, dashboards, and SaaS products. Quick turnaround, clear communication, and on-time delivery.",
    skills: ["MongoDB", "Express", "React", "Node.js", "Stripe", "Firebase"],
    hourlyRate: 1200, location: "Remote", experience: 2,
    githubUrl: "https://github.com/nehagupta", category: "Web Dev",
    rating: 4.5, completedProjects: 14,
  },

  // Designers (5)
  {
    name: "Ananya Iyer", email: "ananya.iyer@freelango.seed",
    title: "UI/UX Designer — Product & Mobile",
    bio: "Product designer with 5 years creating user-centred digital experiences. I work across the full design process — research, wireframes, prototyping, and final UI. Proficient in Figma, Principle, and design systems.",
    skills: ["Figma", "UI Design", "UX Research", "Prototyping", "Design Systems", "Sketch"],
    hourlyRate: 2000, location: "Bangalore, India", experience: 5,
    portfolioUrl: "https://ananyaiyer.design", category: "Design",
    rating: 5.0, completedProjects: 38,
  },
  {
    name: "Karthik Reddy", email: "karthik.reddy@freelango.seed",
    title: "Brand Identity & Logo Designer",
    bio: "I help Indian startups build strong visual identities. From logo design to full brand guidelines, I deliver professional, scalable branding that resonates with your audience. 200+ logos delivered across 6 years.",
    skills: ["Logo Design", "Brand Identity", "Illustrator", "Photoshop", "InDesign"],
    hourlyRate: 1800, location: "Hyderabad, India", experience: 6,
    portfolioUrl: "https://karthikdesigns.in", category: "Design",
    rating: 4.9, completedProjects: 210,
  },
  {
    name: "Pooja Sharma", email: "pooja.sharma@freelango.seed",
    title: "Senior UI/UX & Product Designer",
    bio: "Ex-Flipkart designer now freelancing. I bring enterprise-grade UX thinking to startups. Specialise in complex dashboards, B2B SaaS products, and mobile apps. Available for retainer contracts.",
    skills: ["Figma", "Product Design", "UX Strategy", "Wireframing", "User Testing"],
    hourlyRate: 2500, location: "Mumbai, India", experience: 7,
    portfolioUrl: "https://poojasharma.design", category: "Design",
    rating: 4.8, completedProjects: 29,
  },
  {
    name: "Arjun Nair", email: "arjun.nair@freelango.seed",
    title: "Logo & Graphic Designer",
    bio: "Creative graphic designer from Kochi specialising in logos, social media creatives, and print design. Affordable pricing for startups and small businesses. Fast delivery within 48 hours for most projects.",
    skills: ["Logo Design", "Canva Pro", "Photoshop", "Illustrator", "Social Media Graphics"],
    hourlyRate: 1000, location: "Kochi, India", experience: 2,
    portfolioUrl: "https://arjunnair.art", category: "Design",
    rating: 4.6, completedProjects: 87,
  },
  {
    name: "Shreya Kapoor", email: "shreya.kapoor@freelango.seed",
    title: "Graphic Designer & Visual Storyteller",
    bio: "Delhi-based graphic designer with a passion for clean, modern aesthetics. Specialise in brand collateral, pitch decks, and infographics. Worked with 30+ D2C brands to create compelling visual content.",
    skills: ["Graphic Design", "Illustrator", "InDesign", "Pitch Decks", "Infographics"],
    hourlyRate: 800, location: "Delhi, India", experience: 3,
    portfolioUrl: "https://shreyakapoor.in", category: "Design",
    rating: 4.7, completedProjects: 63,
  },

  // Video Editors (5)
  {
    name: "Rahul Verma", email: "rahul.verma@freelango.seed",
    title: "YouTube Video Editor & Content Creator",
    bio: "Professional YouTube editor with 4 years of experience. Have edited for channels with 100K–2M subscribers. Expert in storytelling, pacing, and retention-optimised cuts. Premiere Pro and DaVinci Resolve workflows.",
    skills: ["Premiere Pro", "DaVinci Resolve", "YouTube Editing", "Color Grading", "Motion Graphics"],
    hourlyRate: 1500, location: "Mumbai, India", experience: 4,
    portfolioUrl: "https://rahulverma.video", category: "Video",
    rating: 4.8, completedProjects: 120,
  },
  {
    name: "Kavya Krishnan", email: "kavya.krishnan@freelango.seed",
    title: "Reels & Short-Form Video Editor",
    bio: "Instagram Reels and YouTube Shorts specialist. I create viral-worthy short content with trendy transitions, music sync, and text animations. Turnaround in 24 hours. Perfect for influencers and D2C brands.",
    skills: ["CapCut", "Premiere Pro", "Instagram Reels", "YouTube Shorts", "Transitions"],
    hourlyRate: 1200, location: "Bangalore, India", experience: 2,
    portfolioUrl: "https://kavyaedits.in", category: "Video",
    rating: 4.7, completedProjects: 340,
  },
  {
    name: "Saurabh Joshi", email: "saurabh.joshi@freelango.seed",
    title: "Corporate & Product Video Editor",
    bio: "Specialise in corporate explainer videos, product demos, and training content. Work with teams at Tata, Infosys, and multiple funded startups. Deliver polished, boardroom-ready edits with tight deadlines.",
    skills: ["After Effects", "Premiere Pro", "Corporate Video", "Explainer Videos", "3D Animation"],
    hourlyRate: 2000, location: "Pune, India", experience: 6,
    portfolioUrl: "https://saurabhjoshi.co", category: "Video",
    rating: 4.9, completedProjects: 78,
  },
  {
    name: "Meena Pillai", email: "meena.pillai@freelango.seed",
    title: "Motion Graphics & Animation Designer",
    bio: "After Effects specialist creating stunning motion graphics, logo animations, and title sequences. Based in Chennai. Work with ad agencies, OTT platforms, and streaming channels across South India.",
    skills: ["After Effects", "Motion Graphics", "Logo Animation", "2D Animation", "Cinema 4D"],
    hourlyRate: 1800, location: "Chennai, India", experience: 5,
    portfolioUrl: "https://meenapillai.art", category: "Video",
    rating: 4.8, completedProjects: 95,
  },
  {
    name: "Aditya Sharma", email: "aditya.sharma@freelango.seed",
    title: "Wedding & Event Videographer",
    bio: "Cinematic wedding and event videographer based in Delhi. Drone-certified. Shoot and edit luxury weddings, corporate events, and product launches. Cinema-grade output with same-week delivery for highlights.",
    skills: ["Videography", "Drone Filming", "Wedding Films", "DaVinci Resolve", "Colour Grading"],
    hourlyRate: 2500, location: "Delhi, India", experience: 7,
    portfolioUrl: "https://adityafilms.in", category: "Video",
    rating: 4.9, completedProjects: 150,
  },

  // Digital Marketers (4)
  {
    name: "Prateek Agarwal", email: "prateek.agarwal@freelango.seed",
    title: "SEO Specialist & Growth Marketer",
    bio: "SEO specialist with a track record of ranking 50+ websites on Page 1 of Google. Worked with e-commerce, SaaS, and local businesses. Expert in technical SEO, link building, and content strategy.",
    skills: ["SEO", "Google Search Console", "Ahrefs", "Technical SEO", "Content Strategy", "Link Building"],
    hourlyRate: 1500, location: "Remote", experience: 5,
    portfolioUrl: "https://prateekseo.in", category: "Marketing",
    rating: 4.8, completedProjects: 60,
  },
  {
    name: "Sunita Rao", email: "sunita.rao@freelango.seed",
    title: "Social Media Manager & Strategist",
    bio: "Managing social media for 15+ brands simultaneously. Grew a D2C skincare brand from 2K to 200K Instagram followers in 8 months. Expert in content calendars, community management, and viral campaigns.",
    skills: ["Instagram", "LinkedIn", "Social Media Strategy", "Content Creation", "Community Management"],
    hourlyRate: 1200, location: "Mumbai, India", experience: 4,
    portfolioUrl: "https://sunitarao.in", category: "Marketing",
    rating: 4.7, completedProjects: 48,
  },
  {
    name: "Manish Kumar", email: "manish.kumar@freelango.seed",
    title: "Google & Meta Ads Specialist",
    bio: "Performance marketing expert managing ₹50L+ monthly ad budgets for e-commerce and lead-gen clients. Certified in Google Ads, Meta Blueprint, and HubSpot. Consistently deliver 3-5x ROAS.",
    skills: ["Google Ads", "Meta Ads", "Performance Marketing", "ROAS Optimisation", "Landing Pages"],
    hourlyRate: 2000, location: "Delhi, India", experience: 6,
    portfolioUrl: "https://manishads.com", category: "Marketing",
    rating: 4.9, completedProjects: 72,
  },
  {
    name: "Ritu Jain", email: "ritu.jain@freelango.seed",
    title: "Content Marketing & Brand Strategist",
    bio: "I help B2B SaaS companies generate inbound leads through content marketing. Build editorial strategies, write long-form content, and manage content teams. Ex-Razorpay marketing team member.",
    skills: ["Content Marketing", "SEO Writing", "Email Marketing", "HubSpot", "B2B Marketing"],
    hourlyRate: 1800, location: "Bangalore, India", experience: 5,
    portfolioUrl: "https://ritujain.co", category: "Marketing",
    rating: 4.8, completedProjects: 33,
  },

  // Writers (4)
  {
    name: "Akshay Bhatt", email: "akshay.bhatt@freelango.seed",
    title: "Technical Writer & Documentation Expert",
    bio: "Technical writer with 4 years creating API docs, developer guides, and product documentation for SaaS companies. Write clear, structured content developers actually enjoy reading. Tools: Notion, Docusaurus, Markdown.",
    skills: ["Technical Writing", "API Documentation", "Docusaurus", "Markdown", "Developer Docs"],
    hourlyRate: 1000, location: "Hyderabad, India", experience: 4,
    portfolioUrl: "https://akshaybhatt.me", category: "Writing",
    rating: 4.7, completedProjects: 41,
  },
  {
    name: "Deepa Nair", email: "deepa.nair@freelango.seed",
    title: "Content Writer & Blogger",
    bio: "Versatile content writer specialising in lifestyle, health, technology, and finance niches. Written for Times of India, YourStory, and Inc42. SEO-optimised articles with natural, engaging prose.",
    skills: ["Blog Writing", "SEO Content", "Article Writing", "Copywriting", "Research"],
    hourlyRate: 800, location: "Remote", experience: 3,
    portfolioUrl: "https://deepanair.blog", category: "Writing",
    rating: 4.6, completedProjects: 200,
  },
  {
    name: "Vivek Pandey", email: "vivek.pandey@freelango.seed",
    title: "Copywriter & Brand Voice Specialist",
    bio: "Conversion-focused copywriter who writes landing pages, email sequences, and ad copy that sells. Helped 10+ D2C brands increase conversion rates by 20-40%. I understand Indian consumer psychology deeply.",
    skills: ["Copywriting", "Landing Pages", "Email Sequences", "Ad Copy", "Brand Voice"],
    hourlyRate: 1200, location: "Mumbai, India", experience: 4,
    portfolioUrl: "https://vivekwrites.in", category: "Writing",
    rating: 4.8, completedProjects: 55,
  },
  {
    name: "Radhika Menon", email: "radhika.menon@freelango.seed",
    title: "UX Writer & Product Copywriter",
    bio: "Specialise in UX writing, microcopy, and in-app content for product teams. Write error messages, onboarding flows, tooltips, and empty states that guide users naturally. Work closely with designers and PMs.",
    skills: ["UX Writing", "Microcopy", "Product Content", "User Onboarding", "A/B Testing"],
    hourlyRate: 1500, location: "Bangalore, India", experience: 5,
    portfolioUrl: "https://radhikamenon.co", category: "Writing",
    rating: 4.9, completedProjects: 29,
  },

  // Data Scientists (3)
  {
    name: "Siddharth Rao", email: "siddharth.rao@freelango.seed",
    title: "Data Scientist & ML Engineer",
    bio: "Data scientist with expertise in building end-to-end ML pipelines, recommendation systems, and NLP models. Published researcher. Work with Python, PyTorch, scikit-learn, and deploy on AWS SageMaker.",
    skills: ["Python", "Machine Learning", "PyTorch", "NLP", "scikit-learn", "AWS SageMaker"],
    hourlyRate: 3000, location: "Bangalore, India", experience: 5,
    githubUrl: "https://github.com/siddharthrao", category: "Data Science",
    rating: 4.9, completedProjects: 22,
  },
  {
    name: "Anjali Sharma", email: "anjali.sharma@freelango.seed",
    title: "ML Engineer & AI Consultant",
    bio: "Remote ML engineer helping startups integrate AI into their products. Built LLM-powered features, computer vision pipelines, and predictive analytics dashboards. Ex-Amazon ML team. Available for consulting calls.",
    skills: ["Python", "TensorFlow", "LLMs", "Computer Vision", "Data Engineering", "Pandas"],
    hourlyRate: 2500, location: "Remote", experience: 6,
    githubUrl: "https://github.com/anjalisharma", category: "Data Science",
    rating: 5.0, completedProjects: 18,
  },
  {
    name: "Kunal Mehta", email: "kunal.mehta@freelango.seed",
    title: "Data Analyst & BI Dashboard Developer",
    bio: "Turn raw data into actionable insights. Build Power BI, Tableau, and Metabase dashboards for operations and marketing teams. Expert in SQL, Python, and statistical analysis. Based in Hyderabad.",
    skills: ["Python", "SQL", "Power BI", "Tableau", "Data Analysis", "Excel"],
    hourlyRate: 2000, location: "Hyderabad, India", experience: 4,
    portfolioUrl: "https://kunalmehta.in", category: "Data Science",
    rating: 4.7, completedProjects: 35,
  },

  // Mobile Developers (3)
  {
    name: "Arun Nambiar", email: "arun.nambiar@freelango.seed",
    title: "React Native Developer — iOS & Android",
    bio: "React Native specialist building cross-platform mobile apps for 4 years. Delivered 15+ apps on both Play Store and App Store. Strong in navigation, animations, push notifications, and native module integration.",
    skills: ["React Native", "iOS", "Android", "TypeScript", "Firebase", "App Store Deployment"],
    hourlyRate: 2500, location: "Bangalore, India", experience: 4,
    githubUrl: "https://github.com/arunnambiar", category: "Mobile Dev",
    rating: 4.8, completedProjects: 18,
  },
  {
    name: "Preeti Singh", email: "preeti.singh@freelango.seed",
    title: "Flutter Developer — Beautiful Mobile UIs",
    bio: "Flutter developer who obsesses over smooth animations and pixel-perfect UI. Built apps for fintech, edtech, and healthcare clients. State management with Riverpod and BLoC. Backend integration with Node.js and Firebase.",
    skills: ["Flutter", "Dart", "Firebase", "Riverpod", "BLoC", "REST APIs"],
    hourlyRate: 2000, location: "Pune, India", experience: 3,
    githubUrl: "https://github.com/preetisingh", category: "Mobile Dev",
    rating: 4.7, completedProjects: 12,
  },
  {
    name: "Mohit Aggarwal", email: "mohit.aggarwal@freelango.seed",
    title: "React Native & Expo Developer",
    bio: "Build fast, scalable React Native apps using Expo workflow. Specialise in B2C consumer apps with complex UX, real-time features via WebSockets, and payment integration (Razorpay, Stripe). Delhi-based, IST timezone.",
    skills: ["React Native", "Expo", "Razorpay", "WebSockets", "Redux Toolkit", "Node.js"],
    hourlyRate: 1800, location: "Delhi, India", experience: 3,
    githubUrl: "https://github.com/mohitaggarwal", category: "Mobile Dev",
    rating: 4.6, completedProjects: 9,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function generateEmbedding(text, attempt = 0) {
  if (!HF_API_KEY) return null;

  return new Promise((resolve) => {
    const body = JSON.stringify({ inputs: text });
    const options = {
      method: "POST",
      hostname: "api-inference.huggingface.co",
      path: "/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2",
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", async () => {
        if (res.statusCode === 503 && attempt < 3) {
          let wait = 10000;
          try { wait = (JSON.parse(data).estimated_time || 10) * 1000 + 500; } catch {}
          console.log(`  ⏳ Model loading, waiting ${Math.round(wait/1000)}s...`);
          await sleep(Math.min(wait, 25000));
          resolve(await generateEmbedding(text, attempt + 1));
        } else if (res.statusCode === 429 && attempt < 3) {
          console.log(`  ⏳ Rate limited, backing off...`);
          await sleep(2000 * (attempt + 1));
          resolve(await generateEmbedding(text, attempt + 1));
        } else if (res.statusCode === 200) {
          try {
            const parsed = JSON.parse(data);
            resolve(Array.isArray(parsed[0]) ? parsed[0] : parsed);
          } catch { resolve(null); }
        } else {
          console.log(`  ⚠️  HF error ${res.statusCode} — skipping embedding`);
          resolve(null);
        }
      });
    });

    req.on("error", () => resolve(null));
    req.setTimeout(35000, () => { req.destroy(); resolve(null); });
    req.write(body);
    req.end();
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Freelango Seed Script\n");

  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  console.log("✅ Connected to MongoDB\n");

  const db          = client.db(DB_NAME);
  const usersCol    = db.collection("users");
  const freelsCol   = db.collection("freelancers");

  // Remove existing seed data
  const deleted = await usersCol.deleteMany({ email: /@freelango\.seed$/ });
  await freelsCol.deleteMany({});
  if (deleted.deletedCount > 0) {
    console.log(`🗑️  Removed ${deleted.deletedCount} previous seed users\n`);
  }

  // Common password hash for all seed users ("Seed@1234")
  console.log("🔐 Hashing seed password...");
  const passwordHash = await bcrypt.hash("Seed@1234", 10);
  console.log("✅ Password hashed\n");

  let inserted = 0;

  for (const f of FREELANCERS) {
    process.stdout.write(`👤 ${f.name} (${f.category})... `);

    // 1. Create User
    const userId = new ObjectId();
    await usersCol.insertOne({
      _id:          userId,
      name:         f.name,
      email:        f.email,
      passwordHash,
      role:         "freelancer",
      avatarUrl:    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(f.name)}`,
      createdAt:    new Date(),
      updatedAt:    new Date(),
    });

    // 2. Build embedding text
    const embText = `${f.title}. ${f.bio}. Skills: ${f.skills.join(", ")}. Location: ${f.location}.`;

    // 3. Generate embedding
    const embedding = await generateEmbedding(embText);

    // 4. Create Freelancer
    await freelsCol.insertOne({
      _id:               new ObjectId(),
      userId,
      title:             f.title,
      bio:               f.bio,
      skills:            f.skills,
      hourlyRate:        f.hourlyRate,
      location:          f.location,
      experience:        f.experience,
      portfolioUrl:      f.portfolioUrl || null,
      githubUrl:         f.githubUrl || null,
      linkedinUrl:       null,
      avatarUrl:         `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(f.name)}`,
      isAvailable:       true,
      totalReviews:      f.completedProjects,
      averageRating:     f.rating,
      embedding:         embedding,
      createdAt:         new Date(),
      updatedAt:         new Date(),
    });

    inserted++;
    console.log(embedding ? `✅ (embedding: ${embedding.length}d)` : `✅ (no embedding)`);

    // Small delay to avoid HF rate limits
    await sleep(300);
  }

  console.log(`\n🎉 Seeded ${inserted} freelancers successfully!`);
  console.log(`📊 Check in Compass → freelango → freelancers\n`);

  await client.close();
}

main().catch((err) => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
