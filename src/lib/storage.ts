import type { User, TimeEntry, EntryStatus } from '../types';

const USERS_KEY = 'chr_users';
const ENTRIES_KEY = 'chr_entries';
const INITIALIZED_KEY = 'chr_initialized';

function generateId(): string {
    return crypto.randomUUID();
}

function getFromStorage<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function saveToStorage<T>(key: string, data: T[]): void {
    localStorage.setItem(key, JSON.stringify(data));
}

// ── Seed Data ───────────────────────────────────────

const SEED_USERS: Omit<User, 'id' | 'createdAt'>[] = [
    { name: 'Carlos Silva (Gestor)', username: 'admin', password: 'admin123', role: 'manager', area: 'Gestão', active: true },
    { name: 'Ana Oliveira', username: 'ana.oliveira', password: '123456', role: 'employee', area: 'Operações', active: true },
    { name: 'Bruno Santos', username: 'bruno.santos', password: '123456', role: 'employee', area: 'Logística', active: true },
    { name: 'Camila Ferreira', username: 'camila.ferreira', password: '123456', role: 'employee', area: 'Financeiro', active: true },
    { name: 'Diego Costa', username: 'diego.costa', password: '123456', role: 'employee', area: 'Operações', active: true },
    { name: 'Elena Martins', username: 'elena.martins', password: '123456', role: 'employee', area: 'RH', active: true },
    { name: 'Felipe Souza', username: 'felipe.souza', password: '123456', role: 'employee', area: 'TI', active: true },
    { name: 'Gabriela Lima', username: 'gabriela.lima', password: '123456', role: 'employee', area: 'Logística', active: true },
    { name: 'Henrique Alves', username: 'henrique.alves', password: '123456', role: 'employee', area: 'Operações', active: true },
    { name: 'Isabela Rocha', username: 'isabela.rocha', password: '123456', role: 'employee', area: 'Financeiro', active: true },
];

export function initializeStorage(): void {
    if (localStorage.getItem(INITIALIZED_KEY)) return;

    const users: User[] = SEED_USERS.map((u) => ({
        ...u,
        id: generateId(),
        createdAt: new Date().toISOString(),
    }));

    saveToStorage(USERS_KEY, users);
    saveToStorage(ENTRIES_KEY, []);
    localStorage.setItem(INITIALIZED_KEY, 'true');
}

// ── Users ───────────────────────────────────────────

export function getUsers(): User[] {
    return getFromStorage<User>(USERS_KEY);
}

export function getUserById(id: string): User | undefined {
    return getUsers().find((u) => u.id === id);
}

export function getUserByCredentials(username: string, password: string): User | undefined {
    return getUsers().find((u) => u.username === username && u.password === password && u.active);
}

export function createUser(data: Omit<User, 'id' | 'createdAt'>): User {
    const users = getUsers();
    const existing = users.find((u) => u.username === data.username);
    if (existing) throw new Error('Nome de usuário já existe');

    const newUser: User = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    saveToStorage(USERS_KEY, users);
    return newUser;
}

export function updateUser(id: string, data: Partial<User>): User {
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error('Usuário não encontrado');

    users[idx] = { ...users[idx], ...data };
    saveToStorage(USERS_KEY, users);
    return users[idx];
}

export function deleteUser(id: string): void {
    const users = getUsers().filter((u) => u.id !== id);
    saveToStorage(USERS_KEY, users);
}

// ── Time Entries ────────────────────────────────────

export function getEntries(): TimeEntry[] {
    return getFromStorage<TimeEntry>(ENTRIES_KEY);
}

export function getEntriesByUser(userId: string): TimeEntry[] {
    return getEntries().filter((e) => e.userId === userId);
}

export function getEntriesByStatus(status: EntryStatus): TimeEntry[] {
    return getEntries().filter((e) => e.status === status);
}

export function createEntry(data: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt' | 'status'>): TimeEntry {
    const entries = getEntries();
    const now = new Date().toISOString();
    const newEntry: TimeEntry = {
        ...data,
        id: generateId(),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
    };
    entries.push(newEntry);
    saveToStorage(ENTRIES_KEY, entries);
    return newEntry;
}

export function updateEntryStatus(
    id: string,
    status: EntryStatus,
    managerNotes?: string
): TimeEntry {
    const entries = getEntries();
    const idx = entries.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Registro não encontrado');

    entries[idx] = {
        ...entries[idx],
        status,
        managerNotes: managerNotes || entries[idx].managerNotes,
        updatedAt: new Date().toISOString(),
    };
    saveToStorage(ENTRIES_KEY, entries);
    return entries[idx];
}
