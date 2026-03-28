import { v1 as uuidv1, v4 as uuidv4 } from 'uuid';

export type UUIDVersion = 'v1' | 'v4';

export interface UUIDOptions {
  version: UUIDVersion;
  count: number;
  upperCase?: boolean;
  removeHyphens?: boolean;
}

export function generateUUID(options: UUIDOptions): string[] {
  const { version, count, upperCase, removeHyphens } = options;
  const result: string[] = [];
  
  for (let i = 0; i < count; i++) {
    let uuid = version === 'v1' ? uuidv1() : uuidv4();
    
    if (removeHyphens) {
      uuid = uuid.replace(/-/g, '');
    }
    
    if (upperCase) {
      uuid = uuid.toUpperCase();
    }
    
    result.push(uuid);
  }
  return result;
}

// GUID is essentially UUID
// Backward compatibility wrapper or specific GUID implementation if needed
export const generateGUID = generateUUID;
