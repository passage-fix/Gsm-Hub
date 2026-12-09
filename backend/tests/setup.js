// Runs before every test file. Gives config a valid environment.
// Integration tests use TEST_DATABASE_URL (a separate Neon branch). Unit tests never connect.
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET ||= 'test-secret-that-is-long-enough-for-hs256-use';
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgres://unused:unused@localhost:5432/unused';
process.env.CLIENT_URL = 'http://localhost:5173';
