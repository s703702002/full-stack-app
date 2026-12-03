import { vi } from 'vitest';

vi.mock('redis', () => ({
  createClient: vi.fn().mockReturnValue({
    duplicate: vi.fn().mockReturnValue({
      connect: vi.fn().mockResolvedValue(undefined),
      subscribe: vi.fn().mockResolvedValue(undefined),
      publish: vi.fn().mockResolvedValue(undefined),
    }),
    get: vi.fn(),
    set: vi.fn(),
    del: vi.fn(),
  }),
}));
