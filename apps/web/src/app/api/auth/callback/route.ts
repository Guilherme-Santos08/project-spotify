import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

import { signInWithSpotify } from '@/http/sign-in-with-spotify'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const state = searchParams.get('state')

  if (!code) {
    return NextResponse.json(
      { message: 'spotify OAuth  code was not found.' },
      { status: 400 },
    )
  }

  if (!state) {
    return NextResponse.json(
      { message: 'spotify OAuth state was not found.' },
      { status: 400 },
    )
  }

  const { token } = await signInWithSpotify({ code, state })

  console.log('token', token)
  ;(await cookies()).set('token', token, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })

  const redirectUrl = request.nextUrl.clone()

  redirectUrl.pathname = '/'
  redirectUrl.search = ''

  return NextResponse.redirect(redirectUrl)
}
