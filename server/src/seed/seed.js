/**
 * Seed script — populates the database with a coherent sample data set:
 * an admin user, a regular user, India -> Kerala -> Ernakulam -> Kochi,
 * representatives at every level, and a set of departments.
 *
 * Run with:  npm run seed
 * WARNING: this clears the existing collections it manages.
 */
import 'dotenv/config';
import connectDB from '../config/db.js';
import mongoose from 'mongoose';

import User from '../models/User.js';
import Country from '../models/Country.js';
import State from '../models/State.js';
import District from '../models/District.js';
import LocalBody from '../models/LocalBody.js';
import Representative from '../models/Representative.js';
import Department from '../models/Department.js';
import Bookmark from '../models/Bookmark.js';

const run = async () => {
  await connectDB();

  console.log('🧹 Clearing existing data...');
  await Promise.all([
    User.deleteMany(),
    Country.deleteMany(),
    State.deleteMany(),
    District.deleteMany(),
    LocalBody.deleteMany(),
    Representative.deleteMany(),
    Department.deleteMany(),
    Bookmark.deleteMany(),
  ]);

  // --- Users ----------------------------------------------------------------
  console.log('👤 Creating users...');
  await User.create({
    name: process.env.SEED_ADMIN_NAME || 'Super Admin',
    email: process.env.SEED_ADMIN_EMAIL || 'admin@trackmygov.com',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
  });
  await User.create({
    name: 'Demo User',
    email: 'user@trackmygov.com',
    password: 'User@12345',
    role: 'user',
  });

  // --- Geography ------------------------------------------------------------
  console.log('🌍 Creating geography...');
  const india = await Country.create({
    name: 'India',
    code: 'IN',
    capital: 'New Delhi',
    description:
      'The Republic of India is a federal parliamentary democratic republic in South Asia, the world\'s most populous country.',
    flagUrl: 'https://flagcdn.com/in.svg',
  });

  const kerala = await State.create({
    name: 'Kerala',
    country: india._id,
    capital: 'Thiruvananthapuram',
    type: 'State',
    description: 'A state on the Malabar Coast of southwestern India, known for high literacy and human development.',
  });

  const tamilNadu = await State.create({
    name: 'Tamil Nadu',
    country: india._id,
    capital: 'Chennai',
    type: 'State',
    description: 'A state in southern India known for its temples, classical arts and industry.',
  });

  const ernakulam = await District.create({
    name: 'Ernakulam',
    state: kerala._id,
    headquarters: 'Kakkanad',
    description: 'A central district of Kerala and the commercial capital of the state.',
  });

  const thrissur = await District.create({
    name: 'Thrissur',
    state: kerala._id,
    headquarters: 'Thrissur',
    description: 'The cultural capital of Kerala, famous for the Thrissur Pooram festival.',
  });

  const kochi = await LocalBody.create({
    name: 'Kochi Municipal Corporation',
    district: ernakulam._id,
    type: 'Municipal Corporation',
    population: 677381,
    description: 'The civic body that governs the city of Kochi, the largest urban agglomeration in Kerala.',
  });

  const aluva = await LocalBody.create({
    name: 'Aluva Municipality',
    district: ernakulam._id,
    type: 'Municipality',
    population: 67450,
    description: 'A municipality and major transportation hub in the Ernakulam district.',
  });

  // --- Representatives -------------------------------------------------------
  console.log('🧑‍⚖️ Creating representatives...');
  await Representative.create([
    // Country level
    {
      name: 'Droupadi Murmu',
      position: 'President',
      level: 'country',
      party: 'Independent',
      country: india._id,
      bio: 'The 15th President of India, in office since July 2022.',
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Draupadi_Murmu_official_portrait_higher_version.jpg/440px-Draupadi_Murmu_official_portrait_higher_version.jpg',
      isActive: true,
    },
    {
      name: 'Narendra Modi',
      position: 'Prime Minister',
      level: 'country',
      party: 'Bharatiya Janata Party',
      constituency: 'Varanasi',
      country: india._id,
      bio: 'The 14th and current Prime Minister of India, in office since May 2014.',
      isActive: true,
    },
    // State level
    {
      name: 'Arif Mohammed Khan',
      position: 'Governor',
      level: 'state',
      party: 'Independent',
      state: kerala._id,
      country: india._id,
      bio: 'Served as the Governor of Kerala.',
      isActive: true,
    },
    {
      name: 'Pinarayi Vijayan',
      position: 'Chief Minister',
      level: 'state',
      party: 'Communist Party of India (Marxist)',
      constituency: 'Dharmadam',
      state: kerala._id,
      country: india._id,
      bio: 'The 12th and current Chief Minister of Kerala.',
      isActive: true,
    },
    // District level
    {
      name: 'Hibi Eden',
      position: 'Member of Parliament (Lok Sabha)',
      level: 'district',
      party: 'Indian National Congress',
      constituency: 'Ernakulam',
      district: ernakulam._id,
      state: kerala._id,
      country: india._id,
      bio: 'Member of Parliament representing the Ernakulam constituency.',
      isActive: true,
    },
    {
      name: 'T. J. Vinod',
      position: 'Member of Legislative Assembly (MLA)',
      level: 'district',
      party: 'Indian National Congress',
      constituency: 'Ernakulam',
      district: ernakulam._id,
      state: kerala._id,
      country: india._id,
      bio: 'MLA representing the Ernakulam assembly constituency.',
      isActive: true,
    },
    // Local body level
    {
      name: 'M. Anilkumar',
      position: 'Mayor',
      level: 'localBody',
      party: 'Communist Party of India (Marxist)',
      localBody: kochi._id,
      district: ernakulam._id,
      state: kerala._id,
      country: india._id,
      bio: 'The Mayor of Kochi Municipal Corporation.',
      isActive: true,
    },
    {
      name: 'Councillor (Ward 1)',
      position: 'Councillor',
      level: 'localBody',
      party: 'Independent',
      constituency: 'Ward 1',
      localBody: kochi._id,
      district: ernakulam._id,
      state: kerala._id,
      country: india._id,
      bio: 'Ward councillor in the Kochi Municipal Corporation.',
      isActive: true,
    },
  ]);

  // --- Departments ----------------------------------------------------------
  console.log('🏛️ Creating departments...');
  await Department.create([
    {
      name: 'Ministry of Home Affairs',
      category: 'Internal Security',
      level: 'country',
      country: india._id,
      head: 'Union Home Minister',
      description: 'Responsible for internal security, border management and centre-state relations.',
      website: 'https://www.mha.gov.in',
    },
    {
      name: 'Ministry of Finance',
      category: 'Finance',
      level: 'country',
      country: india._id,
      head: 'Union Finance Minister',
      description: 'Concerned with taxation, financial legislation, financial institutions and the Union Budget.',
      website: 'https://finmin.nic.in',
    },
    {
      name: 'Kerala Department of Health',
      category: 'Health',
      level: 'state',
      state: kerala._id,
      country: india._id,
      head: 'State Health Minister',
      description: 'Manages public health services and hospitals across Kerala.',
      website: 'https://dhs.kerala.gov.in',
    },
    {
      name: 'Kerala Public Works Department',
      category: 'Infrastructure',
      level: 'state',
      state: kerala._id,
      country: india._id,
      head: 'PWD Secretary',
      description: 'Responsible for roads, bridges and public buildings in Kerala.',
    },
    {
      name: 'Ernakulam District Collectorate',
      category: 'Administration',
      level: 'district',
      district: ernakulam._id,
      state: kerala._id,
      country: india._id,
      head: 'District Collector',
      description: 'The principal administrative office of the Ernakulam district.',
    },
    {
      name: 'Kochi Corporation Health Wing',
      category: 'Health',
      level: 'localBody',
      localBody: kochi._id,
      district: ernakulam._id,
      state: kerala._id,
      country: india._id,
      head: 'Health Officer',
      description: 'Handles sanitation, waste management and public health within Kochi city.',
    },
  ]);

  console.log('✅ Seed complete!');
  console.log('-----------------------------------------');
  console.log('Admin login:', process.env.SEED_ADMIN_EMAIL || 'admin@trackmygov.com');
  console.log('Admin pass :', process.env.SEED_ADMIN_PASSWORD || 'Admin@12345');
  console.log('User login :', 'user@trackmygov.com / User@12345');
  console.log('-----------------------------------------');

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
