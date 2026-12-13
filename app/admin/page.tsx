'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function Admin() {
  const [tab, setTab] = useState('settings');
  const [settings, setSettings] = useState<any>({});
  const [news, setNews] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async (): Promise<boolean> => {
    setLoading(true);
    const { data: s } = await supabase.from('site_settings').select('*').single();
    const { data: n } = await supabase.from('news').select('*').order('created_at', { ascending: false });
    const { data: a, error: announcementsError } = await supabase.from('announcements').select('*').order('id', { ascending: false });

    if (announcementsError) {
      setLoading(false);
      alert('تعذر تحميل الإعلانات: ' + announcementsError.message);
      return false;
    }

    setSettings(s || {});
    setNews(n || []);
    setAnnouncements(a || []);
    setLoading(false);
    return true;
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    try {
      setUploading(true);
      if (!e.target.files || e.target.files.length === 0) return;
      
      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      
      // رفع الصورة للـ Bucket المسمى 'Images' (لاحظ حرف I الكبير)
      const { error: uploadError } = await supabase.storage.from('Images').upload(fileName, file);
      if (uploadError) throw uploadError;
      
      // الحصول على الرابط
      const { data } = supabase.storage.from('Images').getPublicUrl(fileName);
      
      // تحديث الواجهة بالرابط
      callback(data.publicUrl);
      
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      const bucketNotFound = /bucket.*not found|no bucket/i.test(message);
      alert(
        (bucketNotFound
          ? 'لم يتم العثور على Bucket باسم Images في مشروع Supabase المتصل. تأكد من أن إعدادات المشروع تشير إلى المشروع الذي يحتوي على هذا الـBucket، وأن الاسم مطابق تمامًا.'
          : 'حدث خطأ أثناء رفع الصورة:') +
          '\n' +
          message
      );
    } finally {
      setUploading(false);
    }
  };

  const updateSettings = async () => {
    const { error } = await supabase.from('site_settings').upsert({ id: 1, ...settings });
    if (error) {
      const permissionDenied = /permission denied|row-level security/i.test(error.message);
      alert(
        permissionDenied
          ? 'صلاحيات جدول site_settings لا تسمح بالحفظ. نفّذ SQL الموجود في supabase/policies.sql داخل SQL Editor في Supabase. تنبيه: هذه السياسة تسمح لأي مستخدم عام بتعديل الإعدادات.'
          : 'تعذر حفظ الإعدادات: ' + error.message
      );
      return;
    }
    alert('تم حفظ الإعدادات في قاعدة البيانات!');
  };

  const saveNews = async (item: any) => {
    if (item.id) {
      const { error } = await supabase.from('news').update(item).eq('id', item.id);
      if (error) {
        const permissionDenied = /permission denied|row-level security/i.test(error.message);
        alert(
          permissionDenied
            ? 'صلاحيات جدول news لا تسمح بالحفظ. نفّذ SQL الموجود في supabase/news-policies.sql داخل SQL Editor في Supabase. تنبيه: هذه السياسة تسمح لأي مستخدم عام بإضافة الأخبار وتعديلها.'
            : 'تعذر حفظ الخبر: ' + error.message
        );
        return;
      }
    } else {
      const { error } = await supabase.from('news').insert(item);
      if (error) {
        const permissionDenied = /permission denied|row-level security/i.test(error.message);
        alert(
          permissionDenied
            ? 'صلاحيات جدول news لا تسمح بالحفظ. نفّذ SQL الموجود في supabase/news-policies.sql داخل SQL Editor في Supabase. تنبيه: هذه السياسة تسمح لأي مستخدم عام بإضافة الأخبار وتعديلها.'
            : 'تعذر حفظ الخبر: ' + error.message
        );
        return;
      }
    }
    fetchData();
    alert('تم الحفظ!');
  };

  const saveAnnouncement = async (item: any) => {
    const isUpdate = Boolean(item.id);
    const response = await fetch(
      isUpdate ? `/admin/api/announcements/${item.id}` : '/admin/api/announcements',
      {
        method: isUpdate ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      }
    );

    if (!response.ok) {
      alert('تعذر حفظ الإعلان: ' + (await response.text()));
      return;
    }

    if (!(await fetchData())) return;
    alert('تم الحفظ!');
  };

  const deleteItem = async (table: string, id: number) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;

    if (table === 'news') {
      const response = await fetch(`/admin/api/news/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const message = await response.text();
        alert('تعذر حذف الخبر: ' + message);
        return;
      }
    } else {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) {
        alert('تعذر الحذف: ' + error.message);
        return;
      }
    }

    await fetchData();
  };

  if (loading) return <div className="admin-loading">جاري التحميل...</div>;

  return (
    <div dir="rtl" className="admin-page">
      <div className="admin-shell">
        <header className="admin-header">
          <span className="admin-kicker">إدارة الموقع</span>
          <h1 className="admin-title">لوحة تحكم قسم الدراسات المسرحية</h1>
          <p className="admin-subtitle">إدارة المحتوى والإعدادات العامة للموقع</p>
        </header>
        
        <nav className="admin-tabs" aria-label="أقسام لوحة التحكم">
          <button onClick={() => setTab('settings')} className={tab === 'settings' ? 'admin-tab is-active' : 'admin-tab'}>الإعدادات العامة</button>
          <button onClick={() => setTab('news')} className={tab === 'news' ? 'admin-tab is-active' : 'admin-tab'}>الأخبار</button>
          <button onClick={() => setTab('announcements')} className={tab === 'announcements' ? 'admin-tab is-active' : 'admin-tab'}>الإعلانات</button>
        </nav>

        <div className="admin-card">
          {tab === 'settings' && (
            <div className="admin-form">
              <div className="admin-field"><label>اسم القسم/الجهة</label><input value={settings.school_name || ''} onChange={e => setSettings({...settings, school_name: e.target.value})} /></div>
              
              <div className="admin-upload-panel">
                <h2>الشعارات</h2>
                <p className="admin-help">ارفع الصور من جهازك، ثم اضغط «حفظ الإعدادات» لتحديثها على الموقع.</p>
                
                <div className="admin-field">
                  <label>الشعار الأيمن</label>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => setSettings({...settings, logo_right: url}))} className="border p-2 w-full rounded bg-white" />
                  {settings.logo_right && (
                    <img src={settings.logo_right} alt="الشعار الأيمن" className="admin-preview" />
                  )}
                </div>

                <div className="admin-field">
                  <label>الشعار الأوسط</label>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => setSettings({...settings, logo_center: url}))} className="border p-2 w-full rounded bg-white" />
                  {settings.logo_center && (
                    <img src={settings.logo_center} alt="الشعار الأوسط" className="admin-preview" />
                  )}
                </div>

                <div className="admin-field">
                  <label>الشعار الأيسر</label>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => setSettings({...settings, logo_left: url}))} className="border p-2 w-full rounded bg-white" />
                  {settings.logo_left && (
                    <img src={settings.logo_left} alt="الشعار الأيسر" className="admin-preview" />
                  )}
                </div>

                {uploading && <p className="admin-help">جاري رفع الصورة...</p>}
              </div>

              <div className="admin-field"><label>رقم الواتساب</label><input value={settings.whatsapp || ''} onChange={e => setSettings({...settings, whatsapp: e.target.value})} /></div>
              <div className="admin-field"><label>رابط فيسبوك</label><input value={settings.facebook_url || ''} onChange={e => setSettings({...settings, facebook_url: e.target.value})} /></div>
              <div className="admin-field"><label>رابط إنستجرام</label><input value={settings.instagram_url || ''} onChange={e => setSettings({...settings, instagram_url: e.target.value})} /></div>
              <div className="admin-field"><label>رابط تيك توك</label><input value={settings.tiktok_url || ''} onChange={e => setSettings({...settings, tiktok_url: e.target.value})} /></div>
              
              <button onClick={updateSettings} className="admin-button admin-save-settings">حفظ الإعدادات</button>
            </div>
          )}

          {tab === 'news' && (
            <div>
              <button onClick={() => setNews([{ title: '', summary: '', content: '', image_url: '', is_featured: false }, ...news])} className="admin-button admin-button-primary mb-4">+ إضافة خبر</button>
              <p className="admin-help mb-4">بعد رفع الصورة، احفظ الخبر ليظهر في الصفحة الرئيسية.</p>
              <div className="admin-list">
                {news.map((item, i) => (
                  <div key={i} className="admin-item">
                    <input placeholder="عنوان الخبر" value={item.title} onChange={e => { const n = [...news]; n[i].title = e.target.value; setNews(n); }} className="border p-2 w-full rounded font-bold" />
                    <textarea placeholder="ملخص الخبر" value={item.summary} onChange={e => { const n = [...news]; n[i].summary = e.target.value; setNews(n); }} className="border p-2 w-full rounded" rows={2} />
                    <div>
                      <label>صورة الخبر</label>
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => { const n = [...news]; n[i].image_url = url; setNews(n); })} className="border p-2 w-full rounded bg-white text-sm" />
                      {item.image_url && (
                        <img src={item.image_url} alt="صورة الخبر" className="admin-preview" />
                      )}
                    </div>
                    <label className="admin-checkbox-label"><input type="checkbox" checked={item.is_featured} onChange={e => { const n = [...news]; n[i].is_featured = e.target.checked; setNews(n); }} /> <span>يظهر في ملخص الصفحة الرئيسية</span></label>
                    <div className="admin-item-actions">
                      <button onClick={() => saveNews(item)} className="admin-button admin-button-primary">حفظ الخبر</button>
                      {item.id && <button onClick={() => deleteItem('news', item.id)} className="admin-button admin-button-danger">حذف</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'announcements' && (
            <div>
              <button onClick={() => setAnnouncements([{ title: '', description: '', date: '', is_active: true }, ...announcements])} className="admin-button admin-button-primary mb-4">+ إضافة إعلان</button>
              <div className="admin-list">
                {announcements.map((item, i) => (
                  <div key={i} className="admin-item">
                    <input placeholder="عنوان الإعلان" value={item.title} onChange={e => { const a = [...announcements]; a[i].title = e.target.value; setAnnouncements(a); }} className="border p-2 w-full rounded font-bold" />
                    <input placeholder="التاريخ (مثال: ١٢ يناير ٢٠٢٦)" value={item.date} onChange={e => { const a = [...announcements]; a[i].date = e.target.value; setAnnouncements(a); }} className="border p-2 w-full rounded" />
                    <textarea placeholder="تفاصيل الإعلان" value={item.description} onChange={e => { const a = [...announcements]; a[i].description = e.target.value; setAnnouncements(a); }} className="border p-2 w-full rounded" rows={2} />
                    <div className="admin-item-actions">
                      <button onClick={() => saveAnnouncement(item)} className="admin-button admin-button-primary">حفظ الإعلان</button>
                      {item.id && <button onClick={() => deleteItem('announcements', item.id)} className="admin-button admin-button-danger">حذف</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}