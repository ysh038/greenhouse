import {
    Button,
    Card,
    FilePicker,
    Popover,
    RadioGroup,
    Stack,
    Switch,
    Text,
    TextField,
} from '@agent-greenhouse/framework/ui'
import { useState } from 'react'

import { homeRoute, loginRoute } from '../routes'
import { ChipButton } from '../ui/ChipButton'
import { LinkCard } from '../ui/LinkCard'

const CYCLES = [
    { value: 'daily', label: '매일' },
    { value: 'weekly', label: '매주' },
    { value: 'monthly', label: '매달' },
] as const
type Cycle = (typeof CYCLES)[number]['value']

const KINDS = ['전체', '다육', '관엽'] as const
type Kind = (typeof KINDS)[number]

const SORTS = ['이름순', '재고순', '최근 물 준 순'] as const
type Sort = (typeof SORTS)[number]

function ScheduleForm() {
    const [startDate, setStartDate] = useState('2026-03-01')
    const [amount, setAmount] = useState('250')
    const [cycle, setCycle] = useState<Cycle>('weekly')
    const [isNotified, setIsNotified] = useState(false)
    const [fileNames, setFileNames] = useState<string[]>([])
    const amountError =
        amount === '' || Number(amount) < 1 ? '1 이상을 입력하세요' : undefined

    return (
        <Card>
            <h2>물 주기 설정</h2>
            <TextField label="시작일" type="date" value={startDate} onChange={setStartDate} />
            <TextField
                label="한 번에 주는 양(mL)"
                type="number"
                min={1}
                value={amount}
                onChange={setAmount}
                errorMessage={amountError}
            />
            <RadioGroup label="주기" value={cycle} options={CYCLES} onChange={setCycle} />
            <Switch label="물 줄 때 알림 받기" checked={isNotified} onChange={setIsNotified} />
            <Stack direction="row" gap="sm" align="center" wrap>
                <FilePicker
                    label="기록 파일 올리기"
                    accept=".csv"
                    multiple
                    onSelect={(files) => {
                        setFileNames(files.map((file) => file.name))
                    }}
                />
                <Text tone="muted">
                    {fileNames.length === 0 ? '고른 파일 없음' : fileNames.join(', ')}
                </Text>
            </Stack>
            <Text>
                {startDate}부터 {CYCLES.find((item) => item.value === cycle)?.label}{' '}
                {amount}mL, 알림 {isNotified ? '켬' : '끔'}
            </Text>
        </Card>
    )
}

function SortPopover() {
    const [sort, setSort] = useState<Sort>('이름순')

    return (
        <Card>
            <h2>정렬</h2>
            <Stack direction="row" gap="sm" align="center" justify="between">
                <Text>지금 정렬: {sort}</Text>
                <Popover trigger="정렬 바꾸기" label="정렬 고르기" align="end">
                    {(close) =>
                        SORTS.map((item) => (
                            <Button
                                key={item}
                                variant="ghost"
                                aria-pressed={item === sort}
                                onClick={() => {
                                    setSort(item)
                                    close()
                                }}
                            >
                                {item}
                            </Button>
                        ))
                    }
                </Popover>
            </Stack>
        </Card>
    )
}

function KitParts() {
    const [kind, setKind] = useState<Kind>('전체')

    return (
        <Card>
            <h2>프로젝트 부품</h2>
            <Stack direction="row" gap="sm" wrap>
                {KINDS.map((item) => (
                    <ChipButton
                        key={item}
                        isSelected={item === kind}
                        onClick={() => {
                            setKind(item)
                        }}
                    >
                        {item}
                    </ChipButton>
                ))}
            </Stack>
            <Text>고른 종류: {kind}</Text>
            <LinkCard to={loginRoute.href()} title="로그인">
                계정 화면에 들어갑니다
            </LinkCard>
            <LinkCard to={homeRoute.href()} title="홈">
                처음 화면으로 돌아갑니다
            </LinkCard>
        </Card>
    )
}

export function PartsScreen() {
    return (
        <>
            <ScheduleForm />
            <SortPopover />
            <KitParts />
        </>
    )
}
