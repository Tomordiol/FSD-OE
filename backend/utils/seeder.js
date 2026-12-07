const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const CollectionCentre = require('../models/CollectionCentre');
const CollectionRequest = require('../models/CollectionRequest');
const CollectionRecord = require('../models/CollectionRecord');
const StatusHistory = require('../models/StatusHistory');

dotenv.config();

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing database records...');
    await Promise.all([
      StatusHistory.deleteMany({}),
      CollectionRecord.deleteMany({}),
      CollectionRequest.deleteMany({}),
      User.deleteMany({}),
      CollectionCentre.deleteMany({}),
    ]);

    console.log('Seeding collection centres...');
    const centres = await CollectionCentre.insertMany([
      {
        centreName: 'GreenTech E-Waste Hub Bengaluru',
        centreId: 'EWC-CTR-001',
        address: '42 Industrial Estate, Peenya Phase 2',
        city: 'Bengaluru',
        pinCode: '560058',
        contactNumber: '9845012345',
        email: 'bengaluru@ewasteconnect.in',
        operatingHours: 'Mon - Sat: 9:00 AM - 6:00 PM',
        acceptedCategories: ['Mobile', 'Laptop', 'Desktop', 'Battery', 'Printer', 'Other'],
        status: 'Active',
        createdAt: daysAgo(120),
      },
      {
        centreName: 'EcoCycle Mumbai Recovery Centre',
        centreId: 'EWC-CTR-002',
        address: '18 MIDC Central Road, Andheri East',
        city: 'Mumbai',
        pinCode: '400093',
        contactNumber: '9820112233',
        email: 'mumbai@ewasteconnect.in',
        operatingHours: 'Mon - Sat: 9:30 AM - 6:30 PM',
        acceptedCategories: ['Mobile', 'Laptop', 'Television', 'Battery', 'Refrigerator', 'Other'],
        status: 'Active',
        createdAt: daysAgo(110),
      },
      {
        centreName: 'CleanEarth Delhi Recycling Point',
        centreId: 'EWC-CTR-003',
        address: 'Plot 74, Okhla Industrial Area Phase 3',
        city: 'New Delhi',
        pinCode: '110020',
        contactNumber: '9811223344',
        email: 'delhi@ewasteconnect.in',
        operatingHours: 'Tue - Sun: 10:00 AM - 6:00 PM',
        acceptedCategories: ['Mobile', 'Laptop', 'Desktop', 'Television', 'Printer', 'Battery'],
        status: 'Active',
        createdAt: daysAgo(95),
      },
      {
        centreName: 'Verdant Tech Disposal Hyderabad',
        centreId: 'EWC-CTR-004',
        address: '9-1-83/A, Madhapur Hi-Tech City',
        city: 'Hyderabad',
        pinCode: '500081',
        contactNumber: '9849055667',
        email: 'hyderabad@ewasteconnect.in',
        operatingHours: 'Mon - Fri: 9:00 AM - 5:30 PM',
        acceptedCategories: ['Laptop', 'Desktop', 'Printer', 'Battery', 'Other'],
        status: 'Active',
        createdAt: daysAgo(85),
      },
      {
        centreName: 'Sahyadri Eco E-Waste Facility',
        centreId: 'EWC-CTR-005',
        address: '205 Bhosari MIDC Sector 7',
        city: 'Pune',
        pinCode: '411026',
        contactNumber: '9822099887',
        email: 'pune@ewasteconnect.in',
        operatingHours: 'Mon - Sat: 8:30 AM - 5:30 PM',
        acceptedCategories: ['Mobile', 'Laptop', 'Television', 'Refrigerator', 'Battery'],
        status: 'Active',
        createdAt: daysAgo(70),
      },
      {
        centreName: 'Coastal Green E-Waste Annex',
        centreId: 'EWC-CTR-006',
        address: '14 Guindy Industrial Estate',
        city: 'Chennai',
        pinCode: '600032',
        contactNumber: '9840177889',
        email: 'chennai@ewasteconnect.in',
        operatingHours: 'Mon - Fri: 9:00 AM - 5:00 PM',
        acceptedCategories: ['Mobile', 'Laptop', 'Printer'],
        status: 'Inactive',
        createdAt: daysAgo(60),
      },
    ]);

    console.log('Hashing demo user passwords...');
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@1234', salt);
    const staffPassword = await bcrypt.hash('Staff@1234', salt);
    const citizenPassword = await bcrypt.hash('Citizen@1234', salt);

    console.log('Seeding users (1 Admin, 3 Staff, 5 Citizens)...');
    const admin = await User.create({
      name: 'Dr. Kavita Nair',
      email: 'admin@ewasteconnect.in',
      password: adminPassword,
      phone: '9900112233',
      address: 'E-Waste Connect HQ, Koramangala 4th Block',
      city: 'Bengaluru',
      pinCode: '560034',
      role: 'admin',
      isActive: true,
      createdAt: daysAgo(125),
    });

    // Note: User.create triggers pre-save; insertMany bypasses pre-save so passwords stay singly hashed!
    // Wait: admin above used User.create on an already-hashed string! Let's replace admin via insertMany so it isn't double-hashed!
    await User.deleteOne({ _id: admin._id });

    const insertedUsers = await User.insertMany([
      {
        name: 'Dr. Kavita Nair',
        email: 'admin@ewasteconnect.in',
        password: adminPassword,
        phone: '9900112233',
        address: 'E-Waste Connect HQ, Koramangala 4th Block',
        city: 'Bengaluru',
        pinCode: '560034',
        role: 'admin',
        assignedCentre: null,
        isActive: true,
        createdAt: daysAgo(125),
      },
      {
        name: 'Rohan Kulkarni',
        email: 'staff1@ewasteconnect.in',
        password: staffPassword,
        phone: '9845111222',
        address: '12 Rajajinagar 3rd Block',
        city: 'Bengaluru',
        pinCode: '560010',
        role: 'staff',
        assignedCentre: centres[0]._id,
        isActive: true,
        createdAt: daysAgo(100),
      },
      {
        name: 'Meera Deshmukh',
        email: 'staff2@ewasteconnect.in',
        password: staffPassword,
        phone: '9820333444',
        address: '45 Powai Vihar Complex',
        city: 'Mumbai',
        pinCode: '400076',
        role: 'staff',
        assignedCentre: centres[1]._id,
        isActive: true,
        createdAt: daysAgo(95),
      },
      {
        name: 'Vikramjit Singh',
        email: 'staff3@ewasteconnect.in',
        password: staffPassword,
        phone: '9811555666',
        address: '88 Kalkaji Extension',
        city: 'New Delhi',
        pinCode: '110019',
        role: 'staff',
        assignedCentre: centres[2]._id,
        isActive: true,
        createdAt: daysAgo(90),
      },
      {
        name: 'Aarav Sharma',
        email: 'citizen1@ewasteconnect.in',
        password: citizenPassword,
        phone: '9880123456',
        address: '204 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        pinCode: '560038',
        role: 'citizen',
        assignedCentre: null,
        isActive: true,
        createdAt: daysAgo(80),
      },
      {
        name: 'Priya Patel',
        email: 'citizen2@ewasteconnect.in',
        password: citizenPassword,
        phone: '9821987654',
        address: '702 Bandra West Pali Hill',
        city: 'Mumbai',
        pinCode: '400050',
        role: 'citizen',
        assignedCentre: null,
        isActive: true,
        createdAt: daysAgo(75),
      },
      {
        name: 'Siddharth Verma',
        email: 'citizen3@ewasteconnect.in',
        password: citizenPassword,
        phone: '9810456789',
        address: 'C-19 Greater Kailash Part 1',
        city: 'New Delhi',
        pinCode: '110048',
        role: 'citizen',
        assignedCentre: null,
        isActive: true,
        createdAt: daysAgo(65),
      },
      {
        name: 'Ananya Reddy',
        email: 'citizen4@ewasteconnect.in',
        password: citizenPassword,
        phone: '9848234567',
        address: '15 Jubilee Hills Road No 36',
        city: 'Hyderabad',
        pinCode: '500033',
        role: 'citizen',
        assignedCentre: null,
        isActive: true,
        createdAt: daysAgo(50),
      },
      {
        name: 'Nikhil Joshi',
        email: 'citizen5@ewasteconnect.in',
        password: citizenPassword,
        phone: '9823345678',
        address: '512 Kothrud Paud Road',
        city: 'Pune',
        pinCode: '411038',
        role: 'citizen',
        assignedCentre: null,
        isActive: true,
        createdAt: daysAgo(40),
      },
    ]);

    const staff1 = insertedUsers[1];
    const staff2 = insertedUsers[2];
    const staff3 = insertedUsers[3];
    const citizen1 = insertedUsers[4];
    const citizen2 = insertedUsers[5];
    const citizen3 = insertedUsers[6];
    const citizen4 = insertedUsers[7];
    const citizen5 = insertedUsers[8];

    console.log('Seeding 12 sample collection requests across all statuses...');
    const requestSpecs = [
      {
        requestId: 'REQ-2026-0001',
        citizenId: citizen1._id,
        centreId: centres[0]._id,
        itemType: 'Laptop',
        itemName: 'Dell Inspiron 15 3000',
        quantity: 2,
        condition: 'Non-Working',
        pickupAddress: '204 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        pinCode: '560038',
        preferredDate: daysAgo(55),
        description: 'Dead motherboard and swollen battery removed safely.',
        status: 'Completed',
        assignedStaff: staff1._id,
        remarks: 'Safely recycled and data-wiped at Peenya facility.',
        createdAt: daysAgo(58),
        updatedAt: daysAgo(52),
      },
      {
        requestId: 'REQ-2026-0002',
        citizenId: citizen2._id,
        centreId: centres[1]._id,
        itemType: 'Television',
        itemName: 'Samsung 42-inch LED TV',
        quantity: 1,
        condition: 'Damaged',
        pickupAddress: '702 Bandra West Pali Hill',
        city: 'Mumbai',
        pinCode: '400050',
        preferredDate: daysAgo(42),
        description: 'Cracked display panel after power surge.',
        status: 'Completed',
        assignedStaff: staff2._id,
        remarks: 'Panel glass and circuit board separated for recovery.',
        createdAt: daysAgo(45),
        updatedAt: daysAgo(39),
      },
      {
        requestId: 'REQ-2026-0003',
        citizenId: citizen3._id,
        centreId: centres[2]._id,
        itemType: 'Desktop',
        itemName: 'HP Pavilion Tower & Monitor',
        quantity: 3,
        condition: 'Partially Working',
        pickupAddress: 'C-19 Greater Kailash Part 1',
        city: 'New Delhi',
        pinCode: '110048',
        preferredDate: daysAgo(28),
        description: 'Old office workstation units with CRT/LCD monitors.',
        status: 'Completed',
        assignedStaff: staff3._id,
        remarks: 'Refurbishable RAM extracted; remaining units recycled.',
        createdAt: daysAgo(31),
        updatedAt: daysAgo(25),
      },
      {
        requestId: 'REQ-2026-0004',
        citizenId: citizen1._id,
        centreId: centres[0]._id,
        itemType: 'Mobile',
        itemName: 'Assorted Old Smartphones',
        quantity: 4,
        condition: 'Non-Working',
        pickupAddress: '204 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        pinCode: '560038',
        preferredDate: daysAgo(15),
        description: '4 unused Android smartphones from family drawer.',
        status: 'Completed',
        assignedStaff: staff1._id,
        remarks: 'Precious metals and Li-ion cells processed.',
        createdAt: daysAgo(18),
        updatedAt: daysAgo(12),
      },
      {
        requestId: 'REQ-2026-0005',
        citizenId: citizen2._id,
        centreId: centres[1]._id,
        itemType: 'Battery',
        itemName: 'UPS Lead-Acid & Laptop Batteries',
        quantity: 5,
        condition: 'Damaged',
        pickupAddress: '702 Bandra West Pali Hill',
        city: 'Mumbai',
        pinCode: '400050',
        preferredDate: daysAgo(5),
        description: '5 depleted UPS and laptop battery packs.',
        status: 'Collected',
        assignedStaff: staff2._id,
        remarks: 'Collected by van #MH-02-EW-11; awaiting final lab processing.',
        createdAt: daysAgo(8),
        updatedAt: daysAgo(3),
      },
      {
        requestId: 'REQ-2026-0006',
        citizenId: citizen1._id,
        centreId: centres[0]._id,
        itemType: 'Printer',
        itemName: 'Canon Pixma Inkjet Printer',
        quantity: 1,
        condition: 'Damaged',
        pickupAddress: '204 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        pinCode: '560038',
        preferredDate: daysFromNow(2),
        description: 'Paper jam roller broken, ink cartridges removed.',
        status: 'Pickup Scheduled',
        assignedStaff: staff1._id,
        remarks: 'Pickup scheduled between 11:00 AM and 1:00 PM.',
        createdAt: daysAgo(4),
        updatedAt: daysAgo(1),
      },
      {
        requestId: 'REQ-2026-0007',
        citizenId: citizen3._id,
        centreId: centres[2]._id,
        itemType: 'Laptop',
        itemName: 'Lenovo ThinkPad T470',
        quantity: 2,
        condition: 'Working',
        pickupAddress: 'C-19 Greater Kailash Part 1',
        city: 'New Delhi',
        pinCode: '110048',
        preferredDate: daysFromNow(3),
        description: 'Older corporate laptops ready for responsible reuse/recycling.',
        status: 'Accepted',
        assignedStaff: staff3._id,
        remarks: 'Request accepted; route planning in progress.',
        createdAt: daysAgo(3),
        updatedAt: daysAgo(1),
      },
      {
        requestId: 'REQ-2026-0008',
        citizenId: citizen1._id,
        centreId: centres[0]._id,
        itemType: 'Mobile',
        itemName: 'OnePlus 7T & Charger Cables',
        quantity: 2,
        condition: 'Partially Working',
        pickupAddress: '204 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        pinCode: '560038',
        preferredDate: daysFromNow(4),
        description: 'Broken screen digitizer and assorted USB-C cables.',
        status: 'Pending',
        assignedStaff: null,
        remarks: '',
        createdAt: daysAgo(2),
        updatedAt: daysAgo(2),
      },
      {
        requestId: 'REQ-2026-0009',
        citizenId: citizen4._id,
        centreId: centres[3]._id,
        itemType: 'Desktop',
        itemName: 'Custom ATX PC Cabinet & PSU',
        quantity: 1,
        condition: 'Non-Working',
        pickupAddress: '15 Jubilee Hills Road No 36',
        city: 'Hyderabad',
        pinCode: '500033',
        preferredDate: daysFromNow(5),
        description: 'Faulty power supply unit and legacy motherboard.',
        status: 'Pending',
        assignedStaff: null,
        remarks: '',
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
      {
        requestId: 'REQ-2026-0010',
        citizenId: citizen5._id,
        centreId: centres[4]._id,
        itemType: 'Refrigerator',
        itemName: 'Whirlpool 240L Double Door Fridge',
        quantity: 1,
        condition: 'Non-Working',
        pickupAddress: '512 Kothrud Paud Road',
        city: 'Pune',
        pinCode: '411038',
        preferredDate: daysFromNow(6),
        description: 'Compressor failed; needs safe refrigerant recovery.',
        status: 'Pending',
        assignedStaff: null,
        remarks: '',
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
      {
        requestId: 'REQ-2026-0011',
        citizenId: citizen2._id,
        centreId: centres[1]._id,
        itemType: 'Other',
        itemName: 'Industrial Transformer Coil',
        quantity: 1,
        condition: 'Damaged',
        pickupAddress: '702 Bandra West Pali Hill',
        city: 'Mumbai',
        pinCode: '400050',
        preferredDate: daysAgo(10),
        description: 'Heavy commercial equipment.',
        status: 'Rejected',
        assignedStaff: staff2._id,
        remarks: 'Exceeds residential pickup weight capacity; requires commercial haulage.',
        createdAt: daysAgo(14),
        updatedAt: daysAgo(12),
      },
      {
        requestId: 'REQ-2026-0012',
        citizenId: citizen3._id,
        centreId: centres[2]._id,
        itemType: 'Battery',
        itemName: 'AA/AAA Rechargeable Battery Pack',
        quantity: 6,
        condition: 'Non-Working',
        pickupAddress: 'C-19 Greater Kailash Part 1',
        city: 'New Delhi',
        pinCode: '110048',
        preferredDate: daysAgo(6),
        description: 'Citizen decided to drop off directly.',
        status: 'Cancelled',
        assignedStaff: null,
        remarks: 'Cancelled by citizen prior to acceptance.',
        createdAt: daysAgo(9),
        updatedAt: daysAgo(8),
      },
    ];

    const insertedRequests = await CollectionRequest.insertMany(requestSpecs);

    console.log('Seeding status history and permanent collection records...');
    const historyDocs = [];
    const recordDocs = [];

    const pushHistory = (requestId, updatedBy, previousStatus, newStatus, remarks, timestamp) => {
      historyDocs.push({
        requestId,
        updatedBy,
        previousStatus,
        newStatus,
        remarks,
        timestamp,
      });
    };

    insertedRequests.forEach((reqDoc, idx) => {
      const created = reqDoc.createdAt;
      pushHistory(reqDoc._id, reqDoc.citizenId, null, 'Pending', 'Request submitted by citizen', created);

      if (reqDoc.status === 'Cancelled') {
        pushHistory(
          reqDoc._id,
          reqDoc.citizenId,
          'Pending',
          'Cancelled',
          reqDoc.remarks || 'Cancelled by citizen',
          reqDoc.updatedAt
        );
      } else if (reqDoc.status === 'Rejected') {
        pushHistory(
          reqDoc._id,
          reqDoc.assignedStaff,
          'Pending',
          'Rejected',
          reqDoc.remarks,
          reqDoc.updatedAt
        );
      } else if (reqDoc.status === 'Accepted') {
        pushHistory(
          reqDoc._id,
          reqDoc.assignedStaff,
          'Pending',
          'Accepted',
          reqDoc.remarks,
          reqDoc.updatedAt
        );
      } else if (reqDoc.status === 'Pickup Scheduled') {
        pushHistory(
          reqDoc._id,
          reqDoc.assignedStaff,
          'Pending',
          'Accepted',
          'Request accepted by collection centre',
          new Date(created.getTime() + 24 * 60 * 60 * 1000)
        );
        pushHistory(
          reqDoc._id,
          reqDoc.assignedStaff,
          'Accepted',
          'Pickup Scheduled',
          reqDoc.remarks,
          reqDoc.updatedAt
        );
      } else if (reqDoc.status === 'Collected') {
        pushHistory(
          reqDoc._id,
          reqDoc.assignedStaff,
          'Pending',
          'Accepted',
          'Request accepted by collection centre',
          new Date(created.getTime() + 1 * 24 * 60 * 60 * 1000)
        );
        pushHistory(
          reqDoc._id,
          reqDoc.assignedStaff,
          'Accepted',
          'Pickup Scheduled',
          'Pickup team assigned',
          new Date(created.getTime() + 2 * 24 * 60 * 60 * 1000)
        );
        pushHistory(
          reqDoc._id,
          reqDoc.assignedStaff,
          'Pickup Scheduled',
          'Collected',
          reqDoc.remarks,
          reqDoc.updatedAt
        );
      } else if (reqDoc.status === 'Completed') {
        const acceptedTime = new Date(created.getTime() + 1 * 24 * 60 * 60 * 1000);
        const scheduledTime = new Date(created.getTime() + 2 * 24 * 60 * 60 * 1000);
        const collectedTime = new Date(created.getTime() + 4 * 24 * 60 * 60 * 1000);
        const completedTime = reqDoc.updatedAt;

        pushHistory(reqDoc._id, reqDoc.assignedStaff, 'Pending', 'Accepted', 'Request verified & accepted', acceptedTime);
        pushHistory(reqDoc._id, reqDoc.assignedStaff, 'Accepted', 'Pickup Scheduled', 'Pickup vehicle scheduled', scheduledTime);
        pushHistory(reqDoc._id, reqDoc.assignedStaff, 'Pickup Scheduled', 'Collected', 'Items collected from citizen address', collectedTime);
        pushHistory(reqDoc._id, reqDoc.assignedStaff, 'Collected', 'Completed', reqDoc.remarks, completedTime);

        recordDocs.push({
          recordId: `REC-2026-000${idx + 1}`,
          requestId: reqDoc._id,
          citizenId: reqDoc.citizenId,
          centreId: reqDoc.centreId,
          staffId: reqDoc.assignedStaff,
          itemType: reqDoc.itemType,
          itemName: reqDoc.itemName,
          quantity: reqDoc.quantity,
          collectionDate: collectedTime,
          completionDate: completedTime,
          finalStatus: 'Completed',
          remarks: reqDoc.remarks,
        });
      }
    });

    await StatusHistory.insertMany(historyDocs);
    await CollectionRecord.insertMany(recordDocs);

    console.log('Database seeded successfully!');
    console.log(`- Collection Centres: ${centres.length}`);
    console.log(`- Users: ${insertedUsers.length} (1 Admin, 3 Staff, 5 Citizens)`);
    console.log(`- Collection Requests: ${insertedRequests.length}`);
    console.log(`- Collection Records: ${recordDocs.length}`);
    console.log(`- Status History Logs: ${historyDocs.length}`);
    process.exit(0);
  } catch (error) {
    console.error('Seeder failed:', error);
    process.exit(1);
  }
};

seedDatabase();
