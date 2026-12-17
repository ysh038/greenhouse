import styles from './Switch.module.css'

export type SwitchProps = {
    /** 스위치 옆에 보이고 스크린 리더도 읽는 이름. 켜졌을 때 무엇이 되는지를 적습니다. 예: "알림 받기" */
    label: string
    checked: boolean
    /** 이벤트가 아니라 바뀐 참/거짓 값을 받습니다. */
    onChange: (checked: boolean) => void
    disabled?: boolean
}

/**
 * 누르는 즉시 켜지고 꺼지는 설정에 씁니다. 스크린 리더는 "스위치, 켜짐"으로 읽습니다.
 * 저장 버튼을 눌러야 반영되는 폼의 항목은 Checkbox가 맞습니다.
 */
export function Switch({ label, checked, onChange, disabled = false }: SwitchProps) {
    return (
        <label className={styles.switch}>
            <input
                type="checkbox"
                role="switch"
                className={styles.input}
                checked={checked}
                disabled={disabled}
                onChange={(event) => {
                    onChange(event.target.checked)
                }}
            />
            <span>{label}</span>
        </label>
    )
}
