import { Camera, MessageCircle } from 'lucide-react'
import { cn } from '../../../lib/cn'

const config = {
  instagram: {
    icon: Camera,
    className: 'text-[#c13584]',
    label: 'Instagram',
  },
  whatsapp: {
    icon: MessageCircle,
    className: 'text-[#25a366]',
    label: 'WhatsApp',
  },
}

export function ChannelIcon({ channel, className, size = 'md' }) {
  const { icon: Icon, className: color, label } = config[channel] ?? config.whatsapp
  const sizes = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4' }

  return (
    <Icon
      className={cn(sizes[size], color, className)}
      strokeWidth={1.75}
      aria-label={label}
    />
  )
}
