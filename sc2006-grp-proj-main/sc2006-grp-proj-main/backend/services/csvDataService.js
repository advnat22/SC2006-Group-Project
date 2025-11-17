import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import csvParser from 'csv-parser';
import { query } from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Data cache
let schoolsData = [];
let ccasData = [];
let subjectsData = [];
let coursesData = [];
let isDataLoaded = false;

/**
 * Load CSV file and return parsed data
 */
function loadCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

/**
 * Normalize school name for matching
 */
function normalizeSchoolName(name) {
  return name?.trim().toUpperCase() || '';
}

/**
 * Load all CSV data into memory
 */
export async function loadAllData() {
  if (isDataLoaded) {
    return;
  }

  try {
    // Check if running in Docker (CSV_DATA_PATH env var) or local dev
    const databasePath = process.env.CSV_DATA_PATH || path.join(__dirname, '../../database');
    
    console.log('📂 Loading CSV data from:', databasePath);
    
    // Load all CSV files
    const [schools, ccas, subjects, courses] = await Promise.all([
      loadCSV(path.join(databasePath, 'Generalinformationofschools.csv')),
      loadCSV(path.join(databasePath, 'CocurricularactivitiesCCAs.csv')),
      loadCSV(path.join(databasePath, 'SubjectsOffered.csv')),
      loadCSV(path.join(databasePath, 'Polytechnic Courses.csv'))
    ]);

    // Process schools data and assign IDs
    schoolsData = schools.map((school, index) => ({
      id: index + 1,
      school_name: school.school_name,
      url_address: school.url_address,
      address: school.address,
      postal_code: school.postal_code,
      telephone_no: school.telephone_no,
      telephone_no_2: school.telephone_no_2,
      fax_no: school.fax_no,
      fax_no_2: school.fax_no_2,
      email_address: school.email_address,
      mrt_desc: school.mrt_desc,
      bus_desc: school.bus_desc,
      principal_name: school.principal_name,
      first_vp_name: school.first_vp_name,
      second_vp_name: school.second_vp_name,
      third_vp_name: school.third_vp_name,
      fourth_vp_name: school.fourth_vp_name,
      fifth_vp_name: school.fifth_vp_name,
      sixth_vp_name: school.sixth_vp_name,
      dgp_code: school.dgp_code,
      zone_code: school.zone_code,
      type_code: school.type_code,
      nature_code: school.nature_code,
      session_code: school.session_code,
      mainlevel_code: school.mainlevel_code,
      sap_ind: school.sap_ind,
      autonomous_ind: school.autonomous_ind,
      gifted_ind: school.gifted_ind,
      ip_ind: school.ip_ind,
      mothertongue1_code: school.mothertongue1_code,
      mothertongue2_code: school.mothertongue2_code,
      mothertongue3_code: school.mothertongue3_code
    }));

    ccasData = ccas;
    subjectsData = subjects;
    coursesData = courses;

    isDataLoaded = true;
    console.log(`✅ Loaded ${schoolsData.length} schools`);
    console.log(`✅ Loaded ${ccasData.length} CCAs`);
    console.log(`✅ Loaded ${subjectsData.length} subjects`);
    console.log(`✅ Loaded ${coursesData.length} courses`);
  } catch (error) {
    console.error('❌ Error loading CSV data:', error);
    throw error;
  }
}

/**
 * Search schools with filters and pagination
 */
export function searchSchools(filters = {}) {
  const {
    name = '',
    type = '',
    zone = '',
    level = '',
    programme = '',
    page = 0,
    size = 20
  } = filters;

  let results = [...schoolsData];

  // Filter by name
  if (name) {
    const searchTerm = name.toLowerCase();
    results = results.filter(school => 
      school.school_name?.toLowerCase().includes(searchTerm)
    );
  }

  // Filter by type
  if (type) {
    results = results.filter(school => school.type_code === type);
  }

  // Filter by zone
  if (zone) {
    results = results.filter(school => school.zone_code === zone);
  }

  // Filter by level
  if (level) {
    results = results.filter(school => school.mainlevel_code === level);
  }

  // Filter by programme
  if (programme) {
    switch (programme.toUpperCase()) {
      case 'IP':
        results = results.filter(school => school.ip_ind === 'Yes');
        break;
      case 'SAP':
        results = results.filter(school => school.sap_ind === 'Yes');
        break;
      case 'AUTONOMOUS':
        results = results.filter(school => school.autonomous_ind === 'Yes');
        break;
      case 'GIFTED':
        results = results.filter(school => school.gifted_ind === 'Yes');
        break;
    }
  }

  // Pagination
  const totalElements = results.length;
  const totalPages = Math.ceil(totalElements / size);
  const start = page * size;
  const end = start + size;
  const content = results.slice(start, end);

  return {
    content,
    totalElements,
    totalPages,
    size,
    number: page,
    numberOfElements: content.length
  };
}

/**
 * Get school by ID
 */
