import { useTranslation } from 'react-i18next'
import { PageHeader } from '../components/patterns/PageHeader'
import { EmptyState } from '../components/patterns/EmptyState'

/** Thin scaffold for sections not built yet. Real pages replace these. */
export default function PlaceholderPage({ title, subtitle, icon }) {
  const { t } = useTranslation()
  return (
    <div className="flex h-full flex-col p-6">
      <PageHeader title={title} subtitle={subtitle} icon={icon} />
      <EmptyState icon={icon} title={t('common.comingSoon')} description={t('states.comingBody')} />
    </div>
  )
}
