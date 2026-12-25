/**
 * Utility helpers reconstructed from Metro Module 1126 (AppUtils).
 */
const MIME_MAP: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

export const AppUtils = {
  CUSTOMER: 'HCMUTE',
  CUSTOMER_SLOGAN: 'MY HCMUTE',
  CUSTOMER_FULL_VI: 'Trường Đại học Sư phạm Kỹ thuật TP.HCM',
  CUSTOMER_FULL_EN: 'HCM City University of Technology and Education',
  removeDiacritics(input: string): string {
    return input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D');
  },

  stripHtmlTags(html: string): string {
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  },

  toTitleCase(input: string): string {
    return input
      .toLowerCase()
      .split(/\s+/)
      .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ''))
      .join(' ');
  },

  validateVietnamPhoneNumber(phone: string): boolean {
    return /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(phone.trim());
  },

  containNumber(value: string): boolean {
    return /\d/.test(value);
  },

  convertStringToInteger(value: string, fallback = 0): number {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? fallback : parsed;
  },

  compareAppVersions(v1: string, v2: string): number {
    const a = v1.split('.').map((n) => parseInt(n, 10) || 0);
    const b = v2.split('.').map((n) => parseInt(n, 10) || 0);
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i += 1) {
      const diff = (a[i] || 0) - (b[i] || 0);
      if (diff !== 0) {
        return diff > 0 ? 1 : -1;
      }
    }
    return 0;
  },

  getFileExtension(filename: string): string {
    const idx = filename.lastIndexOf('.');
    return idx >= 0 ? filename.slice(idx).toLowerCase() : '';
  },

  getMimeType(filename: string): string {
    const ext = AppUtils.getFileExtension(filename);
    return MIME_MAP[ext] || 'application/octet-stream';
  },

  isQueryAppearsInCurrentData(query: string, candidate: string): boolean {
    const q = AppUtils.removeDiacritics(query.trim().toLowerCase());
    if (!q) {
      return true;
    }
    return AppUtils.removeDiacritics(candidate.toLowerCase()).includes(q);
  },
};

