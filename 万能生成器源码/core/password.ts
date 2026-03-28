export interface PasswordOptions {
  length: number;
  useUpperCase: boolean;
  useLowerCase: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
  customSymbols?: string; // User defined symbols
  excludeSimilar?: boolean; // exclude i, l, 1, L, o, 0, O
  excludeChars?: string; // User defined chars to exclude
  noDuplicate?: boolean; // Characters should not repeat in the password
}

const UPPER_CASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER_CASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const DEFAULT_SYMBOLS = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
const SIMILAR_CHARS = /[il1Lo0O]/g;

export function generatePassword(options: PasswordOptions): string {
  let charset = '';
  if (options.useUpperCase) charset += UPPER_CASE;
  if (options.useLowerCase) charset += LOWER_CASE;
  if (options.useNumbers) charset += NUMBERS;
  
  // Use custom symbols if provided and useSymbols is true
  if (options.useSymbols) {
    charset += (options.customSymbols !== undefined ? options.customSymbols : DEFAULT_SYMBOLS);
  }

  // Exclude similar characters
  if (options.excludeSimilar) {
    charset = charset.replace(SIMILAR_CHARS, '');
  }

  // Exclude user defined characters
  if (options.excludeChars) {
    // Create a set for O(1) lookup or just use replace with regex
    // Using simple replace loop for safety with special regex chars
    for (const char of options.excludeChars) {
      charset = charset.split(char).join('');
    }
  }

  if (charset.length === 0) return '';

  // Check if noDuplicate is possible
  if (options.noDuplicate && charset.length < options.length) {
    throw new Error(`无法生成不重复字符的密码：可用字符数量 (${charset.length}) 少于密码长度 (${options.length})`);
  }

  let password = '';
  
  if (options.noDuplicate) {
    // Shuffle charset and take first N
    const charsetArray = charset.split('');
    // Fisher-Yates Shuffle
    for (let i = charsetArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [charsetArray[i], charsetArray[j]] = [charsetArray[j], charsetArray[i]];
    }
    password = charsetArray.slice(0, options.length).join('');
  } else {
    for (let i = 0; i < options.length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }
  }

  return password;
}
