import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  AUDIO_CACHE,
  audioCacheSupported,
  audioFileName,
  audioReciterName,
  clearAudioCache,
  downloadAudio,
  isAudioCached,
  listCachedAudio,
  removeAudio,
} from '../audioCache'

interface FakeResponse {
  headers: { get(name: string): string | null }
  clone(): FakeResponse
  blob(): Promise<{ size: number }>
}

function fakeResponse(bodySize: number, contentLength?: number): FakeResponse {
  const res: FakeResponse = {
    headers: {
      get: (name) => (name.toLowerCase() === 'content-length' && contentLength != null ? String(contentLength) : null),
    },
    clone: () => res,
    blob: async () => ({ size: bodySize }),
  }
  return res
}

class FakeCache {
  store = new Map<string, FakeResponse>()
  async keys() {
    return [...this.store.keys()].map((url) => ({ url }))
  }
  async match(req: unknown) {
    const url = typeof req === 'string' ? req : (req as { url: string }).url
    return this.store.get(url)
  }
  async put(req: unknown, res: FakeResponse) {
    const url = typeof req === 'string' ? req : (req as { url: string }).url
    this.store.set(url, res)
  }
  async delete(req: unknown) {
    const url = typeof req === 'string' ? req : (req as { url: string }).url
    return this.store.delete(url)
  }
}

function installFakeCaches() {
  const cachesMap = new Map<string, FakeCache>()
  const fake = {
    open: async (name: string) => {
      let cache = cachesMap.get(name)
      if (!cache) {
        cache = new FakeCache()
        cachesMap.set(name, cache)
      }
      return cache
    },
    delete: async (name: string) => cachesMap.delete(name),
  }
  vi.stubGlobal('caches', fake)
  return cachesMap
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('audio cache helpers', () => {
  it('derives file names and reciter names from download urls', () => {
    const url = 'https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/1.mp3'
    expect(audioFileName(url)).toBe('1.mp3')
    expect(audioReciterName(url)).toBe('مشاري العفاسي')
    expect(audioFileName('not a url')).toBe('not a url')
    expect(audioReciterName('https://example.com/unknown/1.mp3')).toBe('')
  })

  it('reports unsupported when Cache Storage is unavailable', async () => {
    vi.stubGlobal('caches', undefined)
    expect(audioCacheSupported()).toBe(false)
    expect(await isAudioCached('https://x/1.mp3')).toBe(false)
    expect(await listCachedAudio()).toEqual([])
    expect(await clearAudioCache()).toBe(0)
    expect(await removeAudio('https://x/1.mp3')).toBe(false)
    await expect(downloadAudio('https://x/1.mp3')).rejects.toThrow('cache-unsupported')
  })

  it('lists cached downloads with sizes, removes one and clears all', async () => {
    const map = installFakeCaches()
    expect(audioCacheSupported()).toBe(true)
    const fake = await (caches as unknown as { open(n: string): Promise<FakeCache> }).open(AUDIO_CACHE)
    expect(map.get(AUDIO_CACHE)).toBe(fake)
    const qdc = 'https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/1.mp3'
    const other = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/2.mp3'
    const third = 'https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/3.mp3'
    await fake.put(qdc, fakeResponse(1000, 1200))
    await fake.put(other, fakeResponse(2048))

    expect(await isAudioCached(qdc)).toBe(true)
    expect(await isAudioCached(third)).toBe(false)

    const list = await listCachedAudio()
    expect(list).toHaveLength(2)
    expect(list.find((x) => x.url === qdc)).toMatchObject({
      name: '1.mp3',
      reciter: 'مشاري العفاسي',
      size: 1200,
    })
    expect(list.find((x) => x.url === other)).toMatchObject({
      name: '2.mp3',
      reciter: 'محمود الحصري',
      size: 2048,
    })

    expect(await removeAudio(qdc)).toBe(true)
    expect(await isAudioCached(qdc)).toBe(false)
    expect(await listCachedAudio()).toHaveLength(1)

    expect(await clearAudioCache()).toBe(1)
    expect(map.has(AUDIO_CACHE)).toBe(false)
    expect(await listCachedAudio()).toEqual([])
  })

  it('downloads audio into the cache and rejects failed responses', async () => {
    installFakeCaches()
    const url = 'https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/2.mp3'
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, status: 200 }) as unknown as Response),
    )
    await downloadAudio(url)
    expect(await isAudioCached(url)).toBe(true)

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 404 }) as unknown as Response),
    )
    await expect(
      downloadAudio('https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/3.mp3'),
    ).rejects.toThrow('HTTP 404')
  })
})
