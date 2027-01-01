import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { audioCacheSupported, clearAudioCache, listCachedAudio, removeAudio, type CachedAudio } from '../lib/audioCache'
import { backupFileName, exportBackupJson, importBackup } from '../lib/backup'
import { ar, formatBytes } from '../lib/format'
import { useI18n } from '../i18n/core'
import { toast } from '../components/Toast'
import { Arrow, Icon } from '../components/Icon'

function hostOf(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

export default function Storage() {
  const { t } = useI18n()
  const [supported] = useState(() => audioCacheSupported())
  const [items, setItems] = useState<CachedAudio[]>([])
  const [loading, setLoading] = useState(true)
  const [usage, setUsage] = useState<{ used: number; quota: number } | null>(null)
  const [usageChecked, setUsageChecked] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.title = t('storage.docTitle')
    window.scrollTo({ top: 0 })
  }, [t])

  const refreshAudio = useCallback(async () => {
    if (!supported) {
      setLoading(false)
      return
    }
    setItems(await listCachedAudio())
    setLoading(false)
  }, [supported])

  const refreshUsage = useCallback(async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
        const est = await navigator.storage.estimate()
        setUsage({ used: est.usage ?? 0, quota: est.quota ?? 0 })
      } else {
        setUsage(null)
      }
    } catch {
      setUsage(null)
    }
    setUsageChecked(true)
  }, [])

  useEffect(() => {
    void refreshAudio()
    void refreshUsage()
  }, [refreshAudio, refreshUsage])

  const removeOne = async (item: CachedAudio) => {
    const removed = await removeAudio(item.url)
    if (removed) toast(t('storage.audioRemoved'))
    await refreshAudio()
    void refreshUsage()
  }

  const clearAll = async () => {
    const count = await clearAudioCache()
    if (count > 0) toast(t('storage.audioClearDone'))
    await refreshAudio()
    void refreshUsage()
  }

  const exportBackup = () => {
    const blob = new Blob([exportBackupJson()], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = backupFileName()
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
    toast(t('storage.backupExportDone'))
  }

  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    let text: string
    try {
      text = await file.text()
    } catch {
      toast(t('storage.backupReadError'))
      return
    }
    const res = importBackup(text)
    if (!res.ok) {
      toast(res.error === 'empty' ? t('storage.backupEmpty') : t('storage.backupInvalid'))
      return
    }
    toast(t('storage.backupRestored'))
  }

  const totalSize = items.reduce((sum, item) => sum + item.size, 0)

  return (
    <div className="container feature-page">
      <div className="feature-nav">
        <Link className="btn ghost" to="/">
          <Arrow dir="back" size={15} />
          <span>{t('app.index')}</span>
        </Link>
      </div>

      <header className="feature-head">
        <h2>{t('storage.title')}</h2>
        <p className="sub">{t('storage.sub')}</p>
      </header>

      <section className="feature-card storage-card">
        <h3>
          <Icon name="headphones" size={18} /> {t('storage.audioTitle')}
        </h3>
        <p className="muted">{t('storage.audioHint')}</p>
        {!supported ? (
          <p className="muted storage-note">{t('storage.audioUnsupported')}</p>
        ) : loading ? (
          <div className="loading">
            <div className="spinner" />
            {t('app.loading')}
          </div>
        ) : items.length === 0 ? (
          <p className="muted storage-note">{t('storage.audioEmpty')}</p>
        ) : (
          <>
            <div className="dl-summary">
              <span className="loc-text">
                {t('storage.audioCount', { n: ar(items.length), size: formatBytes(totalSize) })}
              </span>
              <button className="btn" onClick={() => void clearAll()}>
                {t('storage.audioClearAll')}
              </button>
            </div>
            <ul className="dl-list">
              {items.map((item) => (
                <li key={item.url} className="dl-row">
                  <span className="dl-info">
                    <span className="dl-name" dir="auto">
                      {item.reciter ? `${item.reciter} — ${item.name}` : item.name}
                    </span>
                    <span className="dl-meta" dir="ltr">
                      {hostOf(item.url)} · {formatBytes(item.size)}
                    </span>
                  </span>
                  <button
                    className="btn ghost dl-del"
                    onClick={() => void removeOne(item)}
                    aria-label={t('storage.audioDeleteAria', { name: item.name })}
                  >
                    <Icon name="trash" size={14} />
                    <span>{t('storage.remove')}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="feature-card storage-card">
        <h3>
          <Icon name="storage" size={18} /> {t('storage.usageTitle')}
        </h3>
        {usage ? (
          <p className="muted">
            {t('storage.usageText', { used: formatBytes(usage.used), quota: formatBytes(usage.quota) })}
          </p>
        ) : usageChecked ? (
          <p className="muted">{t('storage.usageUnavailable')}</p>
        ) : null}
        <div className="cta-row">
          <button
            className="btn ghost"
            onClick={() => {
              void refreshAudio()
              void refreshUsage()
            }}
          >
            <Icon name="refresh" size={15} />
            <span>{t('storage.refresh')}</span>
          </button>
        </div>
      </section>

      <section className="feature-card storage-card">
        <h3>
          <Icon name="download" size={18} /> {t('storage.backupTitle')}
        </h3>
        <p className="muted">{t('storage.backupText')}</p>
        <p className="fineprint storage-hint">{t('storage.backupHint')}</p>
        <div className="cta-row">
          <button className="btn gold" onClick={exportBackup}>
            <Icon name="download" size={15} />
            <span>{t('storage.backupExport')}</span>
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={15} />
            <span>{t('storage.backupImport')}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="visually-hidden"
            onChange={(e) => void importFile(e)}
            aria-label={t('storage.backupImport')}
            tabIndex={-1}
          />
        </div>
      </section>
    </div>
  )
}
