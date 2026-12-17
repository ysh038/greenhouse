import { useRef } from 'react'

import { Button, type ButtonProps } from './Button'
import styles from './FilePicker.module.css'

export type FilePickerProps = {
    /** 버튼에 보이는 글자이자 파일 입력의 이름. 예: "파일 선택" */
    label: string
    /** 사용자가 고른 파일을 받습니다. 고르기를 취소하면 부르지 않습니다. */
    onSelect: (files: File[]) => void
    /** 받을 파일의 종류. 예: ".csv", "image/*", ".pdf,.docx" */
    accept?: string
    /** 여러 개를 한 번에 고를 수 있게 합니다. 기본값은 하나. */
    multiple?: boolean
    disabled?: boolean
    variant?: ButtonProps['variant']
    size?: ButtonProps['size']
}

/**
 * 파일을 고르는 버튼. 고른 파일은 onSelect로 넘어오고, 이 부품은 기억하지 않습니다.
 * 고른 파일의 이름을 보여 주거나 올리는 일은 받는 쪽이 합니다. 같은 파일을 다시 골라도 onSelect가 불립니다.
 *
 * 테스트에서는 getByLabelText(label)로 입력을 찾아 fireEvent.change(input, { target: { files } })를,
 * 화면 시나리오에서는 page.attach({ label }, [{ name, text }])를 씁니다.
 */
export function FilePicker({
    label,
    onSelect,
    accept,
    multiple = false,
    disabled = false,
    variant,
    size,
}: FilePickerProps) {
    const inputRef = useRef<HTMLInputElement>(null)

    return (
        <span className={styles.picker}>
            <input
                ref={inputRef}
                type="file"
                className={styles.input}
                aria-label={label}
                tabIndex={-1}
                accept={accept}
                multiple={multiple}
                disabled={disabled}
                onChange={(event) => {
                    const files = [...(event.target.files ?? [])]
                    event.target.value = ''
                    if (files.length > 0) onSelect(files)
                }}
            />
            <Button
                variant={variant}
                size={size}
                disabled={disabled}
                onClick={() => {
                    inputRef.current?.click()
                }}
            >
                {label}
            </Button>
        </span>
    )
}
