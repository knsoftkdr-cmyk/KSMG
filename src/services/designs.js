import { supabase } from './supabase.js';

const toRow = d => ({
  name: d.name, industry: d.industry, garment: d.garment, fabric: d.fabric,
  colour: d.colour, decoration: d.decoration, pattern: d.pattern || 'Plain', sizes: d.sizes,
  extra: d.extra || {},
});

export async function listDesigns() {
  const { data, error } = await supabase.from('saved_designs').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data.map(r => ({
    id: r.id, name: r.name, industry: r.industry, garment: r.garment, fabric: r.fabric,
    colour: r.colour, decoration: r.decoration, pattern: r.pattern || 'Plain', sizes: r.sizes || {},
    extra: r.extra || {},
    createdAt: new Date(r.created_at).getTime(),
  }));
}

export async function saveDesign(d) {
  const { error } = await supabase.from('saved_designs').insert(toRow(d));
  if (error) throw error;
}

export async function updateDesign(id, d) {
  const { data: cur, error: e1 } = await supabase.from('saved_designs').select('*').eq('id', id).single();
  if (e1) throw e1;
  const { count } = await supabase.from('design_versions').select('id', { count: 'exact', head: true }).eq('design_id', id);
  const snapshot = {
    name: cur.name, industry: cur.industry, garment: cur.garment, fabric: cur.fabric,
    colour: cur.colour, decoration: cur.decoration, pattern: cur.pattern || 'Plain', sizes: cur.sizes || {},
    extra: cur.extra || {},
  };
  const { error: e2 } = await supabase.from('design_versions').insert({ design_id: id, version: (count || 0) + 1, snapshot });
  if (e2) throw e2;
  const { error: e3 } = await supabase.from('saved_designs').update(toRow(d)).eq('id', id);
  if (e3) throw e3;
}

export async function listVersions(designId) {
  const { data, error } = await supabase.from('design_versions').select('*').eq('design_id', designId).order('version', { ascending: false });
  if (error) throw error;
  return data.map(r => ({ id: r.id, version: r.version, snapshot: r.snapshot, createdAt: new Date(r.created_at).getTime() }));
}

export async function deleteDesign(id) {
  const { error } = await supabase.from('saved_designs').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadPattern(file) {
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) throw new Error('Not logged in');
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!['dxf', 'pdf'].includes(ext)) throw new Error('Only DXF or PDF files are allowed');
  const path = `${uid}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('design-patterns').upload(path, file, { contentType: ext === 'pdf' ? 'application/pdf' : 'application/octet-stream' });
  if (error) throw error;
  return { path, name: file.name };
}

export async function patternLink(path) {
  const { data, error } = await supabase.storage.from('design-patterns').createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function uploadLogo(blobUrl) {
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) throw new Error('Not logged in');
  const blob = await (await fetch(blobUrl)).blob();
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${uid}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('design-logos').upload(path, blob, { contentType: blob.type });
  if (error) throw error;
  return supabase.storage.from('design-logos').getPublicUrl(path).data.publicUrl;
}