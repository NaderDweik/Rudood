import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FileSpreadsheet, Upload } from 'lucide-react'
import { ClayModal } from '../../../components/ui/ClayModal'
import { ClayTextarea } from '../../../components/ui/ClayTextarea'
import { ClayButton } from '../../../components/ui/ClayButton'
import { parseCatalogCsv } from '../utils/importHelpers'

const SAMPLE = `name,price,sizes,stock,category
بنطلون جينز,38,"S,M,L",5,pants
بلوزة صيف,22,"S,M,L,XL",8,tops`

export function CsvImportModal({ open, onOpenChange, onSubmit, submitting }) {
  const { t } = useTranslation()
  const [raw, setRaw] = useState('')
  const [preview, setPreview] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (open) {
      setRaw('')
      setPreview([])
      setError(null)
    }
  }, [open])

  const runParse = (text) => {
    setRaw(text)
    const { rows, errors } = parseCatalogCsv(text)
    setPreview(rows)
    setError(errors.length && rows.length === 0 ? t('catalog.csv.empty') : null)
  }

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    runParse(text)
  }

  return (
    <ClayModal
      open={open}
      onOpenChange={onOpenChange}
      title={t('catalog.csv.title')}
      description={t('catalog.csv.subtitle')}
      size="lg"
      footer={
        <>
          <ClayButton variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
            {t('common.cancel')}
          </ClayButton>
          <ClayButton
            variant="primary"
            loading={submitting}
            disabled={preview.length === 0}
            leftIcon={<Upload className="h-3.5 w-3.5" />}
            onClick={() => onSubmit?.(preview)}
          >
            {t('catalog.csv.import', { count: preview.length })}
          </ClayButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-clay-md border border-clay-border/70 px-3 py-2 text-sm font-medium text-clay-ink hover:bg-white/40">
            <FileSpreadsheet className="h-4 w-4" />
            {t('catalog.csv.pickFile')}
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
          </label>
          <ClayButton size="sm" variant="ghost" type="button" onClick={() => runParse(SAMPLE)}>
            {t('catalog.csv.useSample')}
          </ClayButton>
        </div>

        <ClayTextarea
          label={t('catalog.csv.paste')}
          value={raw}
          onChange={(e) => runParse(e.target.value)}
          rows={6}
          hint={t('catalog.csv.hint')}
        />

        {error && <p className="text-xs text-danger">{error}</p>}

        {preview.length > 0 && (
          <div className="max-h-40 overflow-y-auto rounded-clay-md border border-clay-border/60">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-clay-border text-clay-subtle">
                  <th className="px-3 py-2 text-start">{t('catalog.fields.name')}</th>
                  <th className="px-3 py-2 text-start">{t('catalog.fields.price')}</th>
                  <th className="px-3 py-2 text-start">{t('catalog.sections.variants')}</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 12).map((row, i) => (
                  <tr key={i} className="border-b border-clay-border/50 last:border-0">
                    <td className="px-3 py-2 text-clay-ink">{row.name}</td>
                    <td className="px-3 py-2 text-clay-muted">{row.basePrice}</td>
                    <td className="px-3 py-2 text-clay-muted">
                      {row.variants.map((v) => v.size).join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ClayModal>
  )
}
