// simple id generator
export function generateId(): string {
    return 'node_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
}
