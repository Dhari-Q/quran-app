/**
 * تنبيهات دخول وقت الصلاة — مصدر واحد لمفتاح التخزين ومنع التكرار
 * تستخدمه صفحة الصلاة (جدولة الصلاة القادمة) والمراقب العام في App (والتطبيق مفتوح).
 */

/** مفتاح توقيت آخر تنبيه صلاة أُرسل */
const NOTIFIED_KEY = 'quran.prayerNotified.v1'

/** حماية إضافية داخل نفس الجلسة إن تعذّر الوصول إلى localStorage */
let sessionClaim = ''

/** ختم التنبيه: يوم محلي + اسم الصلاة */
export function prayerNoticeKey(dateKey: string, prayer: string): string {
  return `${dateKey}:${prayer}`
}

/** هل سبق إرسال تنبيه هذه الصلاة؟ (قراءة فقط) */
export function isPrayerNoticeClaimed(key: string): boolean {
  if (sessionClaim === key) return true
  try {
    return localStorage.getItem(NOTIFIED_KEY) === key
  } catch {
    return false
  }
}

/**
 * حجز التنبيه قبل إظهاره: يعيد true مرة واحدة فقط لكل (يوم، صلاة)
 * والكتابة متزامنة قبل أي انتظار كي لا يرسل المصدران إشعاراً مكرراً.
 */
export function claimPrayerNotice(key: string): boolean {
  if (isPrayerNoticeClaimed(key)) return false
  try {
    localStorage.setItem(NOTIFIED_KEY, key)
  } catch {
    /* تجاهل */
  }
  sessionClaim = key
  return true
}

/**
 * إظهار إشعار الصلاة: عبر Service Worker إن توفر (أفضل على الجوال)،
 * ثم Notification مباشرة، ويعيد false إن لم يُسمح بالإشعارات أو فشل العرض.
 */
export async function showPrayerNotification(title: string, body: string, tag: string): Promise<boolean> {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false
  const icon = `${import.meta.env.BASE_URL}icon-192.png`
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(title, { body, icon, tag })
      return true
    }
    new Notification(title, { body, icon, tag })
    return true
  } catch {
    return false
  }
}
