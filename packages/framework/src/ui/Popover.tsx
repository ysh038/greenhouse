import {
    useId,
    useRef,
    useState,
    type FocusEvent,
    type KeyboardEvent,
    type ReactNode,
} from 'react'

import { useClickOutside } from '../effect/useClickOutside'

import { Button, type ButtonProps } from './Button'
import styles from './Popover.module.css'

const FOCUSABLE = [
    'a[href]',
    'button:not(:disabled)',
    'input:not(:disabled)',
    'select:not(:disabled)',
    'textarea:not(:disabled)',
    '[tabindex]:not([tabindex="-1"])',
].join(', ')

const VIEWPORT_MARGIN_PX = 8

/**
 * 패널이 처음 그려질 때 한 번 불립니다. 화면 밖으로 나가면 반대쪽으로 뒤집고, 포커스를 안으로 옮깁니다.
 * 뒤집은 결과는 요소에 직접 적습니다. 상태로 두면 한 번 더 그리는 사이에 잘못된 자리가 보입니다.
 *
 * 돌려주는 함수는 패널이 사라질 때 불립니다. 포커스가 패널 안에 있었으면 여는 버튼으로 돌려줍니다.
 * 포커스가 이미 다른 곳으로 옮겨 갔으면(Tab으로 벗어남) 건드리지 않습니다.
 */
function placeAndFocus(panel: HTMLDivElement | null) {
    if (!panel) return undefined
    const opener = panel.parentElement?.querySelector<HTMLElement>(':scope > button')
    const preferred = panel.dataset.preferAlign === 'end' ? 'end' : 'start'
    panel.dataset.align = preferred
    panel.dataset.side = 'bottom'

    const rect = panel.getBoundingClientRect()
    const viewportWidth = document.documentElement.clientWidth
    const viewportHeight = document.documentElement.clientHeight
    if (preferred === 'start' && rect.right > viewportWidth - VIEWPORT_MARGIN_PX) {
        panel.dataset.align = 'end'
    } else if (preferred === 'end' && rect.left < VIEWPORT_MARGIN_PX) {
        panel.dataset.align = 'start'
    }
    const spaceAbove = rect.top - rect.height
    if (rect.bottom > viewportHeight - VIEWPORT_MARGIN_PX && spaceAbove > VIEWPORT_MARGIN_PX) {
        panel.dataset.side = 'top'
    }

    const first = panel.querySelector<HTMLElement>(FOCUSABLE)
    ;(first ?? panel).focus({ preventScroll: true })

    return () => {
        if (panel.contains(document.activeElement)) opener?.focus()
    }
}

export type PopoverProps = {
    /** 여는 버튼 안에 보일 것. 글자나 아이콘. */
    trigger: ReactNode
    /**
     * 패널의 이름. 스크린 리더가 패널을 이 이름으로 읽습니다.
     * trigger가 아이콘뿐이면 여는 버튼의 이름으로도 씁니다.
     */
    label: string
    /** 패널을 버튼의 어느 쪽 끝에 맞출지. 화면 밖으로 나가면 반대쪽으로 바뀝니다. 기본값은 start(왼쪽). */
    align?: 'start' | 'end'
    triggerVariant?: ButtonProps['variant']
    triggerSize?: ButtonProps['size']
    /** trigger가 아이콘뿐일 때 켭니다. 여는 버튼의 이름이 label이 됩니다. */
    isTriggerIconOnly?: boolean
    disabled?: boolean
    /** 패널의 내용. 함수로 주면 닫는 함수를 받습니다. 항목을 고른 뒤 닫을 때 씁니다. */
    children: ReactNode | ((close: () => void) => ReactNode)
}

/**
 * 버튼을 누르면 그 아래에 뜨는 작은 패널. 필터, 더 보기 메뉴, 도움말처럼 화면을 덮지 않는 것에 씁니다.
 * 화면을 덮고 답을 받아야 하면 Dialog나 ConfirmDialog가 맞습니다.
 *
 * 열리면 포커스가 패널 안으로 가고, 닫히면 여는 버튼으로 돌아옵니다.
 * Escape를 누르거나, 바깥을 누르거나, Tab으로 패널을 벗어나면 닫힙니다.
 *
 * 패널은 여는 버튼 바로 아래에 놓입니다. 넘치는 부분을 잘라 내는 상자(overflow: hidden이나 auto) 안에서는 잘립니다.
 */
export function Popover({
    trigger,
    label,
    align = 'start',
    triggerVariant,
    triggerSize,
    isTriggerIconOnly = false,
    disabled = false,
    children,
}: PopoverProps) {
    const [isOpen, setIsOpen] = useState(false)
    const rootRef = useRef<HTMLSpanElement>(null)
    const panelId = useId()

    function close() {
        setIsOpen(false)
    }

    useClickOutside(rootRef, close, { isEnabled: isOpen })

    function handleKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
        if (event.key !== 'Escape' || !isOpen) return
        event.stopPropagation()
        close()
    }

    function handleBlur(event: FocusEvent<HTMLSpanElement>) {
        // 포커스가 다른 요소로 실제로 옮겨 갔을 때만 닫습니다. 브라우저 창을 벗어난 것(relatedTarget이 없음)은 그대로 둡니다.
        const next = event.relatedTarget
        if (next instanceof Node && !event.currentTarget.contains(next)) close()
    }

    return (
        <span
            ref={rootRef}
            className={styles.root}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
        >
            <Button
                variant={triggerVariant}
                size={triggerSize}
                disabled={disabled}
                aria-label={isTriggerIconOnly ? label : undefined}
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId : undefined}
                onClick={() => {
                    setIsOpen((wasOpen) => !wasOpen)
                }}
            >
                {trigger}
            </Button>
            {isOpen && (
                <div
                    ref={placeAndFocus}
                    id={panelId}
                    role="dialog"
                    aria-label={label}
                    tabIndex={-1}
                    className={styles.panel}
                    data-prefer-align={align}
                >
                    {typeof children === 'function'
                        ? children(close)
                        : children}
                </div>
            )}
        </span>
    )
}
