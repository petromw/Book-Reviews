export function navigate(path: string) { window.location.hash = '#/' + path }
export function route(): string[] { return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean) }
