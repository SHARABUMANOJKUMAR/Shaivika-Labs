import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import { env } from '../config/env.js';
import { firestore, requireConfiguredFirebase } from '../config/firebase.js';
import { issueAdminToken, requireAdmin } from '../middleware/adminAuth.js';
import {
  saveUploadedFile,
  serializeDoc,
  serializeDocs,
  sortByDateAsc,
  sortByDateDesc,
} from '../lib/firestoreHelpers.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * POST /api/admin/login
 * Authenticates admin access for /admin using environment-configured credentials.
 */
router.post('/login', (req, res) => {
  if (!env.adminUsername || !env.adminPassword) {
    return res.status(503).json({ error: 'Admin credentials are not configured on the server.' });
  }

  const { username = '', password = '' } = req.body || {};
  if (!safeEqual(username.trim(), env.adminUsername) || !safeEqual(password, env.adminPassword)) {
    return res.status(401).json({ error: 'Invalid admin username or password.' });
  }

  const token = issueAdminToken(username.trim());
  return res.json({
    token,
    admin: { username: username.trim(), role: 'admin' },
  });
});

/**
 * GET /api/admin/session
 * Verifies an existing admin token.
 */
router.get('/session', requireAdmin, (req, res) => {
  return res.json({ ok: true, admin: { username: req.admin.username, role: 'admin' } });
});

/**
 * GET /api/admin/overview
 * Aggregated counts across all collections for the Admin Overview screen.
 */
