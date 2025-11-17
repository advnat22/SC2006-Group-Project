// --- START of Logic from school.routes.js (Simulated Import) ---

/**
 * Helper function to convert snake_case to camelCase for response
 */
function formatSchoolForResponse(school) {
  if (!school) return null;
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
    sapInd: school.sap_ind,
    ipInd: school.ip_ind,
  };
}

// --- END of Logic from school.routes.js ---

// Helper function to run the test suite and act as a health check
function runHealthCheck() {
  let testsPassed = 0;
  let testsFailed = 0;

  const mockSchoolDbRecord = {
    id: 99,
    school_name: 'Example Primary',
    url_address: 'http://example.edu.sg',
    postal_code: '123456',
    telephone_no: '65551111',
    zone_code: 'EAST',
    sap_ind: 'Y',
    ip_ind: 'N',
    // fields with null/undefined values are omitted in database rows
  };

  // 1. Basic conversion test
  try {
    const formatted = formatSchoolForResponse(mockSchoolDbRecord);
    if (formatted.id !== 99 || formatted.schoolName !== 'Example Primary' || formatted.postalCode !== '123456') {
      throw new Error('Basic snake_case to camelCase conversion failed.');
    }
    testsPassed++;
  } catch (e) {
    console.error(`Test 1 Failed: ${e.message}`);
    testsFailed++;
  }

  // 2. Check boolean/indicator fields
  try {
    const formatted = formatSchoolForResponse(mockSchoolDbRecord);
    if (formatted.sapInd !== 'Y' || formatted.ipInd !== 'N' || formatted.zoneCode !== 'EAST') {
      throw new Error('Indicator/Code fields mismatch.');
    }
    testsPassed++;
  } catch (e) {
    console.error(`Test 2 Failed: ${e.message}`);
    testsFailed++;
  }

  // 3. Handling null/undefined input
  try {
    const result = formatSchoolForResponse(undefined);
    if (result !== null) {
      throw new Error('Failed to handle undefined input (should return null).');
    }
    testsPassed++;
  } catch (e) {
    console.error(`Test 3 Failed: ${e.message}`);
    testsFailed++;
  }

  if (testsFailed > 0) {
    throw new Error(`FAIL: formatSchoolForResponse tests failed. Passed: ${testsPassed}, Failed: ${testsFailed}`);
  }
  console.log(`PASS: formatSchoolForResponse unit tests passed. (${testsPassed} tests)`);
}

runHealthCheck();