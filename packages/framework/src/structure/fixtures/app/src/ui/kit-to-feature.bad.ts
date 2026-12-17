// expect: structure/no-cross-feature-import
import { cartTotalLabel } from '../cart/cartTotal.good'

export function chipLabel(prices: readonly number[]): string {
    return cartTotalLabel(prices)
}
