import { useId } from 'react'

import styles from './RadioGroup.module.css'

export type RadioOption<Value extends string> = {
    value: Value
    /** 화면에 보이는 이름 */
    label: string
    disabled?: boolean
}

export type RadioGroupProps<Value extends string> = {
    /** 묶음의 이름. 화면에 보이고 스크린 리더도 읽습니다. */
    label: string
    value: Value
    options: readonly RadioOption<Value>[]
    /** 이벤트가 아니라 고른 항목의 value를 받습니다. */
    onChange: (value: Value) => void
    disabled?: boolean
    /** 항목을 놓는 방향. 기본값은 가로이고, 좁으면 다음 줄로 넘어갑니다. */
    direction?: 'row' | 'column'
    /** 라벨을 화면에서 숨깁니다. 스크린 리더는 계속 읽습니다. */
    isLabelHidden?: boolean
}

/**
 * 여럿 가운데 하나를 고르는 라디오 묶음. 고를 것이 모두 보여야 할 때 씁니다.
 * 고를 것이 많으면 Select가 맞습니다. 화살표 키로 옮기는 것은 브라우저가 처리합니다.
 */
export function RadioGroup<Value extends string>({
    label,
    value,
    options,
    onChange,
    disabled = false,
    direction = 'row',
    isLabelHidden = false,
}: RadioGroupProps<Value>) {
    const name = useId()
    const labelId = `${name}-label`

    return (
        <div role="radiogroup" aria-labelledby={labelId} className={styles.group}>
            <span id={labelId} className={isLabelHidden ? styles.hiddenLabel : styles.label}>
                {label}
            </span>
            <div className={styles.options} data-direction={direction}>
                {options.map((option) => (
                    <label key={option.value} className={styles.option}>
                        <input
                            type="radio"
                            name={name}
                            className={styles.input}
                            value={option.value}
                            checked={option.value === value}
                            disabled={disabled || option.disabled === true}
                            onChange={() => {
                                onChange(option.value)
                            }}
                        />
                        <span>{option.label}</span>
                    </label>
                ))}
            </div>
        </div>
    )
}
