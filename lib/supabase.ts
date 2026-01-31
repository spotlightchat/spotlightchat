import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

let storage: any = undefined;

// 🚨 IMPORTANT: only require AsyncStorage on native
if (Platform.OS !== 'web') {
  storage = require('@react-native-async-storage/async-storage').default;
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage,
    persistSession: Platform.OS !== 'web',
    autoRefreshToken: Platform.OS !== 'web',
    detectSessionInUrl: false,
  },
});
