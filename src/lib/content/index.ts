import { CmsContentProvider } from './CmsContentProvider';
import { MockContentProvider } from './MockContentProvider';
import type { ContentProvider } from './ContentProvider.interface';

const supabaseUrl = process.env.SUPABASE_URL;
const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

/**
 * Punto único de acceso a los datos del sitio.
 * Usa Supabase (CmsContentProvider) cuando están configuradas las variables
 * de entorno, con fallback automático a MockContentProvider.
 */
export const contentProvider: ContentProvider =
  supabaseUrl && supabasePublishableKey
    ? new CmsContentProvider(supabaseUrl, supabasePublishableKey)
    : new MockContentProvider();
