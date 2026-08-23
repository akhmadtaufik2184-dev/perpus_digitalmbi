import { LibraryMember, MemberRole } from '../types';

/**
 * Generate a clean and memorable unique access code for library members
 * Format examples:
 * - Siswa: SISWA-7824
 * - Guru: GURU-3190
 * - Staf: STAF-5042
 * - Umum: ANGGOTA-9201
 */
export function generateUniqueMemberCode(
  role: MemberRole,
  existingMembers: LibraryMember[] = []
): string {
  const prefixMap: Record<MemberRole, string> = {
    siswa: 'SISWA',
    guru: 'GURU',
    staf: 'STAF',
    umum: 'ANGGOTA',
  };

  const prefix = prefixMap[role] || 'ANGGOTA';
  const existingCodes = new Set(existingMembers.map((m) => m.uniqueCode.toUpperCase()));

  let attempts = 0;
  while (attempts < 1000) {
    // Generate 4-digit number between 1000 and 9999
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const candidate = `${prefix}-${randomNum}`;

    if (!existingCodes.has(candidate)) {
      return candidate;
    }
    attempts++;
  }

  // Fallback with timestamp slice
  return `${prefix}-${Date.now().toString().slice(-4)}`;
}

/**
 * Validates a member unique code format
 */
export function isValidMemberCodeFormat(code: string): boolean {
  if (!code) return false;
  const clean = code.trim();
  return clean.length >= 3 && clean.length <= 25;
}
