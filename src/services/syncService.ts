import EventEmitter from 'events';
import { startSync as pouchStartSync, stopSync as pouchStopSync, db } from '../db/pouch';

class SyncService extends EventEmitter {
  private cancelFn: (() => void) | null = null;

  async start(remoteUrl: string) {
    if (this.cancelFn) this.stop();
    this.emit('status', { state: 'starting' });
    try {
      this.cancelFn = pouchStartSync(remoteUrl);
      db.changes({ live: true, since: 'now', include_docs: true }).on('change', (c: any) => {
        if (c.doc && c.doc._conflicts) {
          this.emit('conflict', c.doc);
        }
      });
      this.emit('status', { state: 'running' });
    } catch (err) {
      this.emit('status', { state: 'error', error: err });
    }
  }

  stop() {
    if (this.cancelFn) {
      this.cancelFn();
      this.cancelFn = null;
      this.emit('status', { state: 'stopped' });
    }
    pouchStopSync();
  }
}

const syncService = new SyncService();
export default syncService;
