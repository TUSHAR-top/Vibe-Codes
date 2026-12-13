export type TravelType = 'Solo' | 'Couple' | 'Family' | 'Friends' | 'Adventure' | 'Business';
export type PageSizeKey = 'A4' | 'Square' | 'Landscape' | 'Portrait' | 'Hardcover';
export type Orientation = 'landscape' | 'portrait' | 'square';

export interface Project {
  id: string;
  name: string;
  trip_name: string;
  destination: string;
  start_date: string;
  end_date: string;
  travel_type: TravelType;
  template_id: string;
  page_size: PageSizeKey;
  status: string;
  cover_image?: string | null;
  photo_count?: number;
  created_at: string;
  updated_at: string;
}

export interface PhotoMetadata {
  id: string;
  project_id: string;
  filename: string;
  original_filename: string;
  file_path: string;
  thumbnail_path: string;
  width: number;
  height: number;
  orientation: Orientation;
  sharpness_score: number;
  brightness_score: number;
  quality_score: number;
  is_duplicate: boolean;
  is_blurry: boolean;
  is_selected: boolean;
  caption: string;
  taken_at?: string | null;
  phash: string;
  dominant_colors: string[];
  has_faces: boolean;
  face_boxes: Array<{ x: number; y: number; w: number; h: number }>;
  created_at: string;
}

export interface PhotoSlot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  orientation: Orientation;
  photoId?: string | null;
  photoUrl?: string | null;
  caption?: string;
  cropX?: number;
  cropY?: number;
  scale?: number;
}

export interface TextAreaElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontSize: number;
  fontWeight?: 'normal' | 'bold';
  color: string;
  align?: 'left' | 'center' | 'right';
}

export interface BookPage {
  id: string;
  pageNumber: number;
  type: 'cover' | 'intro' | 'timeline' | 'map' | 'gallery' | 'story' | 'ending';
  title: string;
  background: string;
  photoSlots: PhotoSlot[];
  textAreas: TextAreaElement[];
  decorations: Array<{ type: string; x: number; y: number; width: number; height: number; color: string; label?: string }>;
}

export interface TravelStory {
  trip_title: string;
  introduction: string;
  daily_highlights: Array<{ day: string; title: string; summary: string }>;
  favorite_moment: string;
  ending: string;
}

export interface Book {
  id: string;
  project_id: string;
  title: string;
  template_id: string;
  page_size: PageSizeKey;
  pages: BookPage[];
  story?: TravelStory | null;
  pdf_path?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  category: 'country' | 'style';
  description: string;
  country?: string;
  accentColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  margins: { top: number; right: number; bottom: number; left: number };
  bleed: number;
  safeArea: number;
  pages: Array<Omit<BookPage, 'pageNumber'>>;
}
