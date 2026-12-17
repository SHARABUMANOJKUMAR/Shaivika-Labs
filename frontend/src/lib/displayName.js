/**
 * Extracts a clean human-readable display name from an email address.
 * Strips domain, digits, and separators so only the alphabetic name remains.
 * Example: "sania.shaik11.2007@gmail.com" -> "Sania Shaik"
 *          "saniashaik11.2007@gmail.com"  -> "Saniashaik"
 */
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

  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Returns a clean display name for the logged-in user.
 * Avoids showing raw email addresses or email-style usernames with digits/dots.
 */
export function getDisplayName(profile, user) {
  const email = user?.email || profile?.email || '';
  const emailLocal = email ? email.split('@')[0].toLowerCase() : '';
  const rawName = (profile?.full_name || user?.user_metadata?.full_name || '').trim();

  if (rawName) {
    const looksLikeEmailOrHandle =
      rawName.includes('@') ||
      (emailLocal && rawName.toLowerCase() === emailLocal) ||
      (!rawName.includes(' ') && /[0-9._]/.test(rawName));

    if (looksLikeEmailOrHandle) {
      return extractNameFromEmail(rawName);
    }
    return rawName;
  }

  if (email) {
    return extractNameFromEmail(email);
  }

  return 'Member';
}

export function getInitials(name = 'Member') {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) return 'SL';
  return parts.map((p) => p[0].toUpperCase()).join('');
}