export function getSchoolById(id) {
  const school = schoolsData.find(s => s.id === parseInt(id));
  if (!school) {
    return null;
  }

  // Get related CCAs
  const normalizedSchoolName = normalizeSchoolName(school.school_name);
  const schoolCCAs = ccasData.filter(cca => 
    normalizeSchoolName(cca.School_name) === normalizedSchoolName
  );

  // Get related subjects
  const schoolSubjects = subjectsData.filter(subject => 
    normalizeSchoolName(subject.School_Name) === normalizedSchoolName
  );

  // Get related courses (for polytechnics)
  const schoolCourses = coursesData.filter(course => 
    normalizeSchoolName(course.school) === normalizedSchoolName
  );

  return {
    ...school,
    ccas: schoolCCAs.map(cca => ({
      cca_name: cca.cca_generic_name || cca.cca_customized_name,
      cca_grouping_desc: cca.cca_grouping_desc
    })),
    subjects: schoolSubjects.map(subject => ({
      subject_desc: subject.Subject_Desc
    })),
    courses: schoolCourses.map(course => ({
      course_name: course.course_name,
      polytechnic: course['﻿Polytechnic'] || course.Polytechnic
    }))
  };
}

/**
 * Get distinct school types
 */
export function getSchoolTypes() {
  const types = new Set();
  schoolsData.forEach(school => {
    if (school.type_code && school.type_code !== 'na') {
      types.add(school.type_code);
    }
  });
  return Array.from(types).sort();
}

/**
 * Get distinct zones
 */
export function getSchoolZones() {
  const zones = new Set();
  schoolsData.forEach(school => {
    if (school.zone_code && school.zone_code !== 'na') {
      zones.add(school.zone_code);
    }
  });
  return Array.from(zones).sort();
}

/**
 * Get distinct levels
 */
export function getSchoolLevels() {
  const levels = new Set();
  schoolsData.forEach(school => {
    if (school.mainlevel_code && school.mainlevel_code !== 'na') {
      levels.add(school.mainlevel_code);
    }
  });
  return Array.from(levels).sort();
}

/**
 * Get all filters
 */
export function getFilters() {
  return {
    types: getSchoolTypes(),
    zones: getSchoolZones(),
    levels: getSchoolLevels(),
    programmes: ['IP', 'SAP', 'Autonomous', 'Gifted']
  };
}

export async function syncDatabase() {
  const countRes = await query('SELECT COUNT(*) FROM schools');
  const hasSchools = parseInt(countRes.rows[0].count) > 0;
  if (hasSchools) return;

  const nameToId = new Map();

  for (const school of schoolsData) {
    const insertRes = await query(
      `INSERT INTO schools (
        school_name, url_address, address, postal_code, telephone_no, telephone_no2, fax_no, fax_no2, email_address,
        mrt_desc, bus_desc, principal_name, first_vp_name, second_vp_name, third_vp_name, fourth_vp_name, fifth_vp_name,
        sixth_vp_name, dgp_code, zone_code, type_code, nature_code, session_code, mainlevel_code, sap_ind, autonomous_ind,
        gifted_ind, ip_ind, mothertongue1_code, mothertongue2_code, mothertongue3_code
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31
      ) RETURNING id`,
      [
        school.school_name, school.url_address, school.address, school.postal_code, school.telephone_no, school.telephone_no_2,
        school.fax_no, school.fax_no_2, school.email_address, school.mrt_desc, school.bus_desc, school.principal_name,
        school.first_vp_name, school.second_vp_name, school.third_vp_name, school.fourth_vp_name, school.fifth_vp_name,
        school.sixth_vp_name, school.dgp_code, school.zone_code, school.type_code, school.nature_code, school.session_code,
        school.mainlevel_code, school.sap_ind, school.autonomous_ind, school.gifted_ind, school.ip_ind,
        school.mothertongue1_code, school.mothertongue2_code, school.mothertongue3_code
      ]
    );
    const id = insertRes.rows[0].id;
    nameToId.set(normalizeSchoolName(school.school_name), id);
  }

  for (const cca of ccasData) {
    const sid = nameToId.get(normalizeSchoolName(cca.School_name));
    if (!sid) continue;
    await query(
      `INSERT INTO school_ccas (school_id, cca_name, cca_grouping_desc) VALUES ($1, $2, $3)`,
      [sid, cca.cca_generic_name || cca.cca_customized_name, cca.cca_grouping_desc]
    );
  }

  for (const subject of subjectsData) {
    const sid = nameToId.get(normalizeSchoolName(subject.School_Name));
    if (!sid) continue;
    await query(
      `INSERT INTO school_subjects (school_id, subject_code, subject_desc) VALUES ($1, $2, $3)`,
      [sid, subject.Subject_Code || null, subject.Subject_Desc]
    );
  }

  for (const course of coursesData) {
    const sid = nameToId.get(normalizeSchoolName(course.school));
    if (!sid) continue;
    await query(
      `INSERT INTO polytechnic_courses (school_id, course_name, aggregate_type, aggregate) VALUES ($1, $2, $3, $4)`,
      [sid, course.course_name, course.aggregate_type || null, course.aggregate || null]
    );
  }
}