router.get('/overview', requireAdmin, async (_req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;

  try {
    const [appsSnap, ideasSnap, contactsSnap, eventsSnap, profilesSnap, teamSnap] =
      await Promise.all([
        firestore.collection('applications').get(),
        firestore.collection('ideas').get(),
        firestore.collection('contact_messages').get(),
        firestore.collection('events').get(),
        firestore.collection('profiles').get(),
        firestore.collection('team_spotlight').get(),
      ]);

    const applications = serializeDocs(appsSnap);
    const ideas = serializeDocs(ideasSnap);
    const contacts = serializeDocs(contactsSnap);
    const events = serializeDocs(eventsSnap);
    const profiles = serializeDocs(profilesSnap);
    const teamMembers = serializeDocs(teamSnap);

    return res.json({
      overview: {
        applications: {
          total: applications.length,
          submitted: applications.filter((a) => (a.status || 'Submitted') === 'Submitted').length,
          approved: applications.filter((a) => a.status === 'Approved').length,
          waitlisted: applications.filter((a) => a.status === 'Waitlisted').length,
          rejected: applications.filter((a) => a.status === 'Rejected').length,
        },
        ideas: {
          total: ideas.length,
          featured: ideas.filter((i) => Boolean(i.is_featured)).length,
          underReview: ideas.filter((i) => (i.status || 'Under Review') === 'Under Review').length,
          approved: ideas.filter((i) => i.status === 'Approved').length,
        },
        contacts: {
          total: contacts.length,
          unread: contacts.filter((c) => (c.status || 'new') === 'new').length,
          read: contacts.filter((c) => c.status === 'read').length,
          replied: contacts.filter((c) => c.status === 'replied').length,
        },
        events: {
          total: events.length,
          published: events.filter((e) => e.is_published !== false).length,
        },
        members: {
          totalProfiles: profiles.length,
          admins: profiles.filter((p) => Boolean(p.is_admin)).length,
          teamSpotlight: teamMembers.length,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/applications
 */
router.get('/applications', requireAdmin, async (_req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const snap = await firestore.collection('applications').get();
    return res.json({ applications: sortByDateDesc(serializeDocs(snap)) });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/admin/applications/:id
 * Approve, Waitlist, Reject (deletes from DB), or Edit a Join Us application.
 */
router.patch('/applications/:id', requireAdmin, upload.single('profile_photo'), async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const body = req.body || {};
    const { status, admin_note } = body;

    const ref = firestore.collection('applications').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    const existing = snap.data();
    const now = new Date().toISOString();

    if (status === 'Rejected') {
      await ref.delete();
      if (existing?.user_id) {
        const [outSnap, inSnap] = await Promise.all([
          firestore.collection('community_connections').where('requester_id', '==', existing.user_id).get(),
          firestore.collection('community_connections').where('recipient_id', '==', existing.user_id).get(),
        ]);
        await Promise.all([
          ...outSnap.docs.map((d) => d.ref.delete()),
          ...inSnap.docs.map((d) => d.ref.delete()),
        ]);
      }
      return res.json({ deleted: true, id: req.params.id });
    }

    const updates = {
      updated_at: now,
      reviewed_by: req.admin.username,
    };

    if (status !== undefined) {
      const allowed = ['Submitted', 'Approved', 'Waitlisted'];
      if (!allowed.includes(status)) {
        return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}, Rejected` });
      }
      updates.status = status;
    }

    if (admin_note !== undefined) {
      updates.admin_note = String(admin_note).trim();
    }
    if (body.full_name !== undefined && String(body.full_name).trim()) {
      updates.full_name = String(body.full_name).trim();
    }
    if (body.email !== undefined && String(body.email).trim()) {
      updates.email = String(body.email).trim();
    }
    if (body.role_interest !== undefined) {
      updates.role_interest = String(body.role_interest).trim();
    }
    if (body.domain_interest !== undefined) {
      updates.domain_interest = String(body.domain_interest).trim();
    }
    if (body.portfolio_url !== undefined) {
      updates.portfolio_url = String(body.portfolio_url).trim();
    }
    if (body.motivation !== undefined) {
      updates.motivation = String(body.motivation).trim();
    }
    if (body.skills !== undefined) {
      updates.skills = Array.isArray(body.skills)
        ? body.skills.map((s) => String(s).trim()).filter(Boolean)
        : String(body.skills || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }
    if (req.file) {
      const uploaded = await saveUploadedFile({
        folder: 'applications',
        userId: existing?.user_id || 'public',
        file: req.file,
      });
      updates.avatar_url = uploaded.fileUrl;
    }

    await ref.set(updates, { merge: true });

    if (status && existing?.user_id) {
      await firestore.collection('notifications').add({
        user_id: existing.user_id,
        title: `Application ${status}`,
        message: `Your Shaivika Labs application (${updates.role_interest || existing.role_interest || 'Member'}) is now ${status}.`,
        type: 'application',
        is_read: false,
        related_id: req.params.id,
        created_at: now,
      });
    }

    const updated = await ref.get();
    return res.json({ application: serializeDoc(updated) });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/ideas
 */
router.get('/ideas', requireAdmin, async (_req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const snap = await firestore.collection('ideas').get();
    const ideas = sortByDateDesc(serializeDocs(snap)).map((idea) => ({
      ...idea,
      idea_files: Array.isArray(idea.idea_files) ? idea.idea_files : [],
    }));
    return res.json({ ideas });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/admin/ideas/:id
 * Moderate idea status and toggle featured showcase flag.
 */
router.patch('/ideas/:id', requireAdmin, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const { status, is_featured } = req.body || {};
    const ref = firestore.collection('ideas').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Idea not found.' });
    }

    const updates = { updated_at: new Date().toISOString() };
    if (status !== undefined) {
      const allowed = ['Under Review', 'Approved', 'In Progress', 'Completed', 'Rejected'];
      if (!allowed.includes(status)) {
        return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
      }
      updates.status = status;
    }
    if (typeof is_featured === 'boolean') {
      updates.is_featured = is_featured;
    }

    await ref.set(updates, { merge: true });
    const updated = await ref.get();
    return res.json({ idea: serializeDoc(updated) });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/contacts
 */
router.get('/contacts', requireAdmin, async (_req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const snap = await firestore.collection('contact_messages').get();
    return res.json({ contacts: sortByDateDesc(serializeDocs(snap)) });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/admin/contacts/:id
 * Update read/reply status on contact inbox messages.
 */
router.patch('/contacts/:id', requireAdmin, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const { status, admin_reply_note } = req.body || {};
    const allowed = ['new', 'read', 'replied'];
    if (status !== undefined && !allowed.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
    }

    const ref = firestore.collection('contact_messages').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Contact message not found.' });
    }

    const updates = { updated_at: new Date().toISOString() };
    if (status !== undefined) updates.status = status;
    if (admin_reply_note !== undefined) updates.admin_reply_note = String(admin_reply_note).trim();

    await ref.set(updates, { merge: true });
    const updated = await ref.get();
    return res.json({ contact: serializeDoc(updated) });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/events
 */
router.get('/events', requireAdmin, async (_req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const snap = await firestore.collection('events').get();
    return res.json({ events: sortByDateAsc(serializeDocs(snap), 'event_date') });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/admin/events
 * Add & publish a new event with optional cover banner image, 45-word description limit, and registration close date.
 */
function countWords(str) {
  return String(str || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

router.post('/events', requireAdmin, upload.single('banner'), async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const {
      title,
      description = '',
      event_date,
      registration_close_date = '',
      location = 'Online / Virtual',
      event_type = 'Workshop',
      registration_url = '',
      is_published = true,
      registration_status = 'open',
    } = req.body || {};

    if (!title?.trim() || !event_date) {
      return res.status(400).json({ error: 'Event title and event date are required.' });
    }

    const cleanDesc = String(description || '').trim();
    if (countWords(cleanDesc) > 45) {
      return res.status(400).json({ error: 'Event description must be 45 words or fewer.' });
    }

    let bannerUrl = String(req.body?.banner_url || '').trim();
    if (req.file) {
      const uploaded = await saveUploadedFile({
        folder: 'events',
        userId: 'admin',
        file: req.file,
      });
      bannerUrl = uploaded.fileUrl;
    }

    const published = is_published === true || is_published === 'true';
    const regStatus = registration_status === 'closed' ? 'closed' : 'open';
    const now = new Date().toISOString();
    const payload = {
      title: title.trim(),
      description: cleanDesc,
      event_date: new Date(event_date).toISOString(),
      registration_close_date: registration_close_date
        ? new Date(registration_close_date).toISOString()
        : null,
      location: String(location).trim(),
      event_type: String(event_type).trim(),
      category: String(event_type).trim(),
      banner_url: bannerUrl,
      registration_url: String(registration_url).trim(),
      is_published: published,
      registration_status: regStatus,
      registration_open: regStatus === 'open',
      created_by: req.admin.username,
      created_at: now,
      updated_at: now,
    };

    const ref = await firestore.collection('events').add(payload);
    return res.status(201).json({ event: { id: ref.id, ...payload } });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/admin/events/:id
 * Edit an event, Publish it (open registration), or Close registration.
 */
router.patch('/events/:id', requireAdmin, upload.single('banner'), async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const ref = firestore.collection('events').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const body = req.body || {};
    const updates = { updated_at: new Date().toISOString() };

    if (body.description !== undefined) {
      const cleanDesc = String(body.description).trim();
      if (countWords(cleanDesc) > 45) {
        return res.status(400).json({ error: 'Event description must be 45 words or fewer.' });
      }
      updates.description = cleanDesc;
    }

    if (req.file) {
      const uploaded = await saveUploadedFile({
        folder: 'events',
        userId: 'admin',
        file: req.file,
      });
      updates.banner_url = uploaded.fileUrl;
    } else if (body.banner_url !== undefined) {
      updates.banner_url = String(body.banner_url).trim();
    }

    if (body.title !== undefined && String(body.title).trim()) {
      updates.title = String(body.title).trim();
    }
    if (body.event_date) {
      updates.event_date = new Date(body.event_date).toISOString();
    }
    if (body.registration_close_date !== undefined) {
      updates.registration_close_date = body.registration_close_date
        ? new Date(body.registration_close_date).toISOString()
        : null;
    }
    if (body.location !== undefined) {
      updates.location = String(body.location).trim();
    }
    if (body.event_type !== undefined) {
      updates.event_type = String(body.event_type).trim();
      updates.category = String(body.event_type).trim();
    }
    if (body.is_published !== undefined) {
      updates.is_published = body.is_published === true || body.is_published === 'true';
    }
    if (body.registration_status !== undefined) {
      const regStatus = body.registration_status === 'closed' ? 'closed' : 'open';
      updates.registration_status = regStatus;
      updates.registration_open = regStatus === 'open';
      if (regStatus === 'open' && body.is_published === undefined) {
        updates.is_published = true;
      }
    }

    await ref.set(updates, { merge: true });
    const updated = await ref.get();
    return res.json({ event: serializeDoc(updated) });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/admin/events/:id
 * Deletes an event and its registrations across the project.
 */
router.delete('/events/:id', requireAdmin, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const eventId = req.params.id;
    await firestore.collection('events').doc(eventId).delete();

    const regSnap = await firestore
      .collection('event_registrations')
      .where('event_id', '==', eventId)
      .get();
    if (!regSnap.empty) {
      await Promise.all(regSnap.docs.map((d) => d.ref.delete()));
    }

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/events/:id/applicants
 * Lists all applicants who applied for a specific event.
 */
router.get('/events/:id/applicants', requireAdmin, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const snap = await firestore
      .collection('event_registrations')
      .where('event_id', '==', req.params.id)
      .get();
    const applicants = sortByDateDesc(serializeDocs(snap));
    return res.json({ applicants });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/members
 * Unified list of Registered Users (`profiles`) and Team Spotlight Members (`team_spotlight`)
 * for Admin Access Control + View / Edit / Delete.
 */
router.get('/members', requireAdmin, async (_req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const [profilesSnap, teamSnap] = await Promise.all([
      firestore.collection('profiles').get(),
      firestore.collection('team_spotlight').get(),
    ]);

    const profiles = serializeDocs(profilesSnap);
    const teamMembers = serializeDocs(teamSnap);

    const unified = [];
    const matchedTeamIds = new Set();

    for (const p of profiles) {
      const linkedTeam = teamMembers.find(
        (t) =>
          (t.profile_id && t.profile_id === p.id) ||
          (t.email && p.email && t.email.toLowerCase() === p.email.toLowerCase())
      );
      if (linkedTeam) matchedTeamIds.add(linkedTeam.id);

      unified.push({
        id: p.id,
        profile_id: p.id,
        team_member_id: linkedTeam?.id || null,
        full_name: p.full_name || linkedTeam?.name || 'Member',
        email: p.email || linkedTeam?.email || '',
        role: p.role || linkedTeam?.role || 'Member',
        description: p.bio || linkedTeam?.description || '',
        photoUrl: p.avatar_url || linkedTeam?.photoUrl || '',
        is_admin: Boolean(p.is_admin),
        is_team_member: Boolean(linkedTeam),
        created_at: p.created_at || linkedTeam?.created_at || null,
      });
    }

    for (const t of teamMembers) {
      if (matchedTeamIds.has(t.id)) continue;
      unified.push({
        id: t.id,
        profile_id: t.profile_id || null,
        team_member_id: t.id,
        full_name: t.name || 'Team Member',
        email: t.email || '',
        role: t.role || 'Team Member',
        description: t.description || '',
        photoUrl: t.photoUrl || '',
        is_admin: Boolean(t.is_admin),
        is_team_member: true,
        created_at: t.created_at || null,
      });
    }

    return res.json({ members: sortByDateDesc(unified) });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/admin/members/:id
 * Toggle Admin access and edit member details across both `profiles` and `team_spotlight`.
 */
router.patch('/members/:id', requireAdmin, upload.single('photo'), async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const body = req.body || {};
    const profileId = body.profile_id || req.params.id;
    const teamMemberId = body.team_member_id || req.params.id;

    const [profileSnap, teamSnap] = await Promise.all([
      profileId ? firestore.collection('profiles').doc(profileId).get() : Promise.resolve(null),
      teamMemberId ? firestore.collection('team_spotlight').doc(teamMemberId).get() : Promise.resolve(null),
    ]);

    const hasProfile = Boolean(profileSnap?.exists);
    const hasTeam = Boolean(teamSnap?.exists);

    if (!hasProfile && !hasTeam) {
      return res.status(404).json({ error: 'Member record not found.' });
    }

    let uploadedPhotoUrl;
    if (req.file) {
      const uploaded = await saveUploadedFile({
        folder: 'team-spotlight',
        userId: 'admin',
        file: req.file,
      });
      uploadedPhotoUrl = uploaded.fileUrl;
    }

    const now = new Date().toISOString();
    const parsedAdmin =
      body.is_admin === true || body.is_admin === 'true'
        ? true
        : body.is_admin === false || body.is_admin === 'false'
        ? false
        : undefined;

    if (hasProfile) {
      const pUpdates = { updated_at: now };
      if (parsedAdmin !== undefined) pUpdates.is_admin = parsedAdmin;
      if (body.full_name !== undefined && String(body.full_name).trim()) {
        pUpdates.full_name = String(body.full_name).trim();
      }
      if (body.role !== undefined) pUpdates.role = String(body.role).trim();
      if (body.email !== undefined) pUpdates.email = String(body.email).trim();
      if (body.description !== undefined) pUpdates.bio = String(body.description).trim();
      if (uploadedPhotoUrl) pUpdates.avatar_url = uploadedPhotoUrl;
      await profileSnap.ref.set(pUpdates, { merge: true });
    }

    if (hasTeam) {
      const tUpdates = { updated_at: now };
      if (parsedAdmin !== undefined) tUpdates.is_admin = parsedAdmin;
      const nextName =
        body.full_name !== undefined && String(body.full_name).trim()
          ? String(body.full_name).trim()
          : teamSnap.data()?.name || 'Team Member';
      const nextRole =
        body.role !== undefined ? String(body.role).trim() : teamSnap.data()?.role || 'Team Member';

      if (body.full_name !== undefined && String(body.full_name).trim()) {
        tUpdates.name = nextName;
      }
      if (body.role !== undefined) {
        tUpdates.role = nextRole;
      }
      if (body.full_name !== undefined || body.role !== undefined) {
        tUpdates.greeting = `Hi! I'm ${nextName}, ${nextRole}.`;
      }
      if (body.email !== undefined) tUpdates.email = String(body.email).trim();
      if (body.description !== undefined) tUpdates.description = String(body.description).trim();
      if (uploadedPhotoUrl) tUpdates.photoUrl = uploadedPhotoUrl;
      await teamSnap.ref.set(tUpdates, { merge: true });
    }

    const [updatedProfile, updatedTeam] = await Promise.all([
      hasProfile ? profileSnap.ref.get() : Promise.resolve(null),
      hasTeam ? teamSnap.ref.get() : Promise.resolve(null),
    ]);

    const pData = updatedProfile?.exists ? serializeDoc(updatedProfile) : null;
    const tData = updatedTeam?.exists ? serializeDoc(updatedTeam) : null;

    return res.json({
      member: {
        id: pData?.id || tData?.id,
        profile_id: pData?.id || null,
        team_member_id: tData?.id || null,
        full_name: pData?.full_name || tData?.name || 'Member',
        email: pData?.email || tData?.email || '',
        role: pData?.role || tData?.role || 'Member',
        description: pData?.bio || tData?.description || '',
        photoUrl: pData?.avatar_url || tData?.photoUrl || '',
        is_admin: Boolean(pData?.is_admin ?? tData?.is_admin),
        is_team_member: Boolean(tData),
        created_at: pData?.created_at || tData?.created_at || null,
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/admin/members/:id
 * Deletes a member from BOTH `profiles` and `team_spotlight` collections in Firestore.
 */
router.delete('/members/:id', requireAdmin, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const profileId = req.query.profileId || req.params.id;
    const teamMemberId = req.query.teamMemberId || req.params.id;

    const deletes = [];
    if (profileId) {
      deletes.push(firestore.collection('profiles').doc(String(profileId)).delete());
    }
    if (teamMemberId) {
      deletes.push(firestore.collection('team_spotlight').doc(String(teamMemberId)).delete());
    }
    await Promise.all(deletes);

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/team-members
 * Lists Team Spotlight members managed by Admin.
 */
router.get('/team-members', requireAdmin, async (_req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const snap = await firestore.collection('team_spotlight').get();
    return res.json({ teamMembers: sortByDateDesc(serializeDocs(snap)) });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/admin/team-members
 * Adds a Team Spotlight member from the Admin portal (supports image upload).
 */
router.post('/team-members', requireAdmin, upload.single('photo'), async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    const { name, role, description = '', photoUrl = '' } = req.body || {};
    if (!name?.trim() || !role?.trim()) {
      return res.status(400).json({ error: 'Name and role are required.' });
    }

    let resolvedPhotoUrl = String(photoUrl || '').trim();
    if (req.file) {
      const uploaded = await saveUploadedFile({
        folder: 'team-spotlight',
        userId: 'admin',
        file: req.file,
      });
      resolvedPhotoUrl = uploaded.fileUrl;
    }

    const cleanName = name.trim();
    const cleanRole = role.trim();
    const cleanDesc =
      String(description || '').trim() ||
      `I'm excited to collaborate, share ideas, and build meaningful innovations with the Shaivika Labs community. Welcome to Minds Together!`;

    const now = new Date().toISOString();
    const payload = {
      name: cleanName,
      role: cleanRole,
      photoUrl: resolvedPhotoUrl,
      greeting: `Hi! I'm ${cleanName}, ${cleanRole}.`,
      description: cleanDesc,
      isDefault: false,
      created_by: req.admin.username,
      created_at: now,
    };

    const ref = await firestore.collection('team_spotlight').add(payload);
    return res.status(201).json({ teamMember: { id: ref.id, ...payload } });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/admin/team-members/:id
 */
router.delete('/team-members/:id', requireAdmin, async (req, res, next) => {
  if (!requireConfiguredFirebase(res)) return;
  try {
    await firestore.collection('team_spotlight').doc(req.params.id).delete();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
