import { Navigate } from 'react-router-dom'

/** Products moved to Catalog — keep this file so old imports don't break. */
export default function ProductsSettingsPanel() {
  return <Navigate to="/catalog" replace />
}
