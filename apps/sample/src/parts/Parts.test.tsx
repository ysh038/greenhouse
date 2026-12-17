import { renderWithData } from '@agent-greenhouse/framework/testing'
import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from '../App'

function open() {
    renderWithData(<App />, { path: '/parts' })
}

describe('물 주기 설정', () => {
    it('날짜, 양, 주기, 알림을 바꾸면 요약에 반영된다', () => {
        open()

        fireEvent.change(screen.getByLabelText('시작일'), { target: { value: '2026-04-15' } })
        fireEvent.change(screen.getByRole('spinbutton', { name: '한 번에 주는 양(mL)' }), {
            target: { value: '400' },
        })
        fireEvent.click(screen.getByRole('radio', { name: '매달' }))
        fireEvent.click(screen.getByRole('switch', { name: '물 줄 때 알림 받기' }))

        expect(screen.getByText('2026-04-15부터 매달 400mL, 알림 켬')).toBeDefined()
    })

    it('양이 1보다 작으면 오류를 보여 준다', () => {
        open()

        fireEvent.change(screen.getByRole('spinbutton', { name: '한 번에 주는 양(mL)' }), {
            target: { value: '0' },
        })

        expect(screen.getByRole('alert').textContent).toBe('1 이상을 입력하세요')
    })

    it('고른 파일의 이름을 보여 준다', () => {
        open()
        expect(screen.getByText('고른 파일 없음')).toBeDefined()

        fireEvent.change(screen.getByLabelText('기록 파일 올리기', { selector: 'input' }), {
            target: { files: [new File(['날짜,양'], 'march.csv')] },
        })

        expect(screen.getByText('march.csv')).toBeDefined()
    })
})

describe('정렬', () => {
    it('패널에서 고르면 닫히고 고른 정렬을 보여 준다', () => {
        open()

        fireEvent.click(screen.getByRole('button', { name: '정렬 바꾸기' }))
        const panel = screen.getByRole('dialog', { name: '정렬 고르기' })
        fireEvent.click(within(panel).getByRole('button', { name: '재고순' }))

        expect(screen.queryByRole('dialog', { name: '정렬 고르기' })).toBeNull()
        expect(screen.getByText('지금 정렬: 재고순')).toBeDefined()
    })
})

describe('프로젝트 부품', () => {
    it('칩을 누르면 고른 종류가 바뀐다', () => {
        open()

        fireEvent.click(screen.getByRole('button', { name: '다육' }))

        expect(screen.getByRole('button', { name: '다육', pressed: true })).toBeDefined()
        expect(screen.getByText('고른 종류: 다육')).toBeDefined()
    })

    it('연결 카드를 누르면 그 화면으로 간다', () => {
        open()

        fireEvent.click(screen.getByRole('link', { name: '로그인' }))

        expect(screen.getByRole('heading', { name: '로그인' })).toBeDefined()
    })
})
