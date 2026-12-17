import { useLinkProps } from '@agent-greenhouse/framework/router'
import { useId, type ReactNode } from 'react'

import styles from './LinkCard.module.css'

export type LinkCardProps = {
    /** 갈 주소. defineRoute로 만든 주소의 href()를 넘깁니다. */
    to: string
    title: string
    children: ReactNode
}

/**
 * 카드 전체가 링크인 부품. 프레임워크의 Card는 누를 수 없고 Link는 글자 모양뿐이라 여기에 만들었습니다.
 * 링크의 이름은 title이고, 안의 글은 설명으로 읽힙니다.
 */
export function LinkCard({ to, title, children }: LinkCardProps) {
    const linkProps = useLinkProps(to)
    const titleId = useId()
    const bodyId = useId()
    return (
        <a
            {...linkProps}
            className={styles.card}
            aria-labelledby={titleId}
            aria-describedby={bodyId}
        >
            <span id={titleId} className={styles.title}>
                {title}
            </span>
            <span id={bodyId} className={styles.body}>
                {children}
            </span>
        </a>
    )
}
