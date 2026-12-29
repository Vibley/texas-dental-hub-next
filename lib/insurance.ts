export function isCareCredit(value: string) { return /care\s*credit/i.test(value) }
export function insurancePlans(values?: string[] | null) { return (values || []).filter(value => value && !isCareCredit(value)) }
