export interface MacOptions {
  separator: ':' | '-' | '' | ' ';
  case: 'upper' | 'lower';
  prefix?: string; // e.g., "00:50:56"
}

export function generateMacAddress(options: MacOptions): string {
  const hex = '0123456789abcdef';
  let mac: string[] = [];

  if (options.prefix) {
    // Clean prefix and split
    const cleanPrefix = options.prefix.replace(/[^0-9a-fA-F]/g, '');
    for (let i = 0; i < cleanPrefix.length; i += 2) {
      if (i + 1 < cleanPrefix.length) {
        mac.push(cleanPrefix.substring(i, i + 2));
      }
    }
  }

  while (mac.length < 6) {
    let byte = '';
    for (let i = 0; i < 2; i++) {
      byte += hex.charAt(Math.floor(Math.random() * 16));
    }
    mac.push(byte);
  }

  // Format
  let result = mac.join(options.separator);
  return options.case === 'upper' ? result.toUpperCase() : result.toLowerCase();
}

export interface IPOptions {
  type: 'v4' | 'v6';
  ipv4Class?: 'unrestricted' | 'A' | 'B' | 'C' | 'D' | 'E';
  cidr?: boolean; // add /xx
}

function getRandomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateIPAddress(options: IPOptions): string {
  if (options.type === 'v6') {
    const parts: string[] = [];
    for (let i = 0; i < 8; i++) {
      parts.push(Math.floor(Math.random() * 65536).toString(16));
    }
    let ip = parts.join(':');
    if (options.cidr) {
      ip += '/' + getRandomInt(1, 128);
    }
    return ip;
  } else {
    let parts: number[] = [];
    const cls = options.ipv4Class || 'unrestricted';
    
    // First byte based on class
    let first = 0;
    switch (cls) {
        case 'A': first = getRandomInt(1, 126); break;
        case 'B': first = getRandomInt(128, 191); break;
        case 'C': first = getRandomInt(192, 223); break;
        case 'D': first = getRandomInt(224, 239); break;
        case 'E': first = getRandomInt(240, 255); break;
        default: first = getRandomInt(1, 255); break;
    }
    parts.push(first);
    
    // Remaining 3 bytes
    for (let i = 0; i < 3; i++) {
      parts.push(getRandomInt(0, 255));
    }

    let ip = parts.join('.');
    if (options.cidr) {
      ip += '/' + getRandomInt(1, 32);
    }
    return ip;
  }
}
