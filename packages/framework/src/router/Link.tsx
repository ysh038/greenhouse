import type { MouseEvent, ReactNode } from 'react'
import {
    NavLink,
    useHref,
    useLinkClickHandler,
    useLocation,
    useResolvedPath,
} from 'react-router'

import styles from './Link.module.css'

export type LinkProps = {
    /** 갈 주소. defineRoute로 만든 주소의 href()를 넘깁니다. */
    to: string
    /**
     * 'text'는 글 속의 링크, 'nav'는 메뉴 항목입니다.
     * 어느 쪽이든 지금 보고 있는 화면을 가리키면 aria-current="page"가 붙고, 'nav'는 모양도 바뀝니다.
     */
    appearance?: 'text' | 'nav'
    children: ReactNode
}

/**
 * 앱 안의 다른 화면으로 가는 링크. 페이지를 새로 불러오지 않고 화면만 바꿉니다.
 * '/plants'를 가리키는 링크는 '/plants/3'을 보고 있을 때도 지금 화면으로 표시됩니다. '/'는 정확히 '/'일 때만입니다.
 */
export function Link({ to, appearance = 'text', children }: LinkProps) {
    return (
        <NavLink to={to} className={styles.link} data-appearance={appearance}>
            {children}
        </NavLink>
    )
}

export type ExternalLinkProps = {
    /** 앱 밖의 주소. https://로 시작합니다. */
    href: `https://${string}` | `http://${string}` | `mailto:${string}`
    children: ReactNode
}

/** 앱 밖으로 나가는 링크. 새 탭에서 엽니다. */
export function ExternalLink({ href, children }: ExternalLinkProps) {
    return (
        <a
            href={href}
            className={styles.link}
            data-appearance="text"
            target="_blank"
            rel="noreferrer"
        >
            {children}
        </a>
    )
}

export type LinkElementProps = {
    href: string
    onClick: (event: MouseEvent<HTMLAnchorElement>) => void
    /** 지금 보고 있는 화면을 가리키면 'page'. 모양은 [aria-current='page'] 선택자로 바꿉니다. */
    'aria-current': 'page' | undefined
}

/**
 * 프로젝트의 부품 구역(src/ui)에서 자기 모양의 링크(탭, 연결 카드, 아이콘 메뉴)를 만들 때 씁니다.
 * 돌려준 값을 <a>에 그대로 펼치면 Link처럼 페이지를 새로 불러오지 않고 화면만 바꿉니다.
 *
 *     const linkProps = useLinkProps(to)
 *     return <a {...linkProps} className={styles.card}>{children}</a>
 *
 * 화면 코드에서는 Link를 씁니다. 생 <a>는 부품 구역에서만 쓸 수 있습니다.
 */
export function useLinkProps(
    /** 갈 주소. defineRoute로 만든 주소의 href()를 넘깁니다. */
    to: string,
): LinkElementProps {
    const href = useHref(to)
    const onClick = useLinkClickHandler(to)
    const target = useResolvedPath(to).pathname
    const current = useLocation().pathname
    const isCurrent =
        current === target || (target !== '/' && current.startsWith(`${target}/`))
    return { href, onClick, 'aria-current': isCurrent ? 'page' : undefined }
}
