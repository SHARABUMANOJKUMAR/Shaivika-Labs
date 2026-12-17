import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const STORE_PATH = path.join(DATA_DIR, 'local-community.json');

export function extractNameFromEmail(email = '') {
  const localPart = String(email).split('@')[0] || '';
  if (!localPart) return 'Member';

  const words = localPart
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[0-9]+/g, ' ')
    .replace(/[._+-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'Member';
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

function normalizeDisplayName(rawName, email) {
  const trimmed = String(rawName || '').trim();
  const emailLocal = String(email || '').split('@')[0].toLowerCase();

  if (trimmed) {
    const looksLikeEmailOrHandle =
      trimmed.includes('@') ||
      (emailLocal && trimmed.toLowerCase() === emailLocal) ||
      (!trimmed.includes(' ') && /[0-9._]/.test(trimmed));
    return looksLikeEmailOrHandle ? extractNameFromEmail(trimmed) : trimmed;
  }
  return extractNameFromEmail(email);
}

function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { members: [], connections: [] };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      members: Array.isArray(parsed.members) ? parsed.members : [],
      connections: Array.isArray(parsed.connections) ? parsed.connections : [],
    };
  } catch {
    return { members: [], connections: [] };
  }
}

function writeStore(store) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function makeUserId(email) {
  return `local-${crypto.createHash('sha1').update(email.toLowerCase()).digest('hex').slice(0, 16)}`;
}

function toPublicMember(member, connection = null, viewerId = '') {
  return {
    id: member.id,
    full_name: normalizeDisplayName(member.full_name, member.email),
    avatar_url: member.avatar_url || null,
    role: member.role || 'Community Member',
    category: member.category || 'Innovators',
    bio: member.bio || '',
    skills: Array.isArray(member.skills) ? member.skills : [],
    projects_count: member.projects_count || 0,
    location: member.location || '',
    linkedin_url: member.linkedin_url || '',
    github_url: member.github_url || '',
    created_at: member.created_at,
    connection,
    isSelf: Boolean(viewerId) && viewerId === member.id,
  };
}

export function registerOrLoginLocalMember({ email, fullName, role, category, mode = 'signin' }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error('Email is required.');
  }

  const store = readStore();
  const id = makeUserId(cleanEmail);
  const existingIdx = store.members.findIndex(
    (m) => m.id === id || (m.email && m.email.toLowerCase() === cleanEmail)
  );

  if (existingIdx >= 0) {
    const existing = store.members[existingIdx];
    const nextName =
      mode === 'signup' && String(fullName || '').trim()
        ? normalizeDisplayName(fullName, cleanEmail)
        : normalizeDisplayName(existing.full_name, cleanEmail);

    const updated = {
      ...existing,
      full_name: nextName,
      is_public: true,
    };
    store.members[existingIdx] = updated;
    writeStore(store);
    return updated;
  }

  const created = {
    id,
    email: cleanEmail,
    full_name: normalizeDisplayName(fullName, cleanEmail),
    avatar_url: null,
    role: role || 'Community Member',
    category: category || 'Innovators',
    bio: '',
    skills: [],
    projects_count: 0,
    location: '',
    linkedin_url: '',
    github_url: '',
    is_public: true,
    created_at: new Date().toISOString(),
  };

  store.members.unshift(created);
  writeStore(store);
  return created;
}

export function updateLocalMemberProfile(userId, updates = {}) {
  const store = readStore();
  const idx = store.members.findIndex((m) => m.id === userId);
  if (idx < 0) return null;

  const existing = store.members[idx];
  const nextSkills =
    updates.skills !== undefined
      ? Array.isArray(updates.skills)
        ? updates.skills.map((s) => String(s).trim()).filter(Boolean)
        : String(updates.skills || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
      : existing.skills;

  const updated = {
    ...existing,
    ...(updates.full_name !== undefined && {
      full_name: normalizeDisplayName(updates.full_name, existing.email),
    }),
    ...(updates.avatar_url !== undefined && { avatar_url: updates.avatar_url }),
    ...(updates.role !== undefined && { role: String(updates.role).trim() || existing.role }),
    ...(updates.category !== undefined && { category: updates.category }),
    ...(updates.bio !== undefined && { bio: updates.bio }),
    ...(updates.location !== undefined && { location: updates.location }),
    ...(updates.linkedin_url !== undefined && { linkedin_url: updates.linkedin_url }),
    ...(updates.github_url !== undefined && { github_url: updates.github_url }),
    ...(updates.is_public !== undefined && { is_public: Boolean(updates.is_public) }),
    skills: nextSkills,
  };

  store.members[idx] = updated;
  writeStore(store);
  return updated;
}

export function listLocalCommunity({ search = '', category = 'All', viewerId = '' }) {
  const store = readStore();
  const term = String(search || '').trim().toLowerCase();

  const connectionsMap = {};
  if (viewerId) {
    for (const conn of store.connections) {
      if (conn.requester_id === viewerId || conn.recipient_id === viewerId) {
        const otherId = conn.requester_id === viewerId ? conn.recipient_id : conn.requester_id;
        connectionsMap[otherId] = {
          connectionId: conn.id,
          status: conn.status,
          direction: conn.requester_id === viewerId ? 'outgoing' : 'incoming',
        };
      }
    }
  }

  return store.members
    .filter((m) => m.is_public !== false)
    .filter((m) => !category || category === 'All' || m.category === category)
    .filter((m) => {
      if (!term) return true;
      const haystack = [
        normalizeDisplayName(m.full_name, m.email),
        m.role,
        m.category,
        m.bio,
        ...(Array.isArray(m.skills) ? m.skills : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    })
    .map((m) => toPublicMember(m, connectionsMap[m.id] || null, viewerId));
}

export function createLocalConnection(requesterId, recipientId) {
  if (!requesterId || !recipientId) {
    throw new Error('Both requester and recipient are required.');
  }
  if (requesterId === recipientId) {
    throw new Error('You cannot connect with yourself.');
  }

  const store = readStore();
  const existing = store.connections.find(
    (c) =>
      (c.requester_id === requesterId && c.recipient_id === recipientId) ||
      (c.requester_id === recipientId && c.recipient_id === requesterId)
  );
  if (existing) {
    return { connection: existing, alreadyExists: true };
  }

  const connection = {
    id: `conn-${crypto.randomUUID()}`,
    requester_id: requesterId,
    recipient_id: recipientId,
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  store.connections.push(connection);
  writeStore(store);
  return { connection, alreadyExists: false };
}

export function updateLocalConnection(connectionId, status) {
  if (!['connected', 'declined'].includes(status)) {
    throw new Error('Status must be connected or declined.');
  }
  const store = readStore();
  const idx = store.connections.findIndex((c) => c.id === connectionId);
  if (idx < 0) return null;

  store.connections[idx] = { ...store.connections[idx], status };
  writeStore(store);
  return store.connections[idx];
}
