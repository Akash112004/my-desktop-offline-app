import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  send: (channel: string, payload?: any) => ipcRenderer.send(channel, payload),
  invoke: (channel: string, payload?: any) => ipcRenderer.invoke(channel, payload),
  on: (channel: string, listener: (...args: any[]) => void) => ipcRenderer.on(channel, (_, ...args) => listener(...args)),
});
import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('__electron__', {
  ping: () => 'pong'
});
