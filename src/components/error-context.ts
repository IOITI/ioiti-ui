import { createContext, useCallback, useContext } from 'react'

import { errorMessage } from '../lib/errors.js'

/** Where an error was caught, told with it to the application (IoitiProvider's `onError`). */
export interface ErrorReport {
  /** A boundary around a part of the page (ErrorBoundary, AppShell's around the page), or the router's page of an error. */
  source: 'boundary' | 'route'
  /** The components it was thrown in, as React says them: a boundary's. */
  componentStack?: string
}

/** What the application reports an error with: to its error tracker, its server's log. */
export type ErrorReporter = (error: unknown, report: ErrorReport) => void

export const ErrorReporterContext = createContext<ErrorReporter | null>(null)

/** The application's way to report an error (IoitiProvider's `onError`), or none. */
export function useErrorReporter(): ErrorReporter | null {
  return useContext(ErrorReporterContext)
}

// The errors told already: React draws a page twice in StrictMode, and an error may meet two boundaries.
const told = new WeakSet<object>()

/** Tells the application of an error once: an object already told is not told again. */
export function reportOnce(reporter: ErrorReporter | null | undefined, error: unknown, report: ErrorReport): void {
  if (!reporter) return
  if (error !== null && typeof error === 'object') {
    if (told.has(error)) return
    told.add(error)
  }
  reporter(error, report)
}

/**
 * How the application says an error to a person: a sentence of its own for one it knows (a conflict, a refusal, a
 * session that ended), or nothing, and the error's own message is said.
 */
export type ErrorDescriber = (error: unknown) => string | null | undefined

export const ErrorDescriberContext = createContext<ErrorDescriber | null>(null)

/**
 * What an error is said with, where the package says one (QueryState, ErrorText, ConfirmAction, an action's toast):
 * the application's sentence for it (IoitiProvider's `describeError`), else its own message.
 */
export function useDescribeError(): (error: unknown) => string {
  const describe = useContext(ErrorDescriberContext)
  return useCallback((error: unknown) => describe?.(error) || errorMessage(error), [describe])
}
