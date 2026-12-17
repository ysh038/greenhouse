import { AppRouter } from '@agent-greenhouse/framework/router'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { ChipButton } from './ChipButton'
import { LinkCard } from './LinkCard'

it('ChipButton은 골라진 상태를 aria-pressed로 알린다', () => {
    const onClick = vi.fn<() => void>()
    render(
        <ChipButton isSelected onClick={onClick}>
            다육
        </ChipButton>,
    )

    fireEvent.click(screen.getByRole('button', { name: '다육', pressed: true }))

    expect(onClick).toHaveBeenCalledTimes(1)
})

it('LinkCard는 title을 이름으로, 안의 글을 설명으로 가진 링크다', () => {
    render(
        <AppRouter>
            <LinkCard to="/plants" title="식물 목록">
                재고와 물 주기를 봅니다
            </LinkCard>
        </AppRouter>,
    )

    const card = screen.getByRole('link', { name: '식물 목록' })

    expect(card.getAttribute('href')).toBe('/plants')
    expect(document.getElementById(card.getAttribute('aria-describedby') ?? '')?.textContent).toBe(
        '재고와 물 주기를 봅니다',
    )
})
