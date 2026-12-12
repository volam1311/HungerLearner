import type { ReactNode } from 'react'

export function Loading() {
  return (
    <p className="state" role="status">
      Loading…
    </p>
  )
}

export function LoadError({ message }: { message: string }) {
  return (
    <p className="state state-error" role="alert">
      Couldn't load this content: {message}
    </p>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="state">{children}</p>
}
