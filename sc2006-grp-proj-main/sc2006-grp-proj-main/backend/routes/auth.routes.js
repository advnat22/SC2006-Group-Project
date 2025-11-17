import express from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth.js';
import { query } from '../config/database.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = express.Router();

// Register user
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;

    if (!username || !email || !password)
      throw new ApiError(400, 'Username, email, and password are required');

    // Admin token request to Keycloak
    const tokenResponse = await axios.post(
      `http://keycloak:8080/realms/${process.env.KEYCLOAK_ADMIN_REALM}/protocol/openid-connect/token`,
      new URLSearchParams({
        grant_type: 'password',
        client_id: process.env.KEYCLOAK_ADMIN_CLIENT_ID,
        username: process.env.KEYCLOAK_ADMIN_USERNAME,
        password: process.env.KEYCLOAK_ADMIN_PASSWORD
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const adminToken = tokenResponse.data.access_token;

    // Create Keycloak user
    const keycloakUser = {
      username,
      email,
      firstName,
      lastName,
      enabled: true,
      credentials: [{ type: 'password', value: password, temporary: false }]
    };

    const createUserResponse = await axios.post(
      `http://keycloak:8080/admin/realms/${process.env.KEYCLOAK_REALM}/users`,
      keycloakUser,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );

    const keycloakId = createUserResponse.headers.location?.split('/').pop() || null;

    // Save the user in your database
    const result = await query(
      `INSERT INTO users (username, email, keycloak_id, first_name, last_name)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, username, email, first_name, last_name, created_at`,
      [username, email, keycloakId, firstName, lastName]
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: result.rows[0]
    });
  } catch (error) {
    if (error.response?.status === 409)
      return next(new ApiError(409, 'User already exists'));

    next(error);
  }
});

// /me endpoint
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const result = await query(
      'SELECT id, username, email, first_name, last_name, created_at FROM users WHERE keycloak_id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      const insertResult = await query(
        `INSERT INTO users (username, email, keycloak_id, first_name, last_name)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, username, email, first_name, last_name, created_at`,
        [req.user.username, req.user.email, req.user.id, req.user.firstName, req.user.lastName]
      );
      return res.json(insertResult.rows[0]);
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// username availability
router.get('/check-username', async (req, res, next) => {
  try {
    const { username } = req.query;

    if (!username) throw new ApiError(400, 'Username is required');

    const result = await query(
      'SELECT COUNT(*) FROM users WHERE username = $1',
      [username]
    );

    res.json({ available: parseInt(result.rows[0].count) === 0 });
  } catch (error) {
    next(error);
  }
});

// email availability
router.get('/check-email', async (req, res, next) => {
  try {
    const { email } = req.query;

    if (!email) throw new ApiError(400, 'Email is required');

    const result = await query(
      'SELECT COUNT(*) FROM users WHERE email = $1',
      [email]
    );

    res.json({ available: parseInt(result.rows[0].count) === 0 });
  } catch (error) {
    next(error);
  }
});

export default router;
