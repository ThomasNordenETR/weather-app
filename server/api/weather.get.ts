import { H3Event } from 'h3'

// City coordinates
const CITIES = {
  'gothenburg': { lat: 57.7089, lon: 11.9746, name: 'Gothenburg, Sweden' },
  'huddinge': { lat: 59.2348, lon: 17.9826, name: 'Huddinge, Sweden' },
  'vasteras': { lat: 59.6162, lon: 16.5528, name: 'Västerås, Sweden' },
  'hamilton': { lat: -37.7870, lon: 175.2793, name: 'Hamilton, New Zealand' },
  'holmsund': { lat: 63.7060, lon: 20.3650, name: 'Holmsund, Sweden' }
} as const

type CityKey = keyof typeof CITIES

interface CurrentWeatherResponse {
  temperature: number
  windspeed: number
  winddirection: number
  weathercode: number
  is_day: number
  time: string
}

export default defineEventHandler(async (event: H3Event) => {
  const query = getQuery(event)
  const cityKey = (query.city as string) || 'gothenburg'
  
  // Validate city
  if (!(cityKey in CITIES)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid city' })
  }
  
  const city = CITIES[cityKey as CityKey]
  
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.searchParams.set('latitude', String(city.lat))
  url.searchParams.set('longitude', String(city.lon))
  url.searchParams.set('current_weather', 'true')
  url.searchParams.set('timezone', 'auto')

  const response = await fetch(url.toString())
  if (!response.ok) {
    throw createError({ statusCode: 502, statusMessage: 'Failed to fetch weather' })
  }
  const data = await response.json() as { current_weather?: CurrentWeatherResponse }
  if (!data.current_weather) {
    throw createError({ statusCode: 500, statusMessage: 'Malformed weather response' })
  }
  
  return {
    ...data.current_weather,
    city: city.name
  }
})


