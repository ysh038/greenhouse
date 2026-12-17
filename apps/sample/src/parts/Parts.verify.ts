import { defineScenario } from '@agent-greenhouse/framework/verify'

const FORM = { role: 'heading', name: '물 주기 설정', closest: 'section' } as const
const SORT = { role: 'heading', name: '정렬', closest: 'section' } as const
const KIT = { role: 'heading', name: '프로젝트 부품', closest: 'section' } as const
const SORT_PANEL = { role: 'dialog', name: '정렬 고르기' } as const

export default defineScenario({
    name: '부품',
    path: '/parts',
    steps: async (page) => {
        await page.see({ role: 'heading', name: '물 주기 설정' })
        await page.shot('처음 상태')

        await page.fill({ label: '시작일' }, '2026-04-15')
        await page.fill({ label: '한 번에 주는 양(mL)' }, '0')
        await page.see({ text: '1 이상을 입력하세요' })
        await page.shot('양에 0을 넣은 상태', { of: FORM })

        await page.fill({ label: '한 번에 주는 양(mL)' }, '400')
        await page.click({ role: 'radio', name: '매달' })
        await page.click({ role: 'switch', name: '물 줄 때 알림 받기' })
        await page.attach({ label: '기록 파일 올리기' }, [
            { name: 'march.csv', text: '날짜,양\n2026-03-01,250' },
            { name: 'april.csv' },
        ])
        await page.see({ text: 'march.csv, april.csv' })
        await page.see({ text: '2026-04-15부터 매달 400mL, 알림 켬' })
        await page.shot('모두 바꾼 뒤', { of: FORM })

        await page.click({ role: 'button', name: '정렬 바꾸기' })
        await page.see(SORT_PANEL)
        await page.shot('정렬 패널을 연 상태', { area: 'viewport' })

        await page.press('Escape')
        await page.gone(SORT_PANEL)

        await page.click({ role: 'button', name: '정렬 바꾸기' })
        await page.click({ role: 'button', name: '재고순', within: SORT_PANEL })
        await page.gone(SORT_PANEL)
        await page.see({ text: '지금 정렬: 재고순' })
        await page.shot('정렬을 고른 뒤', { of: SORT })

        await page.click({ role: 'button', name: '다육' })
        await page.see({ text: '고른 종류: 다육' })
        await page.shot('종류를 고른 뒤', { of: KIT })

        await page.click({ role: 'link', name: '로그인' })
        await page.see({ role: 'heading', name: '로그인' })
    },
})
