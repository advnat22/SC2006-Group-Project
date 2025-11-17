import express from 'express';
import { optionalAuth } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';
import * as csvDataService from '../services/csvDataService.js';

const router = express.Router();

// Helper function to convert snake_case to camelCase for response
function formatSchoolForResponse(school) {
  return {
    id: school.id,
    schoolName: school.school_name,
    urlAddress: school.url_address,
    address: school.address,
    postalCode: school.postal_code,
    telephoneNo: school.telephone_no,
    telephoneNo2: school.telephone_no_2,
    faxNo: school.fax_no,
    faxNo2: school.fax_no_2,
    emailAddress: school.email_address,
    mrtDesc: school.mrt_desc,
    busDesc: school.bus_desc,
    principalName: school.principal_name,
    firstVpName: school.first_vp_name,
    secondVpName: school.second_vp_name,
    thirdVpName: school.third_vp_name,
    fourthVpName: school.fourth_vp_name,
    fifthVpName: school.fifth_vp_name,
    sixthVpName: school.sixth_vp_name,
    dgpCode: school.dgp_code,
    zoneCode: school.zone_code,
    typeCode: school.type_code,
    natureCode: school.nature_code,
    sessionCode: school.session_code,
    mainlevelCode: school.mainlevel_code,
    sapInd: school.sap_ind,
    autonomousInd: school.autonomous_ind,
    giftedInd: school.gifted_ind,
    ipInd: school.ip_ind,
    mothertongue1Code: school.mothertongue1_code,
    mothertongue2Code: school.mothertongue2_code,
    mothertongue3Code: school.mothertongue3_code,
    ccas: school.ccas || [],
    subjects: school.subjects || [],
    courses: school.courses || []
  };
}

// Search schools with filters
router.get('/search', optionalAuth, async (req, res, next) => {
  try {
    const {
      query: searchQuery = '',
      type = '',
      zone = '',
      level = '',
      programme = '',
      page = 0,
      size = 20
    } = req.query;

    const result = csvDataService.searchSchools({
      name: searchQuery,
      type,
      zone,
      level,
      programme,
      page: parseInt(page),
      size: parseInt(size)
    });

    const formattedContent = result.content.map(formatSchoolForResponse);

    res.json({
      content: formattedContent,
      pageable: {
        pageNumber: result.number,
        pageSize: result.size,
        offset: result.number * result.size,
        sort: { sorted: false, unsorted: true }
      },
      totalElements: result.totalElements,
      totalPages: result.totalPages,
      last: result.number >= result.totalPages - 1,
      first: result.number === 0,
      numberOfElements: result.numberOfElements,
      size: result.size,
      number: result.number
    });
  } catch (error) {
    next(error);
  }
});

// Get school types
router.get('/types', async (req, res, next) => {
  try {
    const types = csvDataService.getSchoolTypes();
    res.json(types);
  } catch (error) {
    next(error);
  }
});

// Get school regions/zones
router.get('/regions', async (req, res, next) => {
  try {
    const zones = csvDataService.getSchoolZones();
    res.json(zones);
  } catch (error) {
    next(error);
  }
});

// Get available filters
router.get('/filters', async (req, res, next) => {
  try {
    const filters = csvDataService.getFilters();
    res.json(filters);
  } catch (error) {
    next(error);
  }
});

// Get school by ID (MUST BE LAST - catches any path not matched above)
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const school = csvDataService.getSchoolById(id);

    if (!school) {
      throw new ApiError(404, 'School not found');
    }

    res.json(formatSchoolForResponse(school));
  } catch (error) {
    next(error);
  }
});

export default router;
