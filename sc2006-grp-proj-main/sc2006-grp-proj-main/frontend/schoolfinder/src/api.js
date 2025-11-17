// src/api.js

import SCHOOLS from './data/schools_combined.json';

// Simulate network delay for demo purposes
const simulateDelay = () => new Promise(resolve => setTimeout(resolve, 100));

// Fetch all schools
export async function fetchAllSchools() {
  await simulateDelay();
  return SCHOOLS;
}

// Fetch a single school by ID
export async function fetchSchoolById(id) {
  await simulateDelay();
  return SCHOOLS.find((s) => s.id === Number(id)) || null;
}
