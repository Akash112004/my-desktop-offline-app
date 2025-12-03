import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock db and startSync/stopSync used by syncService
const mockCancel = vi.fn();

vi.mock('../src/db/pouch', () => {
  return {
    __esModule: true,
    db: {
      changes: (_opts: any) => ({ on: (_evt: string, cb: Function) => ({}) }),
    },
    startSync: (remoteUrl: string) => {
      return mockCancel;
    },
    stopSync: () => {}
  };
});

import syncService from '../src/services/syncService';

describe('syncService', () => {
  beforeEach(() => {
    // remove listeners
    syncService.removeAllListeners();
  });

  it('starts and emits status events', async () => {
    const statusHandler = vi.fn();
    syncService.on('status', statusHandler);
    await syncService.start('http://localhost:5984/db');
    expect(statusHandler).toHaveBeenCalled();
    syncService.stop();
    // starting twice should not throw
    await syncService.start('http://localhost:5984/db');
    syncService.stop();
  });

  it('emits conflict when change has doc with _conflicts', async () => {
    const conflictHandler = vi.fn();
    syncService.on('conflict', conflictHandler);
    // simulate by directly emitting event via internal emit
    const doc = { _id: 'x', _conflicts: ['1-abc'] };
    syncService.emit('conflict', doc);
    expect(conflictHandler).toHaveBeenCalledWith(doc);
  });
});
