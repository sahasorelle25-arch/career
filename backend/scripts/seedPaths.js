const mongoose = require('mongoose');
const Career = require('../models/Career');
const Path = require('../models/Path');
require('dotenv').config();

const seedPaths = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');

    const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/career-compass';
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB Connected');

    // ================================
    // SEED CONTROL - CLEAR OLD DATA
    // ================================
    console.log('🧹 Removing previously seeded paths...');
    const deleted = await Path.deleteMany({});
    console.log(`✅ ${deleted.deletedCount} old paths removed`);

    // Fetch existing careers
    const careers = await Career.find();
    console.log(`📊 Found ${careers.length} careers to attach paths to`);

    if (careers.length === 0) {
      console.log('❌ No careers found. Please run seedCareer.js first.');
      await mongoose.connection.close();
      return;
    }

    // ================================
    // PATH DATA (USER-ORIENTED VERSION)
    // ================================
    const pathsData = [
      {
        careerName: "Computer Science & Technology",
        paths: [
          {
            name: "Software Engineering",
            description: "This path is for people who enjoy solving problems and building real digital systems. You will learn how to create apps, websites, and systems that people use every day. Expect to write code, debug errors, and think logically almost all the time.",
            availableDurations: [1, 2, 3],
            skillsGained: [
              "Problem Solving with Code",
              "Building Web & Mobile Applications",
              "Working with Databases",
              "Team Collaboration & Version Control",
              "System Architecture Basics"
            ],
            jobRoles: [
              "Junior Software Developer",
              "Backend Engineer",
              "Full-Stack Developer",
              "Technical Lead"
            ]
          },
          {
            name: "Data Science & Analytics",
            description: "Perfect for people who like numbers, patterns, and making sense of data. You will learn how to turn raw data into useful insights that help businesses make smart decisions.",
            availableDurations: [1, 2],
            skillsGained: [
              "Data Cleaning & Analysis",
              "Python for Data Science",
              "Data Visualization",
              "Statistical Thinking",
              "Basic Machine Learning"
            ],
            jobRoles: [
              "Data Analyst",
              "Business Intelligence Analyst",
              "Junior Data Scientist"
            ]
          },
          {
            name: "Cybersecurity",
            description: "This path is for those who want to protect systems and fight digital crime. You will learn how hackers think and how to defend networks, systems, and sensitive data from attacks.",
            availableDurations: [1, 2, 3],
            skillsGained: [
              "Network Security Basics",
              "Ethical Hacking Principles",
              "Threat Detection",
              "Security Monitoring",
              "Incident Response"
            ],
            jobRoles: [
              "Security Analyst",
              "Penetration Tester",
              "Cybersecurity Technician"
            ]
          },
          {
            name: "AI & Machine Learning",
            description: "This path is for those curious about intelligent systems. You will learn to build systems that can learn, predict, and make decisions like humans using data and algorithms.",
            availableDurations: [2, 3],
            skillsGained: [
              "Machine Learning Fundamentals",
              "Neural Networks",
              "AI Model Training",
              "Python for AI",
              "AI Problem Solving"
            ],
            jobRoles: [
              "AI Engineer",
              "Machine Learning Specialist",
              "AI Developer"
            ]
          },
          {
            name: "Web Development",
            description: "Focused on building modern websites and online platforms. You will learn how to bring designs to life and make functional websites people can interact with.",
            availableDurations: [1],
            skillsGained: [
              "HTML, CSS & JavaScript",
              "Frontend Frameworks",
              "Backend Basics",
              "Responsive Design",
              "Website Performance"
            ],
            jobRoles: [
              "Frontend Developer",
              "Website Developer",
              "Junior Full-Stack Developer"
            ]
          }
        ]
      },
      {
        careerName: "Business & Digital Marketing",
        paths: [
          {
            name: "Digital Marketing Strategy",
            description: "This path suits people who enjoy planning and growing brands online. You will learn how to attract customers and increase business visibility using smart digital strategies.",
            availableDurations: [1],
            skillsGained: [
              "Marketing Planning",
              "Campaign Execution",
              "Audience Targeting",
              "Performance Analysis"
            ],
            jobRoles: [
              "Digital Marketing Officer",
              "Campaign Manager",
              "Marketing Strategist"
            ]
          },
          {
            name: "Social Media Marketing",
            description: "Great for creative minds who enjoy content creation and online interaction. You will manage brands on social platforms and grow online communities.",
            availableDurations: [1],
            skillsGained: [
              "Content Strategy",
              "Audience Engagement",
              "Social Media Analytics",
              "Brand Building"
            ],
            jobRoles: [
              "Social Media Manager",
              "Community Manager",
              "Content Creator"
            ]
          },
          {
            name: "SEO & Content Marketing",
            description: "This path focuses on helping content appear on Google and other search engines. You will learn how to write and optimize content for online visibility.",
            availableDurations: [1, 2],
            skillsGained: [
              "Search Engine Optimisation",
              "Keyword Research",
              "Content Planning",
              "Analytics & Reporting"
            ],
            jobRoles: [
              "SEO Specialist",
              "Content Marketer",
              "Blog Strategist"
            ]
          }
        ]
      },
      {
        careerName: "Healthcare Technology",
        paths: [
          {
            name: "Health Informatics",
            description: "A mix of healthcare and data. You will manage medical records and systems that help hospitals provide better patient care.",
            availableDurations: [2],
            skillsGained: [
              "Medical Data Management",
              "EHR Systems",
              "Health Information Security",
              "Data Interpretation"
            ],
            jobRoles: [
              "Health Data Analyst",
              "EHR Specialist",
              "Health IT Officer"
            ]
          },
          {
            name: "Telemedicine Solutions",
            description: "This path focuses on building systems that allow doctors to treat patients remotely using technology.",
            availableDurations: [1, 2],
            skillsGained: [
              "Telehealth Systems",
              "Remote Monitoring",
              "Healthcare App Development",
              "Patient Tech Support"
            ],
            jobRoles: [
              "Telemedicine Technician",
              "Healthcare App Developer",
              "Remote Care Assistant"
            ]
          }
        ]
      },
      {
        careerName: "Creative Design & Multimedia",
        paths: [
          {
            name: "UI/UX Design",
            description: "This path is for people who care about how digital products look and feel. You will design user-friendly interfaces and improve user experience.",
            availableDurations: [1],
            skillsGained: [
              "Wireframing",
              "User Research",
              "Prototyping",
              "Visual Design"
            ],
            jobRoles: [
              "UI Designer",
              "UX Designer",
              "Product Designer"
            ]
          },
          {
            name: "Motion Graphics & Animation",
            description: "Perfect for creative minds who love storytelling through visuals. You will create animations and motion designs for media and advertising.",
            availableDurations: [1, 2],
            skillsGained: [
              "Animation Design",
              "Video Editing",
              "Visual Effects",
              "Storyboarding"
            ],
            jobRoles: [
              "Motion Designer",
              "Animator",
              "Video Editor"
            ]
          }
        ]
      }
    ];

    let totalPathsCreated = 0;

    for (const careerData of pathsData) {
      const career = careers.find(c => c.name === careerData.careerName);

      if (!career) {
        console.log(`⚠️ Career not found: ${careerData.careerName}`);
        continue;
      }

      console.log(`\n📝 Assigning paths to: ${career.name}`);

      const formattedPaths = careerData.paths.map(path => ({
        ...path,
        careerId: career._id
      }));

      await Path.insertMany(formattedPaths);
      console.log(`✅ ${formattedPaths.length} paths added`);
      totalPathsCreated += formattedPaths.length;
    }

    console.log('\n🎉 PATH SEEDING COMPLETED SUCCESSFULLY');
    console.log(`✅ Total paths created: ${totalPathsCreated}`);

    await mongoose.connection.close();
    console.log('📋 MongoDB connection closed');

  } catch (error) {
    console.error('❌ Path seeding error:', error);
    process.exit(1);
  }
};

seedPaths();
