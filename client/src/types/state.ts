export type Theme = 'light' | 'dark';

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'idle' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };
