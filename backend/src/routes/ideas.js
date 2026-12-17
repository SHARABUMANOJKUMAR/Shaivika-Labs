import express from 'express';
import multer from 'multer';
import { FieldValue } from 'firebase-admin/firestore';
import { requireAuth } from '../middleware/auth.js';
import { firestore } from '../config/firebase.js';
import {
  serializeDoc,
  serializeDocs,
  sortByDateDesc,
  saveUploadedFile,
} from '../lib/firestoreHelpers.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

/**
 * GET /api/ideas
 * Lists all ideas belonging to the authenticated user.
 */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const snap = await firestore.collection('ideas').where('user_id', '==', req.user.id).get();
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
 * GET /api/ideas/:id
 * Fetches a single idea owned by the user.
 */
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const snap = await firestore.collection('ideas').doc(req.params.id).get();
    const idea = serializeDoc(snap);
    if (!idea || idea.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Idea not found.' });
    }
    return res.json({
      idea: {
        ...idea,
        idea_files: Array.isArray(idea.idea_files) ? idea.idea_files : [],
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/ideas
 * Creates a new idea/prototype/research paper in Firestore with optional attachment.
 */
router.post('/', requireAuth, upload.single('attachment'), async (req, res, next) => {
  try {
    const {
      title,
      description,
      domain = 'AI & Machine Learning',
      submission_type = 'Idea',
      supporting_info = '',
      terms_accepted,
    } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Title and description are required.' });
    }

    const accepted = terms_accepted === true || terms_accepted === 'true' || terms_accepted === 'on';
    if (!accepted) {
      return res.status(400).json({ error: 'You must agree to the terms and conditions.' });
    }

    const validTypes = ['Idea', 'Image Prototype', 'Research Paper'];
    const normalizedType = validTypes.includes(submission_type) ? submission_type : 'Idea';

    if ((normalizedType === 'Image Prototype' || normalizedType === 'Research Paper') && !req.file) {
      return res.status(400).json({
        error: `Please upload a supporting file for ${normalizedType}.`,
      });
    }

    const now = new Date().toISOString();
    const ideaRef = firestore.collection('ideas').doc();
    let ideaFiles = [];

    if (req.file) {
      const { filePath, fileUrl } = await saveUploadedFile({
        folder: 'idea-attachments',
        userId: req.user.id,
        file: req.file,
      });

      ideaFiles = [
        {
          id: `file-${Date.now()}`,
          idea_id: ideaRef.id,
          user_id: req.user.id,
          file_name: req.file.originalname,
          file_path: filePath,
          file_url: fileUrl,
          signed_url: fileUrl,
          mime_type: req.file.mimetype,
          file_size: req.file.size,
          created_at: now,
        },
      ];
    }

    const ideaDoc = {
      user_id: req.user.id,
      submission_type: normalizedType,
      title: title.trim(),
      description: description.trim(),
      domain: domain.trim(),
      supporting_info: supporting_info.trim(),
      terms_accepted: true,
      status: 'In Review',
      reach_count: 0,
      collaborators_count: 0,
      idea_files: ideaFiles,
      created_at: now,
      updated_at: now,
    };

    await ideaRef.set(ideaDoc);

    await firestore
      .collection('profiles')
      .doc(req.user.id)
      .set(
        {
          projects_count: FieldValue.increment(1),
          updated_at: now,
        },
        { merge: true }
      );

    await firestore.collection('notifications').add({
      user_id: req.user.id,
      title: 'Idea Submitted for Review',
      message: `Your ${normalizedType.toLowerCase()} "${ideaDoc.title}" has been received and is now In Review.`,
      type: 'idea',
      is_read: false,
      related_id: ideaRef.id,
      created_at: now,
    });

    return res.status(201).json({
      idea: { id: ideaRef.id, ...ideaDoc },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
