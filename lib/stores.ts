'use client'

import useSWR from 'swr'
import { initialQuotes, neighborhoods, type Quote } from '@/lib/data'

export function useQuotes() {
  const { data, mutate } = useSWR<Quote[]>('obrafacil:quotes', null, {
    fallbackData: initialQuotes,
  })
  const quotes = data ?? initialQuotes

  const addQuote = (quote: Quote) => mutate([quote, ...quotes], { revalidate: false })

  return { quotes, addQuote }
}

export function useLocation() {
  const { data, mutate } = useSWR<string>('obrafacil:location', null, {
    fallbackData: neighborhoods[0],
  })
  return {
    location: data ?? neighborhoods[0],
    setLocation: (value: string) => mutate(value, { revalidate: false }),
  }
}
