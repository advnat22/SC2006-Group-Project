import pg from 'pg';
const { Pool } = pg;

let pool;

export const initDatabase = async () => {
  pool = new Pool({
    host: process.env.DB_HOST || 'postgres',   // IMPORTANT: Docker hostname
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'schoolsearch',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    const client = await pool.connect();
    console.log('✅ Database connected successfully');

    await createTables(client);

    client.release();
  } catch (error) {
    console.error('❌ Database connection error:', error);
    throw error;
  }
};

const createTables = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      keycloak_id VARCHAR(255) UNIQUE,
      first_name VARCHAR(255),
      last_name VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS schools (
      id BIGSERIAL PRIMARY KEY,
      school_name VARCHAR(500),
      url_address VARCHAR(500),
      address VARCHAR(500),
      postal_code VARCHAR(50),
      telephone_no VARCHAR(50),
      telephone_no2 VARCHAR(50),
      fax_no VARCHAR(50),
      fax_no2 VARCHAR(50),
      email_address VARCHAR(255),
      mrt_desc TEXT,
      bus_desc TEXT,
      principal_name VARCHAR(255),
      first_vp_name VARCHAR(255),
      second_vp_name VARCHAR(255),
      third_vp_name VARCHAR(255),
      fourth_vp_name VARCHAR(255),
      fifth_vp_name VARCHAR(255),
      sixth_vp_name VARCHAR(255),
      dgp_code VARCHAR(50),
      zone_code VARCHAR(50),
      type_code VARCHAR(50),
      nature_code VARCHAR(50),
      session_code VARCHAR(50),
      mainlevel_code VARCHAR(50),
      sap_ind VARCHAR(10),
      autonomous_ind VARCHAR(10),
      gifted_ind VARCHAR(10),
      ip_ind VARCHAR(10),
      mothertongue1_code VARCHAR(50),
      mothertongue2_code VARCHAR(50),
      mothertongue3_code VARCHAR(50)
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS school_ccas (
      id BIGSERIAL PRIMARY KEY,
      school_id BIGINT REFERENCES schools(id) ON DELETE CASCADE,
      cca_name VARCHAR(255),
      cca_grouping_desc VARCHAR(255)
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS school_subjects (
      id BIGSERIAL PRIMARY KEY,
      school_id BIGINT REFERENCES schools(id) ON DELETE CASCADE,
      subject_code VARCHAR(50),
      subject_desc VARCHAR(255)
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS polytechnic_courses (
      id BIGSERIAL PRIMARY KEY,
      school_id BIGINT REFERENCES schools(id) ON DELETE CASCADE,
      course_name VARCHAR(500),
      aggregate_type VARCHAR(100),
      aggregate VARCHAR(50)
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS saved_schools (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
      school_id BIGINT REFERENCES schools(id) ON DELETE CASCADE,
      saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, school_id)
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS school_notes (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
      school_id BIGINT REFERENCES schools(id) ON DELETE CASCADE,
      title VARCHAR(255),
      content TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_schools_school_name ON schools(school_name);
    CREATE INDEX IF NOT EXISTS idx_schools_type_code ON schools(type_code);
    CREATE INDEX IF NOT EXISTS idx_schools_zone_code ON schools(zone_code);
    CREATE INDEX IF NOT EXISTS idx_schools_mainlevel_code ON schools(mainlevel_code);
    CREATE INDEX IF NOT EXISTS idx_saved_schools_user_id ON saved_schools(user_id);
    CREATE INDEX IF NOT EXISTS idx_saved_schools_school_id ON saved_schools(school_id);
    CREATE INDEX IF NOT EXISTS idx_school_notes_user_id ON school_notes(user_id);
    CREATE INDEX IF NOT EXISTS idx_school_notes_school_id ON school_notes(school_id);
    CREATE INDEX IF NOT EXISTS idx_school_ccas_school_id ON school_ccas(school_id);
    CREATE INDEX IF NOT EXISTS idx_school_subjects_school_id ON school_subjects(school_id);
    CREATE INDEX IF NOT EXISTS idx_polytechnic_courses_school_id ON polytechnic_courses(school_id);
  `);

  console.log('✅ Database tables initialized');
};

export const getPool = () => {
  if (!pool) throw new Error('Database pool not initialized');
  return pool;
};

export const query = (text, params) => {
  return getPool().query(text, params);
};
