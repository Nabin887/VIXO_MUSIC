import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface StoredUser extends User {
  passwordHash?: string;
  passwordSalt?: string;
  password?: string; // Legacy migration only; immediately hashed and removed on login
  provider?: 'local' | 'google';
}

interface AuthResult {
  success: boolean;
  message?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (name: string, email: string, password: string) => Promise<AuthResult>;
  loginWithGoogle: (googleUser: { name: string; email: string; avatar: string }) => void;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = 'ruby_users_db';
const SESSION_KEY = 'ruby_current_user';

const readUsers = (): StoredUser[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeUsers = (users: StoredUser[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const toHex = (buffer: ArrayBuffer): string =>
  Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

const generateSalt = (): string => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
};

const hashPassword = async (password: string, salt: string): Promise<string> => {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return toHex(derived);
};

const safeUser = (record: StoredUser): User => ({
  id: record.id,
  name: record.name,
  email: record.email,
  avatar: record.avatar,
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed.id !== 'string' || typeof parsed.email !== 'string') {
        return null;
      }
      return {
        id: parsed.id,
        name: String(parsed.name || 'User'),
        email: parsed.email,
        avatar: typeof parsed.avatar === 'string' ? parsed.avatar : undefined,
      };
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser(user)));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [user]);

  // Scrub any legacy plain-text demo record if present
  useEffect(() => {
    const users = readUsers();
    const cleaned = users.filter((u) => !(u.email === 'demo@vixo.app' && u.password === '1234'));
    if (cleaned.length !== users.length) {
      writeUsers(cleaned);
    }
  }, []);

  const signup = async (name: string, email: string, password: string): Promise<AuthResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    const cleanName = name.trim().slice(0, 60);
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    if (!cleanName || !normalizedEmail || !password) {
      return { success: false, message: 'Please fill all fields.' };
    }
    if (!isEmailValid) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters.' };
    }

    const users = readUsers();
    if (users.some((u) => u.email === normalizedEmail)) {
      return { success: false, message: 'Account already exists. Please sign in.' };
    }

    if (!window.crypto?.subtle) {
      return { success: false, message: 'Secure password hashing requires HTTPS or localhost.' };
    }

    const passwordSalt = generateSalt();
    const passwordHash = await hashPassword(password, passwordSalt);

    const newUser: StoredUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      email: normalizedEmail,
      passwordSalt,
      passwordHash,
      provider: 'local',
      avatar: '',
    };
    users.push(newUser);
    writeUsers(users);
    setUser(safeUser(newUser));
    return { success: true };
  };

  const login = async (email: string, password: string): Promise<AuthResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    if (!isEmailValid) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    if (!password) {
      return { success: false, message: 'Please enter your password.' };
    }

    const users = readUsers();
    const accountIndex = users.findIndex((u) => u.email === normalizedEmail);
    const account = accountIndex >= 0 ? users[accountIndex] : null;

    if (!account || account.provider === 'google') {
      return { success: false, message: 'Invalid email or password.' };
    }

    // Migrate legacy plain-text record safely on login
    if (account.password && !account.passwordHash) {
      if (account.password !== password) {
        return { success: false, message: 'Invalid email or password.' };
      }
      if (window.crypto?.subtle) {
        const salt = generateSalt();
        const hash = await hashPassword(password, salt);
        users[accountIndex] = {
          ...safeUser(account),
          passwordSalt: salt,
          passwordHash: hash,
          provider: 'local',
        };
        writeUsers(users);
      }
      setUser(safeUser(account));
      return { success: true };
    }

    if (!account.passwordSalt || !account.passwordHash || !window.crypto?.subtle) {
      return { success: false, message: 'Invalid email or password.' };
    }

    const candidateHash = await hashPassword(password, account.passwordSalt);
    if (candidateHash !== account.passwordHash) {
      return { success: false, message: 'Invalid email or password.' };
    }

    setUser(safeUser(account));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
  };

  const loginWithGoogle = (googleUser: { name: string; email: string; avatar: string }) => {
    const normalizedEmail = googleUser.email.trim().toLowerCase();
    const cleanName = googleUser.name.trim().slice(0, 60) || 'Google User';
    const users = readUsers();
    let existingUser = users.find((u) => u.email === normalizedEmail);

    if (!existingUser) {
      existingUser = {
        id: `usr_google_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        email: normalizedEmail,
        provider: 'google',
        avatar: googleUser.avatar,
      };
      users.push(existingUser);
      writeUsers(users);
    } else {
      let changed = false;
      if (googleUser.avatar && existingUser.avatar !== googleUser.avatar) {
        existingUser.avatar = googleUser.avatar;
        changed = true;
      }
      if (cleanName && existingUser.name !== cleanName) {
        existingUser.name = cleanName;
        changed = true;
      }
      if (changed) {
        writeUsers(users.map((u) => (u.id === existingUser!.id ? existingUser! : u)));
      }
    }

    setUser(safeUser(existingUser));
  };

  const updateUser = (data: Partial<User>) => {
    const allowed: Partial<User> = {};
    if (typeof data.name === 'string' && data.name.trim()) {
      allowed.name = data.name.trim().slice(0, 60);
    }
    if (typeof data.avatar === 'string') {
      allowed.avatar = data.avatar;
    }

    setUser((prev) => {
      if (!prev) return prev;
      const updatedUser = { ...prev, ...allowed };
      const users = readUsers();
      writeUsers(users.map((stored) => (stored.id === prev.id ? { ...stored, ...allowed } : stored)));
      return updatedUser;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: false,
        login,
        signup,
        loginWithGoogle,
        logout,
        updateUser,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
