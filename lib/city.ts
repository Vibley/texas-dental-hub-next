import { cache } from 'react'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export const requireCity = cache(async (slug: string) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound()
  const { data, error } = await supabase.from('city_seo_content').select('*').eq('city_slug', slug).maybeSingle()
  if (error) throw new Error('Unable to load city information')
  if (!data) notFound()
  return data
})
