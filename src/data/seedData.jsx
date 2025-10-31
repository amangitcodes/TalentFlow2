// src/data/seedData.js
import db from "./db";

/**
 * Seeds the DB with:
 *  - 25 varied jobs (with company, description, location, jobType, requirements, tags)
 *  - 1000 candidates (linked to random jobs, each with timeline)
 *  - 3 sample assessments (attached to first 3 jobs)
 *
 * Runs only if DB is empty.
 */

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sampleRequirements(title) {
  const map = {
    "Frontend Engineer": ["React", "Redux", "HTML", "CSS", "Unit Tests"],
    "Backend Developer": ["Node.js", "Express", "REST APIs", "SQL"],
    "Full Stack Developer": ["React", "Node.js", "MongoDB", "CI/CD"],
    "UI/UX Designer": ["Figma", "User Research", "Prototyping"],
    "DevOps Engineer": ["AWS", "Docker", "Kubernetes", "CI/CD"],
    "Data Scientist": ["Python", "Pandas", "ML", "Statistics"],
    "Mobile App Developer": ["Flutter", "Dart", "iOS/Android"],
    "Security Engineer": ["Pen-testing", "Vulnerability Assessment"],
    "QA Tester": ["Selenium", "Automation", "Test Plans"],
    "Product Manager": ["Roadmapping", "Stakeholder Mgmt", "Agile"],
  };
  return map[title] || ["Team Player"];
}

