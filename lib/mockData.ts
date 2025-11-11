import { Rate } from './types';

// Generate seed data
function generateSeedData(): Rate[] {
  const projects = [
    'Site Redesign',
    'Mobile App',
    'E-commerce Platform',
    'Dashboard Analytics',
    'API Gateway',
    'Content Management System',
    'Customer Portal',
    'Admin Panel',
    'Data Pipeline',
    'Mobile Web App',
  ];

  const roles = [
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'UI/UX Designer',
    'QA Engineer',
    'DevOps Engineer',
  ];

  const baseRates: Record<string, number> = {
    'Frontend Developer': 85,
    'Backend Developer': 95,
    'Full Stack Developer': 105,
    'UI/UX Designer': 75,
    'QA Engineer': 60,
    'DevOps Engineer': 100,
  };

  const rates: Rate[] = [];
  const now = Date.now();

  // Generate combinations - each project gets multiple roles
  projects.forEach((project, pIdx) => {
    roles.forEach((role, rIdx) => {
      // Vary rates slightly based on project/role combination
      const baseRate = baseRates[role] || 80;
      const variation = (pIdx + rIdx) % 5; // 0-4 variation
      const hourly = baseRate + variation * 5;

      rates.push({
        id: crypto.randomUUID(),
        project,
        role,
        hourly: Math.min(Math.max(hourly, 50), 150), // Clamp between 50-150
        updatedAt: new Date(now - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(), // Last 30 days
      });
    });
  });

  return rates;
}

// In-memory mock data store
let mockRates: Rate[] = generateSeedData();

export function getMockRates(): Rate[] {
  return [...mockRates];
}

export function setMockRates(rates: Rate[]): void {
  mockRates = rates;
}

export function addMockRate(rate: Omit<Rate, 'id' | 'updatedAt'>): Rate {
  const newRate: Rate = {
    ...rate,
    id: crypto.randomUUID(),
    updatedAt: new Date().toISOString(),
  };
  mockRates.push(newRate);
  return newRate;
}

export function updateMockRate(id: string, updates: Partial<Rate>): Rate | null {
  const index = mockRates.findIndex((r) => r.id === id);
  if (index === -1) return null;
  mockRates[index] = {
    ...mockRates[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return mockRates[index];
}

export function deleteMockRate(id: string): boolean {
  const index = mockRates.findIndex((r) => r.id === id);
  if (index === -1) return false;
  mockRates.splice(index, 1);
  return true;
}

