const mongoose = require('mongoose');
require('dotenv').config();

const { School, Specialty } = require('../models/School');

const MONGO = process.env.MONGODB_URI || 'mongodb://localhost:27017/career-compass';

const seed = async () => {
    await mongoose.connect(MONGO);
    console.log('Connected to MongoDB for seeding schools...');

    const schoolsData = [
        {
            name: 'VISHI Higher Institute',
            shortName: 'VISHI',
            type: 'higher-institute',
            region: 'Littoral',
            city: 'Douala',
            quarter: 'Bonaberi',
            address: 'Nestle Bonaberi Road',
            phone: ['+237 650000000'],
            authorizationNumber: 'MINESUP-2024-123',
            logo: '/uploads/logos/vishi-logo.png',
            coverPhoto: '/uploads/covers/vishi-cover.jpg',
            email: 'info@vishi.edu.cm',
            website: 'https://vishi.example.cm',
            facebook: 'https://facebook.com/vishihigherinstitute',
            linkedin: 'https://www.linkedin.com/company/vishi-hi',
            description: 'VISHI Higher Institute is a practical-focused higher institute located in Bonaberi, Douala. It offers HND and BSc cycles across engineering, business management, biomedical and agriculture specialties. The institute focuses on local industry alignment, hands-on labs and strong placement support for graduates.',
            programs: ['Computer Engineering', 'Business Management', 'Biomedical Sciences', 'Agriculture'],
            tuition: '120,000',
            tuitionRange: '100000-300000',
            students: 1200,
            founded: 2012,
            accreditation: 'Ministry of Higher Education (provisional)',
            featured: true,
            scholarships: false,
            onlinePrograms: false,
            facilities: ['Computer Labs', 'Agriculture Demo Farm', 'Nursing Labs', 'Library'],
            tags: ['practical', 'industry-aligned', 'douala'],
            applicationEnabled: true,
            applicationFee: 2000,
            rating: 4.2,
            reviewCount: 48
        },
        {
            name: 'University of Buea',
            shortName: 'UB',
            type: 'state-university',
            region: 'Southwest',
            city: 'Buea',
            address: 'Buea, Southwest Region',
            phone: ['+237 233123456'],
            email: 'info@ub.edu.cm',
            website: '',
            description: 'A leading public university in Cameroon known for research and diverse programs.',
            programs: ['Engineering', 'Science', 'Arts', 'Medicine', 'Business'],
            tuition: '50,000',
            tuitionRange: '0-100000',
            students: 25000,
            founded: 1993,
            accreditation: 'Ministry of Higher Education',
            featured: true,
            scholarships: true,
            onlinePrograms: false,
            rating: 4.5
        },
        {
            name: 'University of Yaoundé I',
            shortName: 'UY I',
            type: 'state-university',
            region: 'Centre',
            city: 'Yaoundé',
            address: 'Yaoundé, Centre Region',
            phone: ['+237 222123456'],
            email: 'contact@uy1.cm',
            description: 'Renowned for medicine, law and research programs with strong academic tradition.',
            programs: ['Medicine', 'Law', 'Science', 'Pharmacy', 'Dentistry'],
            tuition: '55,000',
            tuitionRange: '0-100000',
            students: 35000,
            founded: 1962,
            accreditation: 'Ministry of Higher Education',
            featured: true,
            scholarships: true,
            onlinePrograms: true,
            rating: 4.7
        },
        {
            name: 'FOTSO Victor University',
            shortName: 'FVU',
            type: 'private-university',
            region: 'West',
            city: 'Bandjoun',
            address: 'Bandjoun, West Region',
            phone: ['+237 244000000'],
            email: 'admissions@fv.edu.cm',
            description: 'Premier private institution focusing on business, technology and innovation.',
            programs: ['Business', 'Technology', 'Engineering', 'Computer Science'],
            tuition: '350,000',
            tuitionRange: '300000-500000',
            students: 8000,
            founded: 2010,
            accreditation: 'Ministry of Higher Education',
            featured: false,
            scholarships: true,
            onlinePrograms: true,
            rating: 4.3
        },
        {
            name: 'University of Douala',
            shortName: 'UD',
            type: 'state-university',
            region: 'Littoral',
            city: 'Douala',
            address: 'Douala, Littoral Region',
            phone: ['+237 233000000'],
            email: 'info@ud.edu.cm',
            description: 'Maritime and industrial focus with strong industry partnerships.',
            programs: ['Engineering', 'Maritime Studies', 'Business', 'Economics'],
            tuition: '48,000',
            tuitionRange: '0-100000',
            students: 20000,
            founded: 1977,
            accreditation: 'Ministry of Higher Education',
            featured: false,
            scholarships: false,
            onlinePrograms: false,
            rating: 4.2
        },
        {
            name: 'Catholic University of Central Africa',
            shortName: 'UCAC',
            type: 'private-university',
            region: 'Centre',
            city: 'Yaoundé',
            address: 'Yaoundé, Centre Region',
            phone: ['+237 222999999'],
            email: 'info@ucac.edu.cm',
            description: 'Catholic institution known for philosophy, theology and social sciences.',
            programs: ['Philosophy', 'Theology', 'Social Sciences', 'Management'],
            tuition: '280,000',
            tuitionRange: '100000-300000',
            students: 12000,
            founded: 1989,
            accreditation: 'Ministry of Higher Education & Vatican',
            featured: true,
            scholarships: true,
            onlinePrograms: false,
            rating: 4.4
        }
    ];

    const Application = require('../models/Application');

    try {
        // Remove any existing schools with the same names
        const names = schoolsData.map(s => s.name);
        await School.deleteMany({ name: { $in: names } });
        console.log('Deleted existing seed schools (if any)');

        const createdSchools = [];

        for (const s of schoolsData) {
            const school = new School(s);
            await school.save();
            createdSchools.push(school);
            console.log('Created:', school.name);
        }

        // Create specialties for VISHI specifically
        const vishi = createdSchools.find(x => x.name.includes('VISHI'));
        if (vishi) {
            const specialties = [
                { name: 'Software Engineering', level: 'HND', durationYears: 2, tuitionYear1: 60000, tuitionOtherYears: 50000, hasConcours: false },
                { name: 'Network Engineering', level: 'HND', durationYears: 2, tuitionYear1: 60000, tuitionOtherYears: 50000, hasConcours: false },
                { name: 'Software Engineering', level: 'Bachelor', durationYears: 3, tuitionYear1: 90000, tuitionOtherYears: 80000, hasConcours: false },
                { name: 'Network Engineering', level: 'Bachelor', durationYears: 3, tuitionYear1: 90000, tuitionOtherYears: 80000, hasConcours: false },
                { name: 'Accounting', level: 'HND', durationYears: 2, tuitionYear1: 50000 },
                { name: 'Marketing', level: 'HND', durationYears: 2, tuitionYear1: 50000 },
                { name: 'Transport & Logistics', level: 'HND', durationYears: 2, tuitionYear1: 50000 },
                { name: 'Nursing', level: 'HND', durationYears: 2, tuitionYear1: 55000 },
                { name: 'Midwifery', level: 'HND', durationYears: 2, tuitionYear1: 55000 },
                { name: 'Food Processing', level: 'HND', durationYears: 2, tuitionYear1: 45000 },
                { name: 'Animal Production', level: 'HND', durationYears: 2, tuitionYear1: 45000 }
            ];

            const createdSpecs = [];
            for (const sp of specialties) {
                const spec = new Specialty({ ...sp, level: sp.level === 'Bachelor' ? 'Bachelor' : sp.level });
                await spec.save();
                createdSpecs.push(spec);
            }

            vishi.specialties = createdSpecs.map(s => s._id);
            await vishi.save();
            console.log('Added specialties for VISHI Higher Institute');
        }

        // Create sample applications for VISHI for demo/investor purposes
        if (vishi) {
            const apps = [
                {
                    school: vishi._id,
                    fullName: 'Amina Tchoumbou',
                    email: 'amina.t@demo.com',
                    program: 'Software Engineering (Bachelor)',
                    documents: [
                        { filename: 'transcript.pdf', url: '/uploads/demo/transcript-amina.pdf', uploadedAt: new Date() },
                        { filename: 'cv.pdf', url: '/uploads/demo/cv-amina.pdf', uploadedAt: new Date() }
                    ],
                    status: 'submitted'
                },
                {
                    school: vishi._id,
                    fullName: 'Jean Mbella',
                    email: 'jean.mb@demo.com',
                    program: 'Network Engineering (HND)',
                    documents: [
                        { filename: 'transcript.pdf', url: '/uploads/demo/transcript-jean.pdf', uploadedAt: new Date() }
                    ],
                    status: 'reviewing'
                },
                {
                    school: vishi._id,
                    fullName: 'Sophie N.',
                    email: 'sophie.n@demo.com',
                    program: 'Accounting (HND)',
                    documents: [],
                    status: 'accepted'
                }
            ];

            for (const a of apps) {
                const app = new Application(a);
                await app.save();
                console.log('Seeded application for:', app.fullName);
            }
        }

        console.log('Seeding complete.');
    } catch (err) {
        console.error('Seeding error:', err);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

seed();
