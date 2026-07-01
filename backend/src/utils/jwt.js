const jwt = require('jsonwebtoken');

const createToken = (payload, secret, expiresIn) => jwt.sign(payload, secret, { expiresIn });

const verifyToken = (token, secret) => jwt.verify(token, secret);

module.exports = { createToken, verifyToken };
