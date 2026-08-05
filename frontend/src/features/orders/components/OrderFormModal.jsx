import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { ClayModal } from '../../../components/ui/ClayModal'
import { ClayInput } from '../../../components/ui/ClayInput'
import { ClaySelect } from '../../../components/ui/ClaySelect'
import { ClayTextarea } from '../../../components/ui/ClayTextarea'
import { ClayButton } from '../../../components/ui/ClayButton'
import { PAYMENT_METHODS } from '../constants'

const EMPTY_ITEM = { name: '', size: '', qty: 1, price: '' }

function buildDefaults(prefill) {
  if (!prefill) {
    return {
      customerName: '',
      customerPhone: '',
      customerCity: '',
      deliveryAddress: '',
      paymentMethod: 'cod',
      deliveryFee: '3',
      notes: '',
      channel: 'whatsapp',
      items: [{ ...EMPTY_ITEM }],
    }
  }

  return {
    customerName: prefill.customer?.name ?? '',
    customerPhone: prefill.customer?.phone ?? '',
    customerCity: prefill.customer?.city ?? '',
    deliveryAddress: prefill.deliveryAddress ?? '',
    paymentMethod: prefill.paymentMethod ?? 'cod',
    deliveryFee: String(prefill.deliveryFee ?? 3),
    notes: prefill.notes ?? '',
    channel: prefill.channel ?? 'whatsapp',
    items: prefill.items?.length
      ? prefill.items.map((i) => ({
          name: i.name ?? '',
          size: i.size ?? '',
          qty: i.qty ?? 1,
          price: i.price ?? '',
        }))
      : [{ ...EMPTY_ITEM }],
  }
}

export function OrderFormModal({ open, onOpenChange, prefill, onSubmit, submitting }) {
  const { t } = useTranslation()
  const [form, setForm] = useState(() => buildDefaults(prefill))

  useEffect(() => {
    if (open) setForm(buildDefaults(prefill))
  }, [open, prefill])

  const handleOpenChange = (next) => {
    onOpenChange?.(next)
  }

  const updateItem = (idx, field, value) => {
    setForm((prev) => {
      const items = [...prev.items]
      items[idx] = { ...items[idx], [field]: value }
      return { ...prev, items }
    })
  }

  const addItem = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, { ...EMPTY_ITEM }] }))
  }

  const removeItem = (idx) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((_, i) => i !== idx) : prev.items,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit?.({
      customer: {
        id: prefill?.customer?.id,
        name: form.customerName.trim(),
        phone: form.customerPhone.trim(),
        city: form.customerCity.trim(),
      },
      conversationId: prefill?.conversationId ?? null,
      channel: form.channel,
      deliveryAddress: form.deliveryAddress.trim(),
      paymentMethod: form.paymentMethod,
      deliveryFee: Number(form.deliveryFee) || 3,
      notes: form.notes.trim(),
      items: form.items,
      autoAskCod: form.paymentMethod === 'cod',
    })
  }

  const paymentOptions = PAYMENT_METHODS.map((m) => ({
    value: m,
    label: t(`orders.payment.${m}`),
  }))

  const channelOptions = [
    { value: 'whatsapp', label: t('inbox.channels.whatsapp') },
    { value: 'instagram', label: t('inbox.channels.instagram') },
  ]

  return (
    <ClayModal
      open={open}
      onOpenChange={handleOpenChange}
      title={t('orders.form.title')}
      description={prefill?.conversationId ? t('orders.form.fromInbox') : t('orders.form.subtitle')}
      size="xl"
      footer={
        <>
          <ClayButton variant="ghost" type="button" onClick={() => handleOpenChange(false)}>
            {t('common.cancel')}
          </ClayButton>
          <ClayButton type="submit" form="order-form" loading={submitting}>
            {t('orders.form.submit')}
          </ClayButton>
        </>
      }
    >
      <form id="order-form" className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <ClayInput
            label={t('orders.form.customerName')}
            value={form.customerName}
            onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
            required
          />
          <ClayInput
            label={t('orders.form.customerPhone')}
            value={form.customerPhone}
            onChange={(e) => setForm((p) => ({ ...p, customerPhone: e.target.value }))}
            required
          />
          <ClayInput
            label={t('orders.form.customerCity')}
            value={form.customerCity}
            onChange={(e) => setForm((p) => ({ ...p, customerCity: e.target.value }))}
            required
          />
          <ClaySelect
            label={t('orders.form.channel')}
            value={form.channel}
            onChange={(e) => setForm((p) => ({ ...p, channel: e.target.value }))}
            options={channelOptions}
          />
        </div>

        <ClayInput
          label={t('orders.form.deliveryAddress')}
          value={form.deliveryAddress}
          onChange={(e) => setForm((p) => ({ ...p, deliveryAddress: e.target.value }))}
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <ClaySelect
            label={t('orders.form.paymentMethod')}
            value={form.paymentMethod}
            onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
            options={paymentOptions}
          />
          <ClayInput
            label={t('orders.deliveryFee')}
            type="number"
            min="0"
            value={form.deliveryFee}
            onChange={(e) => setForm((p) => ({ ...p, deliveryFee: e.target.value }))}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-clay-ink">{t('orders.sections.items')}</p>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-1 text-xs font-medium text-clay-accent-strong hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('orders.form.addItem')}
            </button>
          </div>
          <div className="space-y-2">
            {form.items.map((line, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <ClayInput
                  containerClassName="col-span-12 sm:col-span-4"
                  placeholder={t('orders.form.itemName')}
                  value={line.name}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                  required
                />
                <ClayInput
                  containerClassName="col-span-4 sm:col-span-2"
                  placeholder={t('orders.form.itemSize')}
                  value={line.size}
                  onChange={(e) => updateItem(idx, 'size', e.target.value)}
                />
                <ClayInput
                  containerClassName="col-span-4 sm:col-span-2"
                  type="number"
                  min="1"
                  placeholder={t('orders.form.itemQty')}
                  value={line.qty}
                  onChange={(e) => updateItem(idx, 'qty', e.target.value)}
                />
                <ClayInput
                  containerClassName="col-span-3 sm:col-span-3"
                  type="number"
                  min="0"
                  placeholder={t('orders.form.itemPrice')}
                  value={line.price}
                  onChange={(e) => updateItem(idx, 'price', e.target.value)}
                  required
                />
                <div className="col-span-1 flex items-end pb-1">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="text-clay-subtle hover:text-danger"
                    aria-label={t('orders.form.removeItem')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ClayTextarea
          label={t('orders.sections.notes')}
          rows={2}
          value={form.notes}
          onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
        />
      </form>
    </ClayModal>
  )
}
