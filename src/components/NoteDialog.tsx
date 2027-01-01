import { useEffect, useState } from 'react'
import { deleteNote, getNote, saveNote } from '../lib/store'
import { ar } from '../lib/format'
import { toast } from './Toast'
import { Icon } from './Icon'
import { useI18n } from '../i18n/core'

interface Props {
  open: boolean
  surahNumber: number | null
  ayahN: number | null
  /** نص الآية للعرض داخل النافذة */
  ayahText: string
  onClose: () => void
  /** يُستدعى بعد الحفظ أو الحذف كي تُحدَّث مؤشرات الملاحظات */
  onChanged: () => void
}

/** نافذة تحرير ملاحظة شخصية على آية — محفوظة محلياً على الجهاز فقط */
export function NoteDialog({ open, surahNumber, ayahN, ayahText, onClose, onChanged }: Props) {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const [had, setHad] = useState(false)

  useEffect(() => {
    if (!open || surahNumber == null || ayahN == null) return
    const n = getNote(surahNumber, ayahN)
    setText(n?.text ?? '')
    setHad(!!n)
  }, [open, surahNumber, ayahN])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open || surahNumber == null || ayahN == null) return null

  const save = () => {
    const trimmed = text.trim()
    saveNote(surahNumber, ayahN, text)
    toast(trimmed ? t('notes.saved') : t('notes.deleted'))
    onChanged()
    onClose()
  }

  const remove = () => {
    deleteNote(surahNumber, ayahN)
    toast(t('notes.deleted'))
    onChanged()
    onClose()
  }

  return (
    <div
      className="note-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="note-dialog" role="dialog" aria-modal="true" aria-label={t('reader.noteTitle', { n: ar(ayahN) })}>
        <div className="note-dialog-head">
          <span className="note-dialog-title">{t('reader.noteTitle', { n: ar(ayahN) })}</span>
          <button className="close-x" onClick={onClose} aria-label={t('notes.cancel')}>
            <Icon name="close" size={18} />
          </button>
        </div>
        {ayahText && (
          <p className="note-dialog-ayah" dir="rtl" lang="ar">
            ﴿{ayahText}﴾
          </p>
        )}
        <textarea
          className="note-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('notes.placeholder')}
          aria-label={t('notes.edit')}
          dir="auto"
          rows={5}
          autoFocus
        />
        <div className="note-dialog-actions">
          <button className="btn gold" onClick={save}>
            {t('notes.save')}
          </button>
          {had && (
            <button className="btn" onClick={remove}>
              {t('notes.delete')}
            </button>
          )}
          <button className="btn ghost" onClick={onClose}>
            {t('notes.cancel')}
          </button>
        </div>
      </div>
    </div>
  )
}
