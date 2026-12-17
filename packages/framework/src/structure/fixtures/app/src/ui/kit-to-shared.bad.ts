// expect: structure/no-cross-feature-import
import { formatPrice } from '../shared/formatPrice.good'

export function priceChipLabel(amount: number): string {
    return formatPrice(amount)
}