export async function seedIfNeeded() {
  const jobsCount = await db.jobs.count();
  if (jobsCount > 0) return;

  /* ----------------------------- JOBS ----------------------------- */
  const jobTitles = [
    "Frontend Engineer",
    "Backend Developer",
    "Full Stack Developer",
    "UI/UX Designer",
    "DevOps Engineer",
    "Data Scientist",
    "Mobile App Developer",
    "Security Engineer",
    "QA Tester",
    "Product Manager",
  ];

  const jobTags = {
    "Frontend Engineer": ["React", "Redux", "HTML", "CSS", "Unit Tests"],
    "Backend Developer": ["Node.js", "Express", "API", "Database"],
    "Full Stack Developer": ["React", "Node.js", "MongoDB", "REST"],
    "UI/UX Designer": ["Figma", "Wireframes", "Prototyping"],
    "DevOps Engineer": ["AWS", "Docker", "CI/CD"],
    "Data Scientist": ["Python", "ML", "Data Analysis"],
    "Mobile App Developer": ["Flutter", "React Native"],
    "Security Engineer": ["Cybersecurity", "Audit", "Testing"],
    "QA Tester": ["Automation", "Jest", "Selenium"],
    "Product Manager": ["Agile", "Roadmap", "Leadership"],
  };

  const companies = [
    "Google", "Amazon", "Microsoft", "Netflix", "Airbnb",
    "Spotify", "Meta", "Stripe", "Atlassian", "Shopify",
  ];

  const locations = [
    "San Francisco, CA", "New York, NY", "London, UK", "Berlin, Germany",
    "Bangalore, India", "Toronto, Canada", "Singapore", "Sydney, Australia",
  ];

  const jobTypes = ["Full-time", "Part-time", "Remote", "Contract"];

  // Create 25 sample jobs
  const jobs = Array.from({ length: 25 }).map((_, i) => {
    const title = jobTitles[i % jobTitles.length];
    const company = companies[i % companies.length];
    const location = locations[i % locations.length];
    const jobType = jobTypes[i % jobTypes.length];
    const tags = jobTags[title] || ["General"];
    const description = `We are looking for a passionate ${title} to join our team at ${company}. You will work on exciting projects and collaborate with talented professionals to build scalable and high-quality solutions.`;

    return {
      title,
      company,
      description,
      location,
      jobType,
      tags,
      requirements: sampleRequirements(title),
      status: i % 6 === 0 ? "archived" : "active",
      order: i,
      createdAt: new Date().toISOString(),
    };
  });

  // ⚙️ Get inserted job IDs
  const jobIds = await db.jobs.bulkAdd(jobs, { allKeys: true });
  const jobIdArray = Array.isArray(jobIds) ? jobIds : [jobIds];
  console.log(`✅ Seeded ${jobs.length} jobs`);

  /* -------------------------- CANDIDATES -------------------------- */
  const firstNames = [
    "Aarav", "Ananya", "Ethan", "Olivia", "Liam", "Emma", "Noah", "Sophia",
    "Mia", "Isabella", "Lucas", "Ava", "Arjun", "Riya", "Nathan", "Grace",
    "Aarohi", "William", "Chloe", "Benjamin", "Mason", "Layla", "Aiden", "Zoe",
    "Karan", "Neha", "Dev", "Saanvi", "Ishaan", "Priya",
  ];

  const lastNames = [
    "Sharma", "Patel", "Gupta", "Singh", "Kumar", "Verma", "Brown", "Johnson",
    "Williams", "Jones", "Taylor", "Davis", "Miller", "Wilson", "Moore",
    "Anderson", "Thomas", "Jackson", "White", "Harris", "Martin", "Thompson",
    "Garcia", "Martinez", "Robinson", "Clark", "Rodriguez", "Lewis", "Lee", "Walker",
  ];

  const stages = ["applied", "screen", "tech", "Interview", "hired", "rejected"];
  const candidatePromises = [];

  for (let i = 1; i <= 1000; i++) {
    const first = randomFrom(firstNames);
    const last = randomFrom(lastNames);
    const fullName = `${first} ${last}`;
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${Math.floor(
      Math.random() * 100
    )}@example.com`;
    const contact = `+1-${Math.floor(6000000000 + Math.random() * 3999999999)}`;
    const jobId = randomFrom(jobIdArray);
    const stage = randomFrom(stages);

    // Build a simple timeline (3 entries: created, screening, current)
    const now = Date.now();
    const timeline = [
      {
        stage: "applied",
        at: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
        note: "Candidate created",
      },
      {
        stage: "screen",
        at: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
        note: "Screening round started",
      },
      {
        stage,
        at: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
        note: `Moved to ${stage} stage`,
      },
    ];

    candidatePromises.push(
      db.candidates.add({
        name: fullName,
        email,
        contact,
        jobId,
        stage,
        experience: Math.floor(Math.random() * 10) + 1,
        skills: randomFrom([
          ["React", "JavaScript", "CSS"],
          ["Node.js", "Express", "MongoDB"],
          ["Python", "Django", "SQL"],
          ["AWS", "Docker", "CI/CD"],
          ["Java", "Spring Boot", "Microservices"],
          ["Flutter", "Firebase", "Mobile Dev"],
        ]),
        createdAt: new Date(Date.now() - i * 3600000).toISOString(),
        timeline, // ✅ added timeline array
      })
    );
  }

  await Promise.all(candidatePromises);
  console.log(`✅ Seeded ${candidatePromises.length} realistic candidates with timeline`);

 /* -------------------------- ASSESSMENTS -------------------------- */
  const assessments = [
    {
      title: "Assessment for Marketing Manager",
      description:
        "Evaluate candidates’ marketing knowledge, creativity, and analytical skills.",
      sections: [
        {
          title: "Marketing Basics",
          questions: [
            {
              id: "q1",
              type: "single",
              text: "Which of the following is part of the 4Ps of marketing?",
              options: ["Product", "Pricing", "Promotion", "All of the above"],
              required: true,
            },
            {
              id: "q2",
              type: "long",
              text: "Describe a campaign you ran that improved brand awareness.",
              required: true,
            },
          ],
        },
        {
          title: "Strategy & Analytics",
          questions: [
            {
              id: "q3",
              type: "numeric",
              text: "What is your average campaign ROI (in %)?",
              min: 0,
              max: 500,
              required: false,
            },
            {
              id: "q4",
              type: "short",
              text: "Which analytics tools do you use frequently?",
              required: true,
            },
          ],
        },
      ],
    },
    {
      title: "Assessment for Business Analyst",
      description:
        "Test analytical reasoning, communication, and data modeling understanding.",
      sections: [
        {
          title: "Problem Solving",
          questions: [
            {
              id: "q1",
              type: "short",
              text: "Explain how you handle incomplete requirements in a project.",
              required: true,
            },
            {
              id: "q2",
              type: "single",
              text: "Which technique is used for root cause analysis?",
              options: ["Pareto", "Ishikawa", "5 Whys", "All of these"],
              required: true,
            },
          ],
        },
        {
          title: "Tools & Techniques",
          questions: [
            {
              id: "q3",
              type: "multi",
              text: "Which tools do you use for process modeling?",
              options: ["Lucidchart", "Visio", "Draw.io", "Miro"],
              required: false,
            },
          ],
        },
      ],
    },
    {
      title: "Assessment for Project Manager",
      description:
        "Assess leadership, risk management, and communication skills.",
      sections: [
        {
          title: "Leadership",
          questions: [
            {
              id: "q1",
              type: "short",
              text: "How do you motivate team members under pressure?",
              required: true,
            },
            {
              id: "q2",
              type: "long",
              text: "Describe a conflict you resolved within your team.",
              required: true,
            },
          ],
        },
        {
          title: "Project Planning",
          questions: [
            {
              id: "q3",
              type: "single",
              text: "Which methodology do you prefer?",
              options: ["Agile", "Waterfall", "Scrum", "Kanban"],
              required: true,
            },
            {
              id: "q4",
              type: "numeric",
              text: "How many projects have you managed in the last year?",
              min: 0,
              max: 100,
              required: false,
            },
          ],
        },
      ],
    },
  ];

  // ✅ Store in the correct format Dexie expects
  const allJobs = await db.jobs.toArray();
  for (let i = 0; i < Math.min(3, allJobs.length); i++) {
    await db.assessments.put({
      jobId: allJobs[i].id.toString(),
      title: assessments[i].title,
      description: assessments[i].description,
      sections: assessments[i].sections,
      createdAt: new Date().toISOString(),
    });
  }

  console.log(`✅ Seeded DB with:
  - ${jobs.length} jobs
  - ${candidatePromises.length} candidates
  - ${assessments.length} assessments`);
}
