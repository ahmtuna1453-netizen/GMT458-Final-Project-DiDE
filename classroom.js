'use strict';

// A separate, explicit option for a classroom map with no mail provider.
function signupAvailable(env, hasMailer, domains) {
  return env.DIDE_CLASSROOM_SIGNUP === 'true' && !hasMailer && domains.length === 0;
}

function canSignIn(user, enabled) {
  if (!user.is_active) return false;
  if (!user.classroom_account) return user.email_verified === true;
  return enabled && user.role === 'user' && user.email === null && !user.email_verified;
}

function validate(body, strongPassword) {
  const { username, password } = body || {};
  if (typeof username !== 'string' || !/^[a-zA-Z0-9_]{3,30}$/.test(username)
      || /^(admin|supervisor|dide_demo|root|support|moderator)$/i.test(username)) return 'classroomUsername';
  if (typeof password !== 'string' || !strongPassword(password) || Buffer.byteLength(password) > 72
      || password.includes('\0')) return 'classroomPassword';
  if (Object.keys(body).some(key => !['username', 'password', 'lang'].includes(key))) return 'classroomFields';
  return null;
}

// Keep the number of password hashes and the in-memory list bounded on this single instance.
function limiter(perAddress, total, windowMs) {
  const attempts = [];
  return (key, now = Date.now()) => {
    while (attempts.length && attempts[0].at <= now - windowMs) attempts.shift();
    if (attempts.length >= total || attempts.filter(a => a.key === key).length >= perAddress) return false;
    attempts.push({key, at:now});
    return true;
  };
}

async function createReporter(pool, username, password) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Serialise case-insensitive duplicate checks for concurrent classroom signups.
    await client.query('SELECT pg_advisory_xact_lock(458, hashtext(lower($1)))', [username]);
    const found = await client.query('SELECT 1 FROM public.users WHERE lower(btrim(username))=lower($1) LIMIT 1', [username]);
    if (found.rowCount) {
      await client.query('ROLLBACK');
      return null;
    }
    await client.query("SELECT set_config('app.password_plain', $1, true)", [password]);
    const {rows} = await client.query(
      `INSERT INTO public.users
        (username,password_hash,role,email,email_verified,is_verified,is_active,classroom_account,registration_date)
       VALUES ($1,crypt($2,gen_salt('bf',10)),'user',NULL,false,false,true,true,now())
       RETURNING id,username,role,email`, [username, password]);
    await client.query('COMMIT');
    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505' || error.code === 'P0002') return null;
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { signupAvailable, canSignIn, validate, limiter, createReporter };
