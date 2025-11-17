import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';

// IMPORTANT: use the Keycloak container hostname
const jwksUri =
  process.env.KEYCLOAK_JWK_SET_URI ||
  'http://keycloak:8080/realms/schoolsearch/protocol/openid-connect/certs';

const client = jwksClient({
  jwksUri,
  cache: true,
  cacheMaxAge: 86400000 // 24 hours
});

const getKey = (header, callback) => {
  client.getSigningKey(header.kid, (err, key) => {
    if (err) return callback(err);

    const signingKey = key.publicKey || key.rsaPublicKey;
    callback(null, signingKey);
  });
};

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer '))
      return res.status(401).json({ message: 'No token provided' });

    const token = authHeader.substring(7);

    jwt.verify(
      token,
      getKey,
      {
        audience: process.env.KEYCLOAK_CLIENT_ID,
        issuer: process.env.KEYCLOAK_ISSUER_URI || 'http://keycloak:8080/realms/schoolsearch',
        algorithms: ['RS256']
      },
      (err, decoded) => {
        if (err)
          return res.status(401).json({ message: 'Invalid token', error: err.message });

        req.user = {
          id: decoded.sub,
          username: decoded.preferred_username,
          email: decoded.email,
          firstName: decoded.given_name,
          lastName: decoded.family_name
        };

        next();
      }
    );
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ message: 'Authentication failed' });
  }
};

// Optional bearer token
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return next();

    const token = authHeader.substring(7);

    jwt.verify(
      token,
      getKey,
      {
        audience: process.env.KEYCLOAK_CLIENT_ID,
        issuer: process.env.KEYCLOAK_ISSUER_URI || 'http://keycloak:8080/realms/schoolsearch',
        algorithms: ['RS256']
      },
      (err, decoded) => {
        if (!err) {
          req.user = {
            id: decoded.sub,
            username: decoded.preferred_username,
            email: decoded.email,
            firstName: decoded.given_name,
            lastName: decoded.family_name
          };
        }
        next();
      }
    );
  } catch {
    next();
  }
};
