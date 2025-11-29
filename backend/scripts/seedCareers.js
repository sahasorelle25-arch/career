const mongoose = require('mongoose');
const Career = require('../models/Career');
require('dotenv').config();

// Improved, realistic and user-guiding career data
const sampleCareers = [
  {
    name: "Computer Science & Technology",
    description: "Build the digital world using computers, code, and smart systems that solve real-life problems.",
    orientation: {
      text: "This career is for people who love understanding how technology works and want to create things like apps, websites, software, or intelligent systems. You will learn how to think logically, solve problems, and turn ideas into working digital products. Expect to spend time coding, debugging, testing, and constantly learning new tools. If you enjoy challenges and don’t fear complex thinking, this path can shape you into a powerful problem-solver.",
      pros: [
        "Very high demand in almost every industry",
        "Opportunities to work locally and internationally",
        "You can build your own tech products or startups",
        "Strong career growth and job security",
        "Skills that stay valuable for many years"
      ],
      cons: [
        "Requires patience and deep concentration",
        "You must keep learning as technology changes",
        "Can be stressful during tight deadlines",
        "Not ideal for people who hate problem-solving"
      ],
      salaryRanges: {
        entry: "600,000 - 1,000,000 FCFA",
        mid: "1,200,000 - 2,200,000 FCFA",
        senior: "2,500,000 - 4,500,000+ FCFA"
      }
    }
  },
  {
    name: "Business & Digital Marketing",
    description: "Help businesses grow by promoting products and services using smart online strategies.",
    orientation: {
      text: "This path is perfect if you enjoy communication, creativity, and understanding how people think. You’ll learn how to attract customers, build brand awareness, and increase sales using social media, ads, and data. Expect to analyze trends, create campaigns, and measure results. If you like influencing decisions and seeing direct impact from your work, this career fits you well.",
      pros: [
        "Fast-growing career with many opportunities",
        "Combines creativity and business skills",
        "You can work freelance or for companies",
        "Direct impact on income and growth of businesses",
        "Great for people who enjoy strategy"
      ],
      cons: [
        "Results are not always instant",
        "High competition in popular niches",
        "Constant pressure to meet targets",
        "Requires understanding of changing digital platforms"
      ],
      salaryRanges: {
        entry: "400,000 - 700,000 FCFA",
        mid: "800,000 - 1,600,000 FCFA",
        senior: "1,800,000 - 3,200,000+ FCFA"
      }
    }
  },
  {
    name: "Healthcare Technology",
    description: "Use technology to improve health services and patient care.",
    orientation: {
      text: "This field is for people who care about saving lives and improving hospital systems using technology. You may work on medical software, digital patient records, telemedicine platforms, or health data systems. Expect responsibility, accuracy, and teamwork with medical professionals. If you want your work to directly help people and communities, this is a meaningful path.",
      pros: [
        "Work that saves and improves lives",
        "Strong demand in hospitals and NGOs",
        "Stable and respected profession",
        "Mix of technology and healthcare impact",
        "Good long-term career security"
      ],
      cons: [
        "High responsibility and pressure",
        "Strict rules and regulations",
        "Requires strong attention to detail",
        "May involve emergency or critical system support"
      ],
      salaryRanges: {
        entry: "500,000 - 900,000 FCFA",
        mid: "1,100,000 - 2,000,000 FCFA",
        senior: "2,300,000 - 3,800,000+ FCFA"
      }
    }
  },
  {
    name: "Creative Design & Multimedia",
    description: "Create visual content that tells stories and captures attention.",
    orientation: {
      text: "This career is for creative minds who love designing, editing, and bringing ideas to life visually. You’ll work with graphics, videos, animations, and branding content. Expect feedback, revisions, and continuous improvement. If you enjoy expressing ideas through visuals and don’t mind improving your style over time, this path can turn your talent into income.",
      pros: [
        "High creative freedom",
        "Opportunity to build a personal brand",
        "Work on exciting visual projects",
        "Flexible career paths (freelance or company)",
        "Growing demand in digital media"
      ],
      cons: [
        "Income may be slow at the beginning",
        "Requires strong portfolio to stand out",
        "Clients may request frequent changes",
        "Must keep upgrading design skills"
      ],
      salaryRanges: {
        entry: "350,000 - 650,000 FCFA",
        mid: "750,000 - 1,300,000 FCFA",
        senior: "1,600,000 - 2,700,000+ FCFA"
      }
    }
  }
];

// ✅ Seeder with automatic clearing of old data
const seedDatabase = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/career-compass');
    console.log('✅ MongoDB Connected');

    // 🚮 Clear existing seeded careers
    console.log('🧹 Clearing existing career data...');
    await Career.deleteMany({});
    console.log('✅ Old career data removed');

    // 🌱 Insert fresh data
    console.log('🌱 Seeding new career data...');
    await Career.insertMany(sampleCareers);
    console.log('✅ Fresh career data inserted');

    console.log(`🎉 Seeding completed! ${sampleCareers.length} careers added.`);

    await mongoose.connection.close();
    console.log('🔒 Database connection closed');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();