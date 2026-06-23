import { supabase, ensureSupabaseAuth } from './config';
import {
  rowToMeditation, rowToChunk, rowToCourse,
  type MeditationRow, type ChunkRow, type CourseRow,
} from './mappers';
import type { Meditation, Chunk, Course } from '../firebase/firestore';

const MED_COLS = 'id,title,theme,has_chunks,duration,audio_url,cover_asset,mantra,author,ambient_url,ambient_label';
const CHUNK_COLS = 'id,meditation_id,order_index,function,text,audio_url,duration';
const COURSE_COLS = 'id,title,meditation_ids,description,cover_asset,sort_order,published_at';

export async function listMeditations(): Promise<Meditation[]> {
  await ensureSupabaseAuth();
  const { data, error } = await supabase.from('meditations').select(MED_COLS);
  if (error) throw error;
  return (data as MeditationRow[]).map(rowToMeditation);
}

export async function getMeditation(id: string): Promise<Meditation | null> {
  await ensureSupabaseAuth();
  const { data, error } = await supabase.from('meditations').select(MED_COLS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? rowToMeditation(data as MeditationRow) : null;
}

export async function getChunksForMeditation(meditationId: string): Promise<Chunk[]> {
  await ensureSupabaseAuth();
  const { data, error } = await supabase
    .from('chunks').select(CHUNK_COLS)
    .eq('meditation_id', meditationId)
    .order('order_index', { ascending: true });
  if (error) throw error;
  return (data as ChunkRow[]).map(rowToChunk);
}

export async function listCourses(): Promise<Course[]> {
  await ensureSupabaseAuth();
  const { data, error } = await supabase.from('courses').select(COURSE_COLS);
  if (error) throw error;
  return (data as CourseRow[]).map(rowToCourse);
}

export async function getCourse(id: string): Promise<Course | null> {
  await ensureSupabaseAuth();
  const { data, error } = await supabase.from('courses').select(COURSE_COLS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? rowToCourse(data as CourseRow) : null;
}
