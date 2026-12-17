import type { ReactNode } from 'react'

export type ChipButtonProps = {
    /** 골라진 상태면 true. 스크린 리더가 "눌림"으로 읽습니다. */
    isSelected: boolean
    onClick: () => void
    children: ReactNode
}

/** 알약 모양의 선택 버튼. 부품 구역이라 생 <button>을 쓸 수 있습니다. */
export function ChipButton({ isSelected, onClick, children }: ChipButtonProps) {
    return (
        <button type="button" aria-pressed={isSelected} onClick={onClick}>
            {children}
        </button>
    )
}
