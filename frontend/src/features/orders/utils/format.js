export { formatMessageTime as formatOrderTime } from '../../inbox/utils/format'

export function formatOrderNumber(id) {
  const num = id.replace(/^ord-/, '')
  return `#${num}`
}
