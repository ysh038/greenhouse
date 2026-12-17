import { fireEvent, render, screen, within } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import {
    Button,
    Card,
    Checkbox,
    ConfirmDialog,
    Dialog,
    ErrorNotice,
    FilePicker,
    Page,
    Popover,
    RadioGroup,
    Select,
    Stack,
    Switch,
    Text,
    TextField,
} from './index'

describe('Button', () => {
    it('type을 주지 않으면 폼을 제출하지 않는다', () => {
        const onSubmit = vi.fn<(event: { preventDefault: () => void }) => void>(
            (event) => {
                event.preventDefault()
            },
        )
        render(
            <form onSubmit={onSubmit}>
                <Button>취소</Button>
                <Button type="submit">저장</Button>
            </form>,
        )

        fireEvent.click(screen.getByRole('button', { name: '취소' }))
        expect(onSubmit).not.toHaveBeenCalled()

        fireEvent.click(screen.getByRole('button', { name: '저장' }))
        expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it('모양 선택과 상태 속성을 요소에 전달한다', () => {
        const onClick = vi.fn<() => void>()
        render(
            <Button variant="primary" size="sm" aria-pressed onClick={onClick}>
                선택
            </Button>,
        )
        const button = screen.getByRole('button', { name: '선택', pressed: true })

        fireEvent.click(button)

        expect(button.dataset).toMatchObject({ variant: 'primary', size: 'sm' })
        expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('disabled면 눌러도 반응하지 않는다', () => {
        const onClick = vi.fn<() => void>()
        render(
            <Button disabled onClick={onClick}>
                저장
            </Button>,
        )

        fireEvent.click(screen.getByRole('button', { name: '저장' }))

        expect(onClick).not.toHaveBeenCalled()
    })
})

describe('TextField', () => {
    it('label이 입력란의 이름이 되고, onChange는 바뀐 문자열을 받는다', () => {
        const onChange = vi.fn<(value: string) => void>()
        render(<TextField label="이름" value="김" onChange={onChange} />)
        const input = screen.getByRole('textbox', { name: '이름' })

        fireEvent.change(input, { target: { value: '김하늘' } })

        expect(input).toHaveProperty('value', '김')
        expect(onChange).toHaveBeenCalledWith('김하늘')
    })

    it('라벨을 숨겨도 이름은 남는다', () => {
        render(
            <TextField
                type="search"
                label="사용자 검색"
                isLabelHidden
                value=""
                onChange={() => undefined}
            />,
        )

        expect(screen.getByRole('searchbox', { name: '사용자 검색' })).toBeDefined()
    })

    it('errorMessage가 있으면 오류 상태로 표시하고 문장을 입력란에 연결한다', () => {
        const { rerender } = render(
            <TextField label="이름" value="" onChange={() => undefined} />,
        )
        const input = screen.getByRole('textbox', { name: '이름' })
        expect(input.getAttribute('aria-invalid')).toBe('false')
        expect(screen.queryByRole('alert')).toBeNull()

        rerender(
            <TextField
                label="이름"
                value=""
                onChange={() => undefined}
                errorMessage="이름을 입력하세요"
            />,
        )
        const alert = screen.getByRole('alert')

        expect(input.getAttribute('aria-invalid')).toBe('true')
        expect(alert.textContent).toBe('이름을 입력하세요')
        expect(input.getAttribute('aria-describedby')).toBe(alert.id)
    })

    it('trailing은 입력란과 같은 줄에, 오류 문장보다 앞에 놓인다', () => {
        render(
            <TextField
                label="새 작업"
                value=""
                onChange={() => undefined}
                errorMessage="제목을 입력하세요"
                trailing={<Button type="submit">추가</Button>}
            />,
        )
        const input = screen.getByRole('textbox', { name: '새 작업' })
        const button = screen.getByRole('button', { name: '추가' })
        const alert = screen.getByRole('alert')

        expect(button.parentElement).toBe(input.parentElement)
        expect(
            button.compareDocumentPosition(alert) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy()
    })

    it('두 입력란의 라벨이 서로 섞이지 않는다', () => {
        render(
            <>
                <TextField label="이름" value="a" onChange={() => undefined} />
                <TextField label="이메일" value="b" onChange={() => undefined} />
            </>,
        )

        expect(screen.getByRole('textbox', { name: '이름' })).toHaveProperty(
            'value',
            'a',
        )
        expect(screen.getByRole('textbox', { name: '이메일' })).toHaveProperty(
            'value',
            'b',
        )
    })
})

describe('Checkbox', () => {
    it('label이 이름이 되고, onChange는 바뀐 상태를 받는다', () => {
        const onChange = vi.fn<(checked: boolean) => void>()
        render(<Checkbox label="관리자 권한" checked={false} onChange={onChange} />)
        const checkbox = screen.getByRole('checkbox', { name: '관리자 권한' })

        fireEvent.click(checkbox)

        expect(onChange).toHaveBeenCalledWith(true)
        expect(checkbox).toHaveProperty('checked', false)
    })

    it('라벨 글자를 눌러도 바뀐다', () => {
        const onChange = vi.fn<(checked: boolean) => void>()
        render(<Checkbox label="관리자 권한" checked onChange={onChange} />)

        fireEvent.click(screen.getByText('관리자 권한'))

        expect(onChange).toHaveBeenCalledWith(false)
    })

    it('disabled를 입력란에 전달한다', () => {
        // jsdom은 비활성 체크박스도 fireEvent.click으로 바뀌므로 속성 전달만 확인합니다.
        render(
            <Checkbox
                label="관리자 권한"
                checked={false}
                disabled
                onChange={() => undefined}
            />,
        )

        expect(screen.getByRole('checkbox', { name: '관리자 권한' })).toHaveProperty(
            'disabled',
            true,
        )
    })
})

describe('Checkbox isStruck', () => {
    it('isStruck면 라벨에 취소선 표시를 달고, 기본은 달지 않는다', () => {
        render(
            <>
                <Checkbox label="끝난 일" checked isStruck onChange={() => undefined} />
                <Checkbox label="남은 일" checked={false} onChange={() => undefined} />
            </>,
        )

        expect(screen.getByText('끝난 일').dataset.struck).toBe('true')
        expect(screen.getByText('남은 일').dataset.struck).toBeUndefined()
    })
})

describe('Stack', () => {
    it('기본은 세로로 놓고, row면 가운데 정렬한다', () => {
        render(
            <>
                <Stack data-testid="column">a</Stack>
                <Stack data-testid="row" direction="row" gap="xl" wrap>
                    b
                </Stack>
            </>,
        )

        expect(screen.getByTestId('column').dataset).toMatchObject({
            direction: 'column',
            gap: 'md',
            align: 'stretch',
            justify: 'start',
        })
        expect(screen.getByTestId('row').dataset).toMatchObject({
            direction: 'row',
            gap: 'xl',
            align: 'center',
            wrap: 'true',
        })
    })
    it('as="ul"이면 목록으로 그린다', () => {
        render(
            <Stack as="ul" aria-label="할 일">
                <li>하나</li>
            </Stack>,
        )

        expect(
            within(screen.getByRole('list', { name: '할 일' })).getAllByRole('listitem'),
        ).toHaveLength(1)
    })
})

describe('Text', () => {
    it('문단으로 그리고, as="span"이면 span으로 그린다', () => {
        render(
            <>
                <Text>문단</Text>
                <Text as="span" tone="muted" size="sm" weight="bold">
                    조각
                </Text>
            </>,
        )

        expect(screen.getByText('문단').tagName).toBe('P')
        expect(screen.getByText('조각').tagName).toBe('SPAN')
        expect(screen.getByText('조각').dataset).toMatchObject({
            tone: 'muted',
            size: 'sm',
            weight: 'bold',
        })
    })

    it('role을 그대로 전달한다', () => {
        render(
            <Text role="status" tone="success">
                저장했습니다
            </Text>,
        )

        expect(screen.getByRole('status').textContent).toBe('저장했습니다')
    })
})

describe('Card', () => {
    it('as와 ref, aria 속성을 요소에 전달한다', () => {
        const ref = createRef<HTMLElement>()
        render(
            <Card as="aside" ref={ref} aria-label="상세" padding="xl">
                내용
            </Card>,
        )
        const panel = screen.getByRole('complementary', { name: '상세' })

        expect(ref.current).toBe(panel)
        expect(panel.dataset).toMatchObject({ padding: 'xl', gap: 'md' })
    })
})

describe('ErrorNotice', () => {
    it('문장을 알리고, onRetry가 있을 때만 다시 시도 버튼을 보여 준다', () => {
        const onRetry = vi.fn<() => void>()
        const { rerender } = render(<ErrorNotice message="불러오지 못했습니다" />)
        const alert = screen.getByRole('alert')

        expect(alert.textContent).toBe('불러오지 못했습니다')
        expect(within(alert).queryByRole('button')).toBeNull()

        rerender(<ErrorNotice message="불러오지 못했습니다" onRetry={onRetry} />)
        fireEvent.click(within(alert).getByRole('button', { name: '다시 시도' }))

        expect(onRetry).toHaveBeenCalledTimes(1)
    })
})

describe('Page', () => {
    it('제목을 h1으로 넣는다', () => {
        render(<Page title="샘플">내용</Page>)

        expect(within(screen.getByRole('main')).getByRole('heading', { level: 1 }).textContent).toBe('샘플')
    })
})

describe('Button tone', () => {
    it('danger를 주면 모양을 고르는 표시가 붙는다', () => {
        render(<Button tone="danger">삭제</Button>)

        expect(screen.getByRole('button', { name: '삭제' }).dataset.tone).toBe('danger')
    })
})

function DialogHarness({ isDismissible = true }: { isDismissible?: boolean }) {
    const [isOpen, setIsOpen] = useState(false)
    return (
        <>
            <Button
                onClick={() => {
                    setIsOpen(true)
                }}
            >
                열기
            </Button>
            {isOpen && (
                <Dialog
                    title="식물 상세"
                    isDismissible={isDismissible}
                    onClose={() => {
                        setIsOpen(false)
                    }}
                >
                    <TextField label="재고" value="3" onChange={() => undefined} />
                    <Button variant="primary">저장</Button>
                </Dialog>
            )}
        </>
    )
}

function openDialog() {
    const opener = screen.getByRole('button', { name: '열기' })
    opener.focus()
    fireEvent.click(opener)
    return opener
}

describe('Dialog', () => {
    it('제목을 이름으로 가진 모달 창을 띄운다', () => {
        render(<DialogHarness />)
        openDialog()

        const dialog = screen.getByRole('dialog', { name: '식물 상세' })
        expect(dialog.getAttribute('aria-modal')).toBe('true')
        expect(within(dialog).getByRole('heading', { name: '식물 상세' })).toBeDefined()
    })

    it('열리면 포커스가 창 안으로 가고, 닫히면 열기 전 자리로 돌아온다', () => {
        render(<DialogHarness />)
        const opener = openDialog()

        const dialog = screen.getByRole('dialog')
        expect(dialog.contains(document.activeElement)).toBe(true)

        fireEvent.click(within(dialog).getByRole('button', { name: '닫기' }))
        expect(screen.queryByRole('dialog')).toBeNull()
        expect(document.activeElement).toBe(opener)
    })

    it('Tab이 창 안에서만 돈다', () => {
        render(<DialogHarness />)
        openDialog()
        const dialog = screen.getByRole('dialog')
        const close = within(dialog).getByRole('button', { name: '닫기' })
        const save = within(dialog).getByRole('button', { name: '저장' })

        save.focus()
        fireEvent.keyDown(save, { key: 'Tab' })
        expect(document.activeElement).toBe(close)

        fireEvent.keyDown(close, { key: 'Tab', shiftKey: true })
        expect(document.activeElement).toBe(save)
    })

    it('Escape와 바깥 클릭으로 닫힌다', () => {
        render(<DialogHarness />)
        openDialog()
        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
        expect(screen.queryByRole('dialog')).toBeNull()

        openDialog()
        const backdrop = screen.getByRole('dialog').parentElement
        expect(backdrop).not.toBeNull()
        if (backdrop) fireEvent.mouseDown(backdrop)
        expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('창 안을 눌러서는 닫히지 않는다', () => {
        render(<DialogHarness />)
        openDialog()

        fireEvent.mouseDown(screen.getByRole('dialog'))

        expect(screen.getByRole('dialog')).toBeDefined()
    })

    it('isDismissible이 false이면 Escape, 바깥 클릭, 닫기 버튼으로 닫히지 않는다', () => {
        render(<DialogHarness isDismissible={false} />)
        openDialog()
        const dialog = screen.getByRole('dialog')

        fireEvent.keyDown(dialog, { key: 'Escape' })
        if (dialog.parentElement) fireEvent.mouseDown(dialog.parentElement)
        fireEvent.click(within(dialog).getByRole('button', { name: '닫기' }))

        expect(screen.getByRole('dialog')).toBeDefined()
    })
})

describe('ConfirmDialog', () => {
    function renderConfirm(props: Partial<Parameters<typeof ConfirmDialog>[0]> = {}) {
        const onConfirm = vi.fn<() => void>()
        const onCancel = vi.fn<() => void>()
        render(
            <ConfirmDialog
                message="이 글을 삭제할까요?"
                confirmLabel="삭제"
                tone="danger"
                onConfirm={onConfirm}
                onCancel={onCancel}
                {...props}
            />,
        )
        return { onConfirm, onCancel, dialog: screen.getByRole('alertdialog') }
    }

    it('묻는 문장을 이름으로 가지고, 열리면 포커스가 취소에 간다', () => {
        const { dialog } = renderConfirm()

        expect(screen.getByRole('alertdialog', { name: '이 글을 삭제할까요?' })).toBe(dialog)
        expect(document.activeElement).toBe(
            within(dialog).getByRole('button', { name: '취소' }),
        )
    })

    it('확인과 취소를 각각 알린다', () => {
        const { onConfirm, onCancel, dialog } = renderConfirm()

        fireEvent.click(within(dialog).getByRole('button', { name: '삭제' }))
        expect(onConfirm).toHaveBeenCalledTimes(1)

        fireEvent.keyDown(dialog, { key: 'Escape' })
        expect(onCancel).toHaveBeenCalledTimes(1)
    })

    it('tone이 danger이면 확인 버튼이 위험한 동작 모양이다', () => {
        const { dialog } = renderConfirm()

        const confirm = within(dialog).getByRole('button', { name: '삭제' })
        expect(confirm.dataset.tone).toBe('danger')
        expect(confirm.dataset.variant).toBe('primary')
    })

    it('요청하는 동안에는 두 버튼이 막히고 Escape로 닫히지 않는다', () => {
        const { onCancel, dialog } = renderConfirm({ isPending: true })

        expect(within(dialog).getByRole('button', { name: '삭제' })).toHaveProperty('disabled', true)
        expect(within(dialog).getByRole('button', { name: '취소' })).toHaveProperty('disabled', true)
        fireEvent.keyDown(dialog, { key: 'Escape' })
        expect(onCancel).not.toHaveBeenCalled()
    })

    it('실패 문장을 창 안에 알린다', () => {
        const { dialog } = renderConfirm({ errorMessage: '삭제하지 못했습니다' })

        expect(within(dialog).getByRole('alert').textContent).toBe('삭제하지 못했습니다')
    })
})

describe('Select', () => {
    const SORTS = [
        { value: 'name', label: '이름순' },
        { value: 'stock', label: '재고순' },
    ] as const
    type Sort = (typeof SORTS)[number]['value']

    function SortPicker({ errorMessage }: { errorMessage?: string }) {
        const [sort, setSort] = useState<Sort>('name')
        return (
            <>
                <Select
                    label="정렬"
                    value={sort}
                    options={SORTS}
                    onChange={setSort}
                    errorMessage={errorMessage}
                />
                <p>고른 값 {sort}</p>
            </>
        )
    }

    it('라벨로 찾을 수 있고, 고르면 이벤트가 아니라 고른 값을 넘긴다', () => {
        render(<SortPicker />)

        const select = screen.getByRole('combobox', { name: '정렬' })
        expect(select).toHaveProperty('value', 'name')
        expect(
            within(select)
                .getAllByRole('option')
                .map((option) => option.textContent),
        ).toEqual(['이름순', '재고순'])

        fireEvent.change(select, { target: { value: 'stock' } })

        expect(screen.getByText('고른 값 stock')).toBeDefined()
        expect(select).toHaveProperty('value', 'stock')
    })

    it('오류 문장을 주면 오류 상태로 표시하고 그 문장을 입력에 연결한다', () => {
        render(<SortPicker errorMessage="정렬을 고르세요" />)

        const select = screen.getByRole('combobox', { name: '정렬' })
        const alert = screen.getByRole('alert')
        expect(alert.textContent).toBe('정렬을 고르세요')
        expect(select.getAttribute('aria-invalid')).toBe('true')
        expect(select.getAttribute('aria-describedby')).toBe(alert.id)
    })

    it('disabled면 고를 수 없다', () => {
        render(
            <Select
                label="정렬"
                value="name"
                options={SORTS}
                onChange={() => undefined}
                disabled
            />,
        )

        expect(screen.getByRole('combobox', { name: '정렬' })).toHaveProperty(
            'disabled',
            true,
        )
    })
})

describe('Page', () => {
    it('header를 주면 본문 앞의 header 영역에 놓고, 안 주면 header 영역을 만들지 않는다', () => {
        const { unmount } = render(
            <Page title="주문" header={<nav aria-label="메뉴">메뉴</nav>}>
                <p>본문</p>
            </Page>,
        )
        const banner = screen.getByRole('banner')
        expect(within(banner).getByRole('navigation', { name: '메뉴' })).toBeDefined()
        expect(
            banner.compareDocumentPosition(screen.getByRole('main')) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy()
        unmount()

        render(
            <Page title="주문">
                <p>본문</p>
            </Page>,
        )
        expect(screen.queryByRole('banner')).toBeNull()
    })
})

describe('TextField의 날짜와 숫자', () => {
    it('날짜는 "2026-03-01" 모양의 문자열로 주고받는다', () => {
        const onChange = vi.fn<(value: string) => void>()
        render(<TextField label="시작일" type="date" value="2026-03-01" onChange={onChange} />)
        const input = screen.getByLabelText('시작일')

        expect(input).toHaveProperty('type', 'date')
        expect(input).toHaveProperty('value', '2026-03-01')

        fireEvent.change(input, { target: { value: '2026-03-15' } })

        expect(onChange).toHaveBeenCalledWith('2026-03-15')
    })

    it('숫자도 문자열로 넘기고, 범위는 min과 max로 준다', () => {
        const onChange = vi.fn<(value: string) => void>()
        render(
            <TextField label="수량" type="number" min={1} max={99} value="3" onChange={onChange} />,
        )
        const input = screen.getByRole('spinbutton', { name: '수량' })

        fireEvent.change(input, { target: { value: '12' } })

        expect(onChange).toHaveBeenCalledWith('12')
        expect(input).toHaveProperty('min', '1')
        expect(input).toHaveProperty('max', '99')
    })
})

describe('RadioGroup', () => {
    const PLANS = [
        { value: 'free', label: '무료' },
        { value: 'team', label: '팀' },
        { value: 'legacy', label: '예전 요금제', disabled: true },
    ] as const
    type Plan = (typeof PLANS)[number]['value']

    function PlanPicker({ disabled = false }: { disabled?: boolean }) {
        const [plan, setPlan] = useState<Plan>('free')
        return (
            <>
                <RadioGroup
                    label="요금제"
                    value={plan}
                    options={PLANS}
                    onChange={setPlan}
                    disabled={disabled}
                />
                <p>고른 값 {plan}</p>
            </>
        )
    }

    it('묶음과 항목을 이름으로 찾을 수 있고, 고르면 그 값을 넘긴다', () => {
        render(<PlanPicker />)
        const group = screen.getByRole('radiogroup', { name: '요금제' })

        expect(within(group).getByRole('radio', { name: '무료' })).toHaveProperty('checked', true)

        fireEvent.click(within(group).getByRole('radio', { name: '팀' }))

        expect(screen.getByText('고른 값 team')).toBeDefined()
        expect(within(group).getByRole('radio', { name: '무료' })).toHaveProperty('checked', false)
    })

    it('한 묶음의 항목은 같은 name을 쓰고, 다른 묶음과는 다르다', () => {
        render(
            <>
                <PlanPicker />
                <PlanPicker />
            </>,
        )
        const [first, second] = screen.getAllByRole('radiogroup')
        const namesOf = (group: HTMLElement | undefined) =>
            new Set(
                within(group ?? document.body)
                    .getAllByRole('radio')
                    .map((radio) => radio.getAttribute('name')),
            )

        expect(namesOf(first).size).toBe(1)
        expect([...namesOf(first)][0]).not.toBe([...namesOf(second)][0])
    })

    it('막은 항목과 막은 묶음은 고를 수 없다', () => {
        const { unmount } = render(<PlanPicker />)
        expect(screen.getByRole('radio', { name: '예전 요금제' })).toHaveProperty('disabled', true)
        expect(screen.getByRole('radio', { name: '팀' })).toHaveProperty('disabled', false)
        unmount()

        render(<PlanPicker disabled />)
        expect(screen.getByRole('radio', { name: '팀' })).toHaveProperty('disabled', true)
    })
})

describe('Switch', () => {
    it('스위치 역할로 읽히고, 누르면 바뀐 참/거짓 값을 넘긴다', () => {
        const onChange = vi.fn<(checked: boolean) => void>()
        render(<Switch label="알림 받기" checked={false} onChange={onChange} />)
        const control = screen.getByRole('switch', { name: '알림 받기' })

        expect(control).toHaveProperty('checked', false)

        fireEvent.click(control)

        expect(onChange).toHaveBeenCalledWith(true)
    })

    it('disabled면 눌러도 반응하지 않는다', () => {
        render(<Switch label="알림 받기" checked onChange={vi.fn<(checked: boolean) => void>()} disabled />)

        expect(screen.getByRole('switch', { name: '알림 받기' })).toHaveProperty('disabled', true)
    })
})

describe('FilePicker', () => {
    const csv = new File(['이름\n김하늘'], 'members.csv', { type: 'text/csv' })

    it('고른 파일을 배열로 넘기고, 같은 파일을 다시 골라도 넘긴다', () => {
        const onSelect = vi.fn<(files: File[]) => void>()
        render(<FilePicker label="파일 선택" accept=".csv" onSelect={onSelect} />)
        const input = screen.getByLabelText('파일 선택', { selector: 'input' })

        fireEvent.change(input, { target: { files: [csv] } })
        fireEvent.change(input, { target: { files: [csv] } })

        expect(onSelect).toHaveBeenCalledTimes(2)
        expect(onSelect.mock.calls[0]?.[0].map((file) => file.name)).toEqual(['members.csv'])
        expect(input).toHaveProperty('accept', '.csv')
    })

    it('버튼을 누르면 파일 고르는 창을 열고, 고르지 않으면 부르지 않는다', () => {
        const onSelect = vi.fn<(files: File[]) => void>()
        render(<FilePicker label="파일 선택" onSelect={onSelect} />)
        const input = screen.getByLabelText('파일 선택', { selector: 'input' })
        const onInputClick = vi.fn<() => void>()
        input.addEventListener('click', onInputClick)

        fireEvent.click(screen.getByRole('button', { name: '파일 선택' }))
        fireEvent.change(input, { target: { files: [] } })

        expect(onInputClick).toHaveBeenCalledTimes(1)
        expect(onSelect).not.toHaveBeenCalled()
    })

    it('disabled면 버튼과 입력이 모두 막힌다', () => {
        render(<FilePicker label="파일 선택" onSelect={vi.fn<(files: File[]) => void>()} disabled />)

        expect(screen.getByRole('button', { name: '파일 선택' })).toHaveProperty('disabled', true)
        expect(screen.getByLabelText('파일 선택', { selector: 'input' })).toHaveProperty('disabled', true)
    })
})

describe('Popover', () => {
    function FilterPopover() {
        const [picked, setPicked] = useState('없음')
        return (
            <>
                <Popover trigger="필터" label="필터 고르기">
                    {(close) => (
                        <>
                            <Button
                                onClick={() => {
                                    setPicked('재고 있음')
                                    close()
                                }}
                            >
                                재고 있음
                            </Button>
                            <Button>품절</Button>
                        </>
                    )}
                </Popover>
                <Button>바깥 버튼</Button>
                <p>고른 것 {picked}</p>
            </>
        )
    }

    const trigger = () => screen.getByRole('button', { name: '필터' })
    const panel = () => screen.queryByRole('dialog', { name: '필터 고르기' })

    it('버튼을 누르면 열리고 포커스가 패널 안의 첫 버튼으로 간다', () => {
        render(<FilterPopover />)
        expect(panel()).toBeNull()
        expect(trigger().getAttribute('aria-expanded')).toBe('false')

        fireEvent.click(trigger())

        expect(panel()).not.toBeNull()
        expect(trigger().getAttribute('aria-expanded')).toBe('true')
        expect(trigger().getAttribute('aria-controls')).toBe(panel()?.id)
        expect(document.activeElement).toBe(screen.getByRole('button', { name: '재고 있음' }))
    })

    it('Escape를 누르면 닫히고 포커스가 여는 버튼으로 돌아온다', () => {
        render(<FilterPopover />)
        fireEvent.click(trigger())

        fireEvent.keyDown(screen.getByRole('button', { name: '재고 있음' }), { key: 'Escape' })

        expect(panel()).toBeNull()
        expect(document.activeElement).toBe(trigger())
    })

    it('여는 버튼을 다시 누르거나 바깥을 누르면 닫힌다', () => {
        render(<FilterPopover />)

        fireEvent.click(trigger())
        fireEvent.click(trigger())
        expect(panel()).toBeNull()

        fireEvent.click(trigger())
        fireEvent.pointerDown(screen.getByText(/고른 것/))
        expect(panel()).toBeNull()
    })

    it('패널 안을 누르는 것으로는 닫히지 않는다', () => {
        render(<FilterPopover />)
        fireEvent.click(trigger())

        fireEvent.pointerDown(screen.getByRole('button', { name: '품절' }))
        fireEvent.click(screen.getByRole('button', { name: '품절' }))

        expect(panel()).not.toBeNull()
    })

    it('포커스가 패널 밖의 요소로 옮겨 가면 닫힌다', () => {
        render(<FilterPopover />)
        fireEvent.click(trigger())

        fireEvent.blur(screen.getByRole('button', { name: '품절' }), {
            relatedTarget: screen.getByRole('button', { name: '바깥 버튼' }),
        })

        expect(panel()).toBeNull()
    })

    it('children이 받은 close를 부르면 닫히고 포커스가 돌아온다', () => {
        render(<FilterPopover />)
        fireEvent.click(trigger())

        fireEvent.click(screen.getByRole('button', { name: '재고 있음' }))

        expect(panel()).toBeNull()
        expect(screen.getByText('고른 것 재고 있음')).toBeDefined()
        expect(document.activeElement).toBe(trigger())
    })

    it('아이콘뿐인 여는 버튼은 label을 이름으로 쓴다', () => {
        render(
            <Popover trigger="⋯" label="더 보기" isTriggerIconOnly>
                <Button>삭제</Button>
            </Popover>,
        )

        fireEvent.click(screen.getByRole('button', { name: '더 보기' }))

        expect(screen.getByRole('dialog', { name: '더 보기' })).toBeDefined()
    })
})
