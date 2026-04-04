import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://nqxtunqgobjfdogjdutc.supabase.co'
const supabaseKey = 'sb_publishable_5LH9a53WKTxm-uxx7XFDhw_L3r45G8k'

export const supabase = createClient(supabaseUrl, supabaseKey)
