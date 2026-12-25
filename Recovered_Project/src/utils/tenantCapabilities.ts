/**
 * Tenant capability flags & utilities reconstructed 1:1 from Metro Module 2046 (Hermes_Source/output.js).
 */
export type TenantCapability =
  | 'admission.online'
  | 'schedule.groupByShift'
  | 'schedule.scheduleWithEvent';

const TENANT_CAPABILITY_MAP: Record<string, TenantCapability[]> = {
  UKH: ['admission.online'],
  YU: ['schedule.groupByShift', 'schedule.scheduleWithEvent'],
};

export function hasTenantCapability(customerCode: string, capability: TenantCapability): boolean {
  const normalized = customerCode || '';
  const capabilities = TENANT_CAPABILITY_MAP[normalized];
  if (!capabilities) {
    return false;
  }
  return capabilities.includes(capability);
}

export function isTruthyConfig(value: unknown): boolean {
  return value === true || value === 'true';
}

export function isAdmissionEnabled(customerCode: string, admissionConfigFlag: unknown): boolean {
  return hasTenantCapability(customerCode, 'admission.online') && isTruthyConfig(admissionConfigFlag);
}

