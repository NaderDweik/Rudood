import { useTranslation } from 'react-i18next'
import { Zap } from 'lucide-react'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'
import { quickReplies } from '../../../mocks/data/quickReplies'

export function QuickReplyPicker({ onSelect, disabled }) {
  const { t } = useTranslation()

  return (
    <ClayDropdown
      align="start"
      trigger={
        <ClayButton
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          aria-label={t('inbox.quickReplies')}
          title={t('inbox.quickReplies')}
        >
          <Zap className="h-4 w-4 text-clay-accent-strong" strokeWidth={1.75} />
        </ClayButton>
      }
    >
      <ClayDropdown.Label>{t('inbox.quickReplies')}</ClayDropdown.Label>
      {quickReplies.map((qr) => (
        <ClayDropdown.Item key={qr.id} onSelect={() => onSelect(qr.text)}>
          <span className="line-clamp-2 text-start text-xs leading-relaxed">{qr.text}</span>
        </ClayDropdown.Item>
      ))}
    </ClayDropdown>
  )
}
