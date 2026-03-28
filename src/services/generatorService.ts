import * as core from '@core/index';

// This service layer acts as a bridge. 
// Currently it runs core logic directly in browser.
// In future Tauri app, it could use IPC to call Rust backend if performance is needed, 
// or keep using JS core if Node.js/Browser runtime is sufficient.
// Since the user requested "Core separation", we keep it clean here.

export const PasswordService = {
  generate: (options: core.PasswordOptions) => core.generatePassword(options)
};

export const UUIDService = {
  generateUUID: (options: core.UUIDOptions) => core.generateUUID(options),
  generateGUID: (count: number) => core.generateGUID({ version: 'v4', count, upperCase: true }) // GUID usually upper case
};

export const RandomService = {
  generateNumbers: (options: core.RandomNumberOptions) => core.generateRandomNumbers(options)
};

export const NetworkService = {
  generateMac: (options: core.MacOptions & { count?: number }): string[] => {
    const count = options.count || 1;
    const results: string[] = [];
    for (let i = 0; i < count; i++) {
      results.push(core.generateMacAddress(options));
    }
    return results;
  },
  generateIP: (options: core.IPOptions & { count?: number; unique?: boolean }): string[] => {
    const count = options.count || 1;
    const unique = options.unique !== false; // default true
    const results = new Set<string>();
    
    let attempts = 0;
    const maxAttempts = count * 10;
    
    while (results.size < count && attempts < maxAttempts) {
        results.add(core.generateIPAddress(options));
        attempts++;
        if (!unique && results.size < attempts) {
            // if not unique, we can just take the latest generated one, but Set only stores unique. 
            // So if !unique, we should use Array. But the core requirement usually implies "batch generation". 
            // If unique=false is strictly required (allowing duplicates), we'd use array.
            // But usually generator tools imply "generate N items", and if unique is false, it just means "don't check for duplicates".
            // For IP, collisions are rare unless range is small.
            // Let's implement array logic if !unique.
            break; 
        }
    }
    
    if (!unique) {
        const arr: string[] = [];
        for(let i=0; i<count; i++) {
            arr.push(core.generateIPAddress(options));
        }
        return arr;
    }

    return Array.from(results);
  }
};

export const TextService = {
  generateName: (options: core.NameOptions) => core.generateName(options),
  generateTree: (input: string) => core.generateTree(input)
};

export const CSRService = {
  generateCSR: async (options: core.CSROptions) => core.generateCSR(options),
  parseCSR: (pem: string) => core.parseCSR(pem)
};
