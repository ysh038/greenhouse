import type { ReactNode } from 'react'

import styles from './ChipButton.module.css'

export type ChipButtonProps = {
    /** 골라진 상태면 true. 스크린 리더가 "눌림"으로 읽습니다. */
    isSelected: boolean
    onClick: () => void
    children: ReactNode
}

/** 알약 모양의 선택 버튼. 프레임워크 Button의 variant에 없는 모양이라 여기에 만들었습니다. */
export function ChipButton({ isSelected, onClick, children }: ChipButtonProps) {
    return (
        <button
            type="button"
            className={styles.chip}
            aria-pressed={isSelected}
            onClick={onClick}
        >
            {children}
        </button>
    )
}
