/// <reference lib="webworker" />
import { sync, type SyncRequest } from './sources'

// mỗi tin nhắn = một lần kiểm tra; trả 'same', 'changed' hoặc 'error'
self.onmessage = async (e: MessageEvent<SyncRequest>) => {
  self.postMessage(await sync(e.data))
}
