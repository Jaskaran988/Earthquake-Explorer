// Types object
export type Earthquake = {
  id: string
  time: number
  latitude: number
  longitude: number
  depth: number
  mag: number
  place: string
  [key: string]: unknown
}
