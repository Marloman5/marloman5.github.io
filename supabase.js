
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = 'https://fasqzkvnhupwdvcyumhq.supabase.co';

const supabaseKey = 'sb_publishable_7cQ4qmzAmBuuOoOf8UI17A_nYH3KuOz';

export const supabase = createClient(supabaseUrl, supabaseKey);
