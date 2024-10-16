'use server'

import { HTTPError } from 'ky'
import { z } from 'zod'

import { createPlaylist } from '@/http/create-playlist'

const projectSchema = z.object({
  playlistName: z
    .string()
    .min(4, { message: 'Please, incluide at least 4 characters.' }),
  trackCount: z.string(),
})

export async function createPlaylistAction(data: FormData) {
  const result = projectSchema.safeParse(Object.fromEntries(data))

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors

    return { success: false, message: null, errors }
  }

  const { playlistName, trackCount } = result.data

  try {
    await createPlaylist({
      playlistName,
      trackCount,
    })
  } catch (err) {
    if (err instanceof HTTPError) {
      const { message } = await err.response.json()

      return { success: false, message, errors: null }
    }

    console.error(err)

    return {
      success: false,
      message: 'Unexpected error, try again in a few minutes.',
      errors: null,
    }
  }

  return {
    success: true,
    message: 'Successfully saved the project.',
    errors: null,
  }
}
