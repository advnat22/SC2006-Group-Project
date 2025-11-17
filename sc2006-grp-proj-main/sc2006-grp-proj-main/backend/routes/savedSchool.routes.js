import express from 'express';
import { query } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = express.Router();

// Get user's database ID
const getUserDbId = async (keycloakId) => {
  const result = await query('SELECT id FROM users WHERE keycloak_id = $1', [keycloakId]);
  if (result.rows.length === 0) {
    throw new ApiError(404, 'User not found');
  }
  return result.rows[0].id;
};

// Save a school
router.post('/:schoolId', authenticate, async (req, res, next) => {
  try {
    const { schoolId } = req.params;
    const userId = await getUserDbId(req.user.id);

    // Check if school exists
    const schoolCheck = await query('SELECT id FROM schools WHERE id = $1', [schoolId]);
    if (schoolCheck.rows.length === 0) {
      throw new ApiError(404, 'School not found');
    }

    // Save school (ignore if already saved)
    await query(
      `INSERT INTO saved_schools (user_id, school_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, school_id) DO NOTHING`,
      [userId, schoolId]
    );

    res.json({ message: 'School saved successfully', schoolId });
  } catch (error) {
    next(error);
  }
});

// Unsave a school
router.delete('/:schoolId', authenticate, async (req, res, next) => {
  try {
    const { schoolId } = req.params;
    const userId = await getUserDbId(req.user.id);

    await query(
      'DELETE FROM saved_schools WHERE user_id = $1 AND school_id = $2',
      [userId, schoolId]
    );

    res.json({ message: 'School unsaved successfully', schoolId });
  } catch (error) {
    next(error);
  }
});

// Check if school is saved
router.get('/:schoolId/status', authenticate, async (req, res, next) => {
  try {
    const { schoolId } = req.params;
    const userId = await getUserDbId(req.user.id);

    const result = await query(
      'SELECT COUNT(*) FROM saved_schools WHERE user_id = $1 AND school_id = $2',
      [userId, schoolId]
    );

    const saved = parseInt(result.rows[0].count) > 0;
    res.json({ saved });
  } catch (error) {
    next(error);
  }
});

// Get saved schools count
router.get('/count', authenticate, async (req, res, next) => {
  try {
    const userId = await getUserDbId(req.user.id);

    const result = await query(
      'SELECT COUNT(*) FROM saved_schools WHERE user_id = $1',
      [userId]
    );

    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    next(error);
  }
});

// Get all saved schools
router.get('/', authenticate, async (req, res, next) => {
  try {
    const userId = await getUserDbId(req.user.id);

    const result = await query(
      `SELECT s.* FROM schools s
       INNER JOIN saved_schools ss ON s.id = ss.school_id
       WHERE ss.user_id = $1
       ORDER BY ss.saved_at DESC`,
      [userId]
    );

    // Get related data for each school
    const schools = await Promise.all(result.rows.map(async (school) => {
      const ccasResult = await query(
        'SELECT cca_name, cca_grouping_desc FROM school_ccas WHERE school_id = $1',
        [school.id]
      );

      const subjectsResult = await query(
        'SELECT subject_code, subject_desc FROM school_subjects WHERE school_id = $1',
        [school.id]
      );

      const coursesResult = await query(
        'SELECT course_name, aggregate_type, aggregate FROM polytechnic_courses WHERE school_id = $1',
        [school.id]
      );

      return {
        id: school.id,
        schoolName: school.school_name,
        urlAddress: school.url_address,
        address: school.address,
        postalCode: school.postal_code,
        telephoneNo: school.telephone_no,
        emailAddress: school.email_address,
        mrtDesc: school.mrt_desc,
        busDesc: school.bus_desc,
        principalName: school.principal_name,
        typeCode: school.type_code,
        zoneCode: school.zone_code,
        mainlevelCode: school.mainlevel_code,
        sapInd: school.sap_ind,
        autonomousInd: school.autonomous_ind,
        giftedInd: school.gifted_ind,
        ipInd: school.ip_ind,
        ccas: ccasResult.rows.map(c => ({
          ccaName: c.cca_name,
          ccaGroupingDesc: c.cca_grouping_desc
        })),
        subjects: subjectsResult.rows.map(s => ({
          subjectCode: s.subject_code,
          subjectDesc: s.subject_desc
        })),
        courses: coursesResult.rows.map(c => ({
          courseName: c.course_name,
          aggregateType: c.aggregate_type,
          aggregate: c.aggregate
        }))
      };
    }));

    res.json(schools);
  } catch (error) {
    next(error);
  }
});

export default router;
