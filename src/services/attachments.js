import { supabase } from './supabase.js';

export const MAX_FILES = 3;
export const MAX_BYTES = 5 * 1024 * 1024;
const OK = /\.(pdf|jpe?g|png|webp|docx?|xlsx?|csv)$/i;

// Returns an error message, or '' when the chosen files are fine.
export function checkFiles(files) {
  if (files.length > MAX_FILES) return `Please attach at most ${MAX_FILES} files.`;
  for (const f of files) {
    if (!OK.test(f.name)) return `${f.name}: allowed types are PDF, JPG, PNG, WEBP, Word, Excel and CSV.`;
    if (f.size === 0) return `${f.name} is empty.`;
    if (f.size > MAX_BYTES) return `${f.name} is over 5 MB.`;
  }
  return '';
}

// Upload after the request exists. Returns how many files were saved.
export async function uploadQuoteFiles(rfqId, files) {
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) throw new Error('Please log in.');
  let saved = 0;
  for (const file of files) {
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
    const path = `${uid}/${rfqId}/${Date.now()}-${saved}-${safe}`;
    const { error: upErr } = await supabase.storage.from('quote-attachments').upload(path, file, { contentType: file.type || undefined, upsert: false });
    if (upErr) throw new Error('A file could not be uploaded.');
    const { error } = await supabase.from('enquiry_attachments').insert({ rfq_id: rfqId, file_name: file.name.slice(0, 200), file_path: path });
    if (error) throw new Error('A file could not be saved.');
    saved += 1;
  }
  return saved;
}

export async function listQuoteFiles(rfqId) {
  const { data, error } = await supabase.from('enquiry_attachments').select('id, file_name, file_path, created_at')
    .eq('rfq_id', rfqId).order('created_at', { ascending: true });
  if (error) throw error;
  return data.map(r => ({ id: r.id, fileName: r.file_name, filePath: r.file_path, createdAt: new Date(r.created_at).getTime() }));
}

export async function quoteFileUrl(path) {
  const { data, error } = await supabase.storage.from('quote-attachments').createSignedUrl(path, 60);
  if (error) throw error;
  return data.signedUrl;
}
