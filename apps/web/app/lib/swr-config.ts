/**
 * SWR configuration for the Veo-tool application.
 *
 * Provides centralized configuration for SWR data fetching.
 */

import { SWRConfiguration } from 'swr'

/**
 * Custom fetcher that handles JSON responses.
 */
export const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) {
    const error = new Error(`HTTP error! status: ${response.status}`)
    throw error
  }
  return response.json()
}

/**
 * Custom fetcher for POST requests.
 */
export const poster = async (url: string, data: unknown) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    const error = new Error(`HTTP error! status: ${response.status}`)
    throw error
  }
  return response.json()
}

/**
 * Global SWR configuration.
 */
export const swrConfig: SWRConfiguration = {
  fetcher,
  revalidateOnFocus: false,
  dedupingInterval: 5000,
  errorRetryCount: 3,
  errorRetryInterval: 5000,
  onError: (error) => {
    console.error('SWR Error:', error)
  },
}
