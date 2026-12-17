import { ChipButton } from '../ui/ChipButton.good'

export function CartFilter({
    isSaleOnly,
    onToggle,
}: {
    isSaleOnly: boolean
    onToggle: () => void
}) {
    return (
        <ChipButton isSelected={isSaleOnly} onClick={onToggle}>
            할인 상품만
        </ChipButton>
    )
}
