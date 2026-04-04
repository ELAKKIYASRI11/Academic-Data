require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const StudentData = require('./models/StudentData');
const Deadline = require('./models/Deadline');
const connectDB = require('./config/db');

connectDB();

const seed = async () => {
  try {
    await User.deleteMany({});
    await StudentData.deleteMany({});
    await Deadline.deleteMany({});
    console.log('Cleared existing data...');

    const depts = ['ECE', 'CSE'];

    // Admin
    const admin = await User.create({
      name: 'Super Admin', email: 'admin@asd.edu', password: 'Admin@123',
      role: 'admin', department: 'ECE', year: 1,
    });

    // HODs
    const hodECE = await User.create({
      name: 'Dr. Rajesh Kumar', email: 'hod.ece@asd.edu', password: 'Hod@123',
      role: 'hod', department: 'ECE', year: 1,
      phone: '9876543210', bloodGroup: 'B+',
      specialLabName: 'VLSI Lab', specialLabIncharge: 'Dr. Rajesh Kumar',
    });
    const hodCSE = await User.create({
      name: 'Dr. Priya Sharma', email: 'hod.cse@asd.edu', password: 'Hod@123',
      role: 'hod', department: 'CSE', year: 1,
      phone: '9876543211', bloodGroup: 'O+',
      specialLabName: 'AI Lab', specialLabIncharge: 'Dr. Priya Sharma',
    });

    // Staff ECE
    const staff1 = await User.create({
      name: 'Prof. Anand Rajan', email: 'staff1.ece@asd.edu', password: 'Staff@123',
      role: 'staff', department: 'ECE', year: 3,
      phone: '9123456780', bloodGroup: 'A+',
      specialLabName: 'Embedded Systems Lab', specialLabIncharge: 'Prof. Anand Rajan',
    });
    const staff2 = await User.create({
      name: 'Prof. Meena Devi', email: 'staff2.ece@asd.edu', password: 'Staff@123',
      role: 'staff', department: 'ECE', year: 2,
      phone: '9123456781', bloodGroup: 'AB+',
      specialLabName: 'Signal Processing Lab', specialLabIncharge: 'Prof. Meena Devi',
    });

    // Staff CSE
    const staff3 = await User.create({
      name: 'Prof. Karthik Nair', email: 'staff1.cse@asd.edu', password: 'Staff@123',
      role: 'staff', department: 'CSE', year: 2,
      phone: '9123456782', bloodGroup: 'O-',
      specialLabName: 'Networks Lab', specialLabIncharge: 'Prof. Karthik Nair',
    });

    // Deadline for staff1 (future)
    await Deadline.create({
      staff: staff1._id, hod: hodECE._id, department: 'ECE',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    // Students ECE Year 1
    const studentsData = [
      { name: 'Arun Kumar', rollNo: 'ECE001', dept: 'ECE', year: 1, email: 'arun@asd.edu', blood: 'A+', phone: '8901234560' },
      { name: 'Bala Murugan', rollNo: 'ECE002', dept: 'ECE', year: 1, email: 'bala@asd.edu', blood: 'B+', phone: '8901234561' },
      { name: 'Chitra Devi', rollNo: 'ECE003', dept: 'ECE', year: 2, email: 'chitra@asd.edu', blood: 'O+', phone: '8901234562' },
      { name: 'Divya R', rollNo: 'ECE004', dept: 'ECE', year: 3, email: 'divya@asd.edu', blood: 'AB+', phone: '8901234563' },
      { name: 'Elavarasan M', rollNo: 'CSE001', dept: 'CSE', year: 1, email: 'ela@asd.edu', blood: 'A-', phone: '8901234564' },
      { name: 'Fathima N', rollNo: 'CSE002', dept: 'CSE', year: 2, email: 'fathima@asd.edu', blood: 'B-', phone: '8901234565' },
    ];

    const sampleResults = (sem) => ({
      semester: sem,
      sgpa: (7 + Math.random() * 2).toFixed(2) * 1,
      subjects: [
        { name: 'Engineering Mathematics', code: `MA${sem}01`, marks: Math.floor(75 + Math.random() * 25) },
        { name: 'Circuit Theory', code: `EC${sem}02`, marks: Math.floor(65 + Math.random() * 30) },
        { name: 'Digital Electronics', code: `EC${sem}03`, marks: Math.floor(70 + Math.random() * 25) },
      ],
    });

    for (const s of studentsData) {
      const user = await User.create({
        name: s.name, email: s.email, password: 'Student@123',
        role: 'student', department: s.dept, year: s.year,
        phone: s.phone, bloodGroup: s.blood, rollNo: s.rollNo,
      });
      const sems = Array.from({ length: s.year * 2 }, (_, i) => sampleResults(i + 1));
      const cgpa = (sems.reduce((a, b) => a + b.sgpa, 0) / sems.length).toFixed(2) * 1;
      await StudentData.create({
        student: user._id,
        attendance: Math.floor(75 + Math.random() * 20),
        cgpa,
        results: sems,
        vivaVoce: [{
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          subject: 'Digital Electronics Lab',
          completed: false,
          marks: 0,
          assignedBy: staff1._id,
        }],
      });
    }

    console.log('\n✅ Seed completed! Login credentials:');
    console.log('ADMIN  : admin@asd.edu / Admin@123');
    console.log('HOD ECE: hod.ece@asd.edu / Hod@123');
    console.log('HOD CSE: hod.cse@asd.edu / Hod@123');
    console.log('STAFF  : staff1.ece@asd.edu / Staff@123');
    console.log('STUDENT: arun@asd.edu / Student@123');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
