import { FileSpreadsheet, Percent, Radio } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ClayButton } from '../../../components/ui/ClayButton'
import { ClayDropdown } from '../../../components/ui/ClayDropdown'

/**
 * Stock tools row only — search + New product live in the shell Topbar on /catalog.
 */
export function CatalogWorkspaceHeader({
  onOpenBulkDiscount,
  onOpenCsvImport,
  onOpenMetaSync,
}) {
  const { t } = useTranslation()

  return (
    <div className="flex justify-end md:hidden">
      {/* Mobile fallback tools; desktop tools sit near filters via ··· */}
      <ClayDropdown
        align="end"
        trigger={
          <ClayButton size="sm" variant="secondary" aria-label={t('catalog.tools.label')}>
            ···
          </ClayButton>
        }
      >
        <ClayDropdown.Label>{t('catalog.tools.label')}</ClayDropdown.Label>
        <ClayDropdown.Item
          icon={<Percent className="h-3.5 w-3.5" />}
          onSelect={onOpenBulkDiscount}
        >
          {t('catalog.tools.bulkDiscount')}
        </ClayDropdown.Item>
        <ClayDropdown.Item
          icon={<FileSpreadsheet className="h-3.5 w-3.5" />}
          onSelect={onOpenCsvImport}
        >
          {t('catalog.tools.csvImport')}
        </ClayDropdown.Item>
        <ClayDropdown.Separator />
        <ClayDropdown.Item
          icon={<Radio className="h-3.5 w-3.5" />}
          onSelect={onOpenMetaSync}
        >
          {t('catalog.tools.metaSync')}
        </ClayDropdown.Item>
      </ClayDropdown>
    </div>
  )
}
