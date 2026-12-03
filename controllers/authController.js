const crypto = require('node:crypto');
const { promisify } = require('node:util');
const User = require('../models/User');

const scrypt = promisify(crypto.scrypt);
const TOKEN_SECRET = process.env.AUTH_SECRET || crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'school_session';
const SESSION_AGE = 7 * 24 * 60 * 60 * 1000;

function sign(payload) {
    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
    return `${encoded}.${signature}`;
}

function verify(token) {
    if (!token || typeof token !== 'string') return null;
    const [encoded, signature] = token.split('.');
    if (!encoded || !signature) return null;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest();
    let actual;
    try { actual = Buffer.from(signature, 'base64url'); } catch { return null; }
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    try {
        const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString());
        return payload.exp > Date.now() ? payload : null;
    } catch { return null; }
}

function setSession(res, user) {
    const token = sign({ id: user.id, exp: Date.now() + SESSION_AGE });
    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_AGE
    });
}

exports.authenticate = async (req, res, next) => {
    const cookies = Object.fromEntries((req.headers.cookie || '').split(';').map(part => {
        const index = part.indexOf('=');
        return index < 0 ? ['', ''] : [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())];
    }));
    const payload = verify(cookies[COOKIE_NAME]);
    if (!payload) return res.status(401).json({ message: 'Please log in to continue.' });
    try {
        const user = await User.findById(payload.id).select('_id name email');
        if (!user) return res.status(401).json({ message: 'Please log in to continue.' });
        req.user = user;
        next();
    } catch (error) { next(error); }
};

exports.register = async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (name.length < 2 || name.length > 80) return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ message: 'Enter a valid email address.' });
    if (password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });
    try {
        const salt = crypto.randomBytes(16).toString('hex');
        const derived = await scrypt(password, salt, 64);
        const user = await User.create({ name, email, passwordHash: `${salt}:${derived.toString('hex')}` });
        setSession(res, user);
        res.status(201).json({ user: { name: user.name, email: user.email } });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
        res.status(500).json({ message: 'Unable to create account.' });
    }
};

exports.login = async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Email or password is incorrect.' });
        const [salt, stored] = user.passwordHash.split(':');
        const derived = await scrypt(password, salt, 64);
        const expected = Buffer.from(stored, 'hex');
        if (expected.length !== derived.length || !crypto.timingSafeEqual(expected, derived)) {
            return res.status(401).json({ message: 'Email or password is incorrect.' });
        }
        setSession(res, user);
        res.json({ user: { name: user.name, email: user.email } });
    } catch (error) { res.status(500).json({ message: 'Unable to log in right now.' }); }
};

exports.me = (req, res) => res.json({ user: { name: req.user.name, email: req.user.email } });
exports.listUsers = async (req, res) => {
    try {
        const users = await User.find({}, 'name email createdAt').sort({ createdAt: -1 }).lean();
        res.json({ users });
    } catch (error) {
        res.status(500).json({ message: 'Unable to load user accounts.' });
    }
};
exports.logout = (req, res) => {
    res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });
    res.json({ message: 'You are signed out.' });
};